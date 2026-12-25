import {body, validationResult} from 'express-validator';
function validateRequest(req, res, next) {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }
    next();
}

export const ValidationCreateProduct = [
    body('title').notEmpty().withMessage('Product name is required'),

    body('description').notEmpty().withMessage('Product description is required'),

    body('price_amount').notEmpty().withMessage('Product price is required')
        .isNumeric().withMessage('Product price must be a number'),
    body('price_currency').optional().isIn(['INR', 'USD', 'EUR', 'GBP']).withMessage('Invalid currency')

,validateRequest
];