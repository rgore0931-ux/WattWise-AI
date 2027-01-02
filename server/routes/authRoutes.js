
const express = require("express");
const {
  body,
  validationResult,
} = require("express-validator");

const {
  registerUser,
  loginUser,
} = require("../controllers/authController");

const router = express.Router();

// Validation middleware
const validateRequest = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array(),
    });
  }

  next();
};

// Registration API
router.post(
  "/register",
  [
    body("fullName")
      .trim()
      .notEmpty()
      .withMessage("Full name is required."),

    body("email")
      .isEmail()
      .withMessage("Enter a valid email."),

    body("password")
      .isLength({ min: 8 })
      .withMessage("Password must contain at least 8 characters."),

    body("profileType").isIn([
      "student",
      "farmer",
      "household",
      "business",
      "organization",
      "hospital",
      "government",
      "other",
    ]).withMessage("Invalid profile type."),
  ],
  validateRequest,
  registerUser
);

// Login API
router.post(
  "/login",
  [
    body("email")
      .isEmail()
      .withMessage("Enter a valid email."),

    body("password")
      .notEmpty()
      .withMessage("Password is required."),
  ],
  validateRequest,
  loginUser
);

module.exports = router;
