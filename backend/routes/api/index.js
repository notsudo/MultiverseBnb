const router = require("express").Router();
const sessionRouter = require("./session.js");
const spotRouter = require("./spots.js");
const usersRouter = require("./users.js");
const spotImagesRouter = require("./spot-images.js");
const reviewRouter = require("./reviews.js");
const reviewImagesRouter = require("./review-image.js");
const bookingRouter = require("./booking.js");
const { restoreUser } = require("../../utils/auth.js");

router.get("/health", (_req, res) => res.json({ status: "ok" }));

router.use(restoreUser);

router.use("/session", sessionRouter);
router.use("/users", usersRouter);
router.use("/spots", spotRouter);
router.use("/spot-images", spotImagesRouter);
router.use("/reviews", reviewRouter);
router.use("/review-images", reviewImagesRouter);
router.use("/bookings", bookingRouter);

module.exports = router;
