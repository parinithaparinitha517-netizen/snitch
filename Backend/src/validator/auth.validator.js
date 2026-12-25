import { body, validationResult } from "express-validator";
export async function validation(req, res, next) {
    const error = validationResult(req)
    if (!error.isEmpty()) {
        return res.status(400).json({ errors: error.array() })
    }
    next()


}

export const ValidationRegisteredUser = [
    body("email")
        .isEmail()
        .withMessage("Invalid email format"),

    body("contact")
        .notEmpty()
        .withMessage("Contact is required")
        .matches(/^[6-9]\d{9}$/)
        .withMessage("Contact should be a valid 10 digit number"),

    body("fullname")
        .notEmpty()
        .withMessage("Full name is required")
        .isLength({ min: 3 })
        .withMessage("Full name should contain at least 3 characters"),

    body("password")
        .notEmpty()
        .withMessage("Password is required")
        .isLength({ min: 6 })
        .withMessage("Password should contain at least 6 characters"),

    body("role")
        .optional()
        .isIn(["buyer", "seller"])
        .withMessage("Role must be either buyer or seller"),
    body("isSeller").isBoolean().withMessage("isSeller should be a boolean"),
    validation
]

export const ValidationLoginUser = [
    body("email")
        .isEmail()
        .withMessage("Invalid email format"),

    body("password")
        .notEmpty()
        .withMessage("Password is required"),

    validation
]

export default ValidationRegisteredUser;
