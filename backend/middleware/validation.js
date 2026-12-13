const { body, param, query, validationResult } = require('express-validator');
const { CATEGORIES } = require('../models/Expense');

const handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: 'Validation failed',
      errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
    });
  }
  next();
};

const expenseRules = [
  body('title').trim().notEmpty().withMessage('Title is required').isLength({ max: 100 }),
  body('amount').isFloat({ gt: 0 }).withMessage('Amount must be greater than 0').toFloat(),
  body('category').isIn(CATEGORIES).withMessage(`Category must be one of: ${CATEGORIES.join(', ')}`),
  body('date').optional().isISO8601().withMessage('Date must be a valid ISO date'),
  body('note').optional().trim().isLength({ max: 300 }),
];

const idRule = [param('id').isMongoId().withMessage('Invalid expense id')];

const listRules = [
  query('category').optional().isIn(CATEGORIES).withMessage('Invalid category'),
  query('month').optional().matches(/^\d{4}-(0[1-9]|1[0-2])$/).withMessage('Month must be YYYY-MM'),
];

const monthPattern = /^\d{4}-(0[1-9]|1[0-2])$/;

const summaryRules = [
  query('month').matches(monthPattern).withMessage('Month is required in YYYY-MM format'),
];

const budgetRules = [
  param('month').matches(monthPattern).withMessage('Month must be YYYY-MM'),
  body('limit').isFloat({ min: 0 }).withMessage('Limit must be 0 or more').toFloat(),
];

module.exports = { handleValidation, expenseRules, idRule, listRules, summaryRules, budgetRules};