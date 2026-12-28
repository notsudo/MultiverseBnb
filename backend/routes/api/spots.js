const express = require("express");
const { Op } = require("sequelize");
const { requireAuth } = require("../../utils/auth");
const {
  User,
  Spot,
  SpotImage,
  Booking,
  Review,
  ReviewImage,
  sequelize,
} = require("../../db/models");
const { check } = require("express-validator");
const {
  handleValidationErrors,
  validateReview,
  validateImageUrl,
  validateImageUrls,
} = require("../../utils/validation");
const {
  CONFLICT,
  parseBookingDates,
  writeIfFree,
} = require("../../utils/booking");

const validateSpot = [
  ...[
    ["address", "Street address"],
    ["city", "City"],
    ["state", "State"],
    ["country", "Country"],
  ].map(([field, label]) =>
    check(field)
      .notEmpty()
      .withMessage(`${label} is required`)
      .bail()
      .isLength({ max: 255 })
      .withMessage(`${label} must be 255 characters or less`)
  ),
  check("lat")
    .isFloat({ min: -90, max: 90 })
    .withMessage("Latitude is not valid"),
  check("lng")
    .isFloat({ min: -180, max: 180 })
    .withMessage("Longitude is not valid"),
  check("name")
    .trim()
    .notEmpty()
    .withMessage("Name is required")
    .bail()
    .isLength({ max: 50 })
    .withMessage("Name must be 50 characters or less"),
  check("description")
    .notEmpty()
    .withMessage("Description is required")
    .bail()
    .isLength({ max: 255 })
    .withMessage("Description must be 255 characters or less"),
  // upper bound is what DECIMAL(10,2) can hold
  check("price")
    .isFloat({ gt: 0, lt: 100000000 })
    .withMessage("Price per day must be a number greater than 0"),
  handleValidationErrors,
];

// spotId -> average stars, computed in SQL; spots without reviews are absent
const avgRatings = async (spotIds) => {
  const rows = await Review.findAll({
    where: { spotId: spotIds },
    attributes: [
      "spotId",
      [sequelize.fn("AVG", sequelize.col("stars")), "avgRating"],
    ],
    group: ["spotId"],
    raw: true,
  });
  // Postgres returns AVG as a string
  return new Map(rows.map((row) => [row.spotId, Number(row.avgRating)]));
};

const router = express.Router();


// Create a Booking from a Spot based on the Spot's id
router.post("/:spotId/bookings", requireAuth, async (req, res) => {
  const { user } = req;
  const spot = await Spot.findByPk(req.params.spotId);

  if (!spot) {
    return res.status(404).json({ message: "Spot couldn't be found" });
  }
  if (spot.ownerId === user.id) {
    return res.status(403).json({ message: "You can't book your own spot" });
  }

  const { start, end, errors } = parseBookingDates(req.body);
  if (errors) {
    return res.status(400).json({ message: "Bad Request", errors });
  }

  const booking = await writeIfFree(
    { spotId: spot.id, start, end },
    (transaction) =>
      Booking.create(
        { spotId: spot.id, userId: user.id, startDate: start, endDate: end },
        { transaction }
      )
  );
  if (!booking) return res.status(403).json(CONFLICT);

  return res.status(200).json({
    id: booking.id,
    spotId: spot.id,
    userId: user.id,
    startDate: req.body.startDate,
    endDate: req.body.endDate,
    createdAt: booking.createdAt,
    updatedAt: booking.updatedAt,
  });
});

//Create a Review from a Spot based on the Spot's id
router.post("/:spotId/reviews", requireAuth, validateReview, async (req, res) => {
  try {
    const { review, stars } = req.body;
    const { user } = req;
    const spotId = req.params.spotId;
    const spot = await Spot.findByPk(spotId);

    if (!spot) {
      return res.status(404).json({ message: "Spot Could not be found" });
    }

    const existingReview = await Review.findOne({
      where: {
        userId: user.id,
        spotId: req.params.spotId,
      },
    });

    if (existingReview) {
      return res
        .status(409)
        .json({ message: "User already has a review for this spot" });
    }

    const createdReview = await Review.create({
      userId: user.id,
      spotId: spot.id,
      review: review,
      stars: stars,
    });

    return res.status(201).json(createdReview);
  } catch (error) {
    return res.status(500).json({ message: "Internal Server Error" });
  }
});

// Get all Bookings for a Spot based on the Spot's id
router.get("/:spotId/bookings", requireAuth, async (req, res, next) => {
  const { user } = req;

  try {
    const spot = await Spot.findByPk(req.params.spotId);

    if (!spot) {
      return res.status(404).json({ message: "Spot couldn't be found" });
    }

    if (spot.ownerId !== user.id) {
      const notOwnerBookings = await Booking.findAll({
        where: {
          spotId: req.params.spotId,
        },
        attributes: ["spotId", "startDate", "endDate"],
      });

      return res.status(200).json({ Bookings: notOwnerBookings });
    } else {
      const ownerBookings = await Booking.findAll({
        where: {
          spotId: req.params.spotId,
        },
        include: {
          model: User,
          attributes: ["id", "firstName", "lastName"],
        },
      });

      return res.status(200).json({ Bookings: ownerBookings });
    }
  } catch (error) {
    next(error);
  }
});

// Get all spots owned by the current user
router.get("/current", requireAuth, async (req, res) => {
  const spots = await Spot.findAll({
    where: { ownerId: req.user.id },
    include: [{ model: SpotImage, where: { preview: true }, required: false }],
    order: [["id", "ASC"]],
  });
  const ratings = await avgRatings(spots.map((spot) => spot.id));

  const formattedSpots = spots.map((spot) => {
    const { SpotImages, ...fields } = spot.toJSON();
    return {
      ...fields,
      avgRating: ratings.get(spot.id) || 0,
      previewImage: SpotImages[0]?.url ?? null,
    };
  });

  res.status(200).json({ Spots: formattedSpots });
});

//Get all Reviews based on Spots Id
router.get("/:spotId/reviews", async (req, res) => {
  try {
    const spotId = req.params.spotId;

    const spot = await Spot.findByPk(spotId);
    if (!spot) {
      return res.status(404).json({ message: "Spot couldn't be found" });
    }

    const reviews = await Review.findAll({
      where: {
        spotId,
      },
      include: [
        {
          model: User,
          attributes: ["id", "firstName", "lastName", "username", "profilePic"],
        },
        {
          model: ReviewImage,
          attributes: ["id", "url"],
        },
      ],
    });

    return res.json({ Reviews: reviews });
  } catch (error) {
    return res.status(500).json({ message: "Internal Server Error" });
  }
});

//Add an Image to a Spot based on Id
router.post("/:spotId/images", requireAuth, validateImageUrl, async (req, res) => {
  try {
    const spotId = req.params.spotId;
    const userId = req.user.id;
    const { url, preview } = req.body;

    // Check if the spot exists and belongs to the current user
    const spot = await Spot.findOne({
      where: {
        id: spotId,
        ownerId: userId,
      },
    });

    if (!spot) {
      return res.status(404).json({ message: "Spot couldn't be found" });
    }

    // Create the image
    const image = await SpotImage.create(
      {
        spotId,
        url,
        preview,
      },
      {
        // Exclude createdAt, updatedAt, and spotId fields
        attributes: { exclude: ["createdAt", "updatedAt", "spotId"] },
      }
    );

    // Remove the updatedAt, createdAt, and spotId fields from the image object
    const {
      updatedAt,
      createdAt,
      spotId: imageSpotId,
      ...imageWithoutTimestamps
    } = image.toJSON();

    res.status(200).json(imageWithoutTimestamps);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal server error" });
  }
});

// Create a Spot
router.post("/", requireAuth, validateSpot, validateImageUrls, async (req, res) => {
  const {
    address,
    city,
    state,
    country,
    lat,
    lng,
    name,
    description,
    price,
    imageUrls = [],
  } = req.body;
  // All or nothing, so a failed photo never leaves a half-made listing.
  const newSpot = await sequelize.transaction(async (transaction) => {
    const spot = await Spot.create(
      {
        ownerId: req.user.id,
        address,
        city,
        state,
        country,
        lat,
        lng,
        name,
        description,
        price,
      },
      { transaction }
    );
    await SpotImage.bulkCreate(
      imageUrls.map((url, i) => ({ spotId: spot.id, url, preview: i === 0 })),
      { transaction }
    );
    return spot;
  });

  return res.status(201).json(newSpot);
});

//Edit a Spot
router.put("/:spotId", requireAuth, validateSpot, async (req, res) => {
  const {
    address,
    city,
    state,
    country,
    lat,
    lng,
    name,
    description,
    price,
  } = req.body;
  const spotId = req.params.spotId;
  const userId = req.user.id;

  const spot = await Spot.findByPk(spotId);

  if (!spot) {
    return res.status(404).json({ message: "Spot couldn't be found" });
  }
  if (spot.ownerId !== userId) {
    return res.status(403).json({ message: "You don't own this spot" });
  }

  spot.address = address;
  spot.city = city;
  spot.state = state;
  spot.country = country;
  spot.lat = lat;
  spot.lng = lng;
  spot.name = name;
  spot.description = description;
  spot.price = price;

  await spot.save();

  return res.status(200).json(spot);
});

//Delete a Spot
router.delete("/:spotId", requireAuth, async (req, res) => {
  try {
    const userId = req.user.id;
    const spotId = req.params.spotId;

    const spot = await Spot.findByPk(spotId);

    if (!spot) {
      return res.status(404).json({ message: "Spot couldn't be found" });
    }

    if (spot.ownerId !== userId) {
      return res.status(403).json({
        message: "Forbidden - You don't have permission to delete this spot",
      });
    }

    await spot.destroy();

    res.status(200).json({ message: "Successfully deleted" });
  } catch (error) {
    res.status(500).json({ message: "Internal server error" });
  }
});

//Get Details of a Spot from Id
router.get("/:spotId", async (req, res) => {
  try {
    const spotId = req.params.spotId;
    const spot = await Spot.findByPk(spotId, {
      include: [
        {
          model: SpotImage,
          attributes: ["id", "url", "preview"],
        },
        {
          model: User,
          as: "Owner",
          attributes: ["id", "firstName", "lastName"],
        },
      ],
    });

    if (!spot) {
      return res.status(404).json({ message: "Spot couldn't be found" });
    }

    const numReviews = await Review.count({ where: { spotId } });
    const totalStars = await Review.sum("stars", { where: { spotId } });
    const avgStarRating = numReviews > 0 ? totalStars / numReviews : 0;

    const response = {
      id: spot.id,
      ownerId: spot.ownerId,
      address: spot.address,
      city: spot.city,
      state: spot.state,
      country: spot.country,
      lat: spot.lat,
      lng: spot.lng,
      name: spot.name,
      description: spot.description,
      price: spot.price,
      createdAt: spot.createdAt,
      updatedAt: spot.updatedAt,
      numReviews,
      avgStarRating,
      SpotImages: spot.SpotImages,
      Owner: spot.Owner,
    };

    res.json(response);
  } catch (error) {
    console.error("Error fetching spot details:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

//Get all Spots
const validateGetAllSpots = [
  check("page")
    .optional()
    .isInt({ min: 1, max: 10 })
    .withMessage("Page must be an integer between 1 and 10."),
  check("size")
    .optional()
    .isInt({ min: 1, max: 20 })
    .withMessage("Size must be an integer between 1 and 20."),
  check("minLat")
    .optional()
    .isFloat()
    .withMessage("Minimum latitude is invalid."),
  check("maxLat")
    .optional()
    .isFloat()
    .withMessage("Maximum latitude is invalid."),
  check("minLng")
    .optional()
    .isFloat()
    .withMessage("Minimum longitude is invalid."),
  check("maxLng")
    .optional()
    .isFloat()
    .withMessage("Maximum longitude is invalid."),
  check("minPrice")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Minimum price must be a decimal greater than or equal to 0."),
  check("maxPrice")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Maximum price must be a decimal greater than or equal to 0."),
  handleValidationErrors,
];

// Get all spots
router.get("/", validateGetAllSpots, async (req, res) => {
  const { maxLat, minLat, minLng, maxLng, minPrice, maxPrice } = req.query;
  const page = parseInt(req.query.page) || 1;
  const size = parseInt(req.query.size) || 20;

  const where = {};
  for (const [column, min, max] of [
    ["lat", minLat, maxLat],
    ["lng", minLng, maxLng],
    ["price", minPrice, maxPrice],
  ]) {
    if (min === undefined && max === undefined) continue;
    where[column] = {};
    if (min !== undefined) where[column][Op.gte] = parseFloat(min);
    if (max !== undefined) where[column][Op.lte] = parseFloat(max);
  }

  const allSpots = await Spot.findAll({
    include: [{ model: SpotImage, where: { preview: true }, required: false }],
    where,
    order: [["id", "ASC"]],
    limit: size,
    offset: size * (page - 1),
  });
  const ratings = await avgRatings(allSpots.map((spot) => spot.id));

  const spots = allSpots.map((spot) => ({
    id: spot.id,
    ownerId: spot.ownerId,
    address: spot.address,
    city: spot.city,
    state: spot.state,
    country: spot.country,
    lat: parseFloat(spot.lat),
    lng: parseFloat(spot.lng),
    name: spot.name,
    description: spot.description,
    price: parseFloat(spot.price),
    createdAt: spot.createdAt,
    updatedAt: spot.updatedAt,
    avgRating: ratings.get(spot.id) || 0,
    previewImage: spot.SpotImages[0]?.url ?? "No preview image found",
  }));

  return res.status(200).json({ Spots: spots, page, size });
});

module.exports = router;
