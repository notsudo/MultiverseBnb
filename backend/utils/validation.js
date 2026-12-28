const { validationResult, check } = require('express-validator');
//This validates all errors
// middleware for formatting errors from express-validator middleware
// (to customize, see express-validator's documentation)
const handleValidationErrors = (req, _res, next) => {
  const validationErrors = validationResult(req);

  if (!validationErrors.isEmpty()) {
    const errors = {};
    validationErrors
      .array()
      .forEach(error => errors[error.path] = error.msg);

    const err = Error("Bad request.");
    err.errors = errors;
    err.status = 400;
    err.title = "Bad request.";
    return next(err);
  }
  next();
};

const validateReview = [
  check("review", "Review text must be between 1 and 255 characters")
    .isString()
    .isLength({ min: 1, max: 255 }),
  check("stars")
    .isInt({ min: 1, max: 5 })
    .withMessage("Stars must be an integer from 1 to 5"),
  handleValidationErrors,
];

const validateImageUrl = [
  check("url", "Image url must be an http(s) URL or start with /images/")
    .isString()
    .matches(/^(https?:\/\/|\/images\/)\S+$/i),
  handleValidationErrors,
];

// Optional photos sent along with a new listing
const validateImageUrls = [
  check("imageUrls").optional().isArray({ max: 5 }).withMessage("Add up to 5 photos"),
  check("imageUrls.*", "Photo links must start with http:// or https://")
    .isString()
    .isLength({ max: 255 })
    .matches(/^https?:\/\/\S+$/i),
  handleValidationErrors,
];

module.exports = {
  handleValidationErrors,
  validateReview,
  validateImageUrl,
  validateImageUrls,
};
