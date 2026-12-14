const express = require('express');
const controller = require('../controllers/summaryController');
const { handleValidation, summaryRules, budgetRules } = require('../middleware/validation');

const router = express.Router();

router.get('/summary', summaryRules, handleValidation, controller.getSummary);
router.get('/budgets/:month', budgetRules.slice(0, 1), handleValidation, controller.getBudget);
router.put('/budgets/:month', budgetRules, handleValidation, controller.setBudget);

module.exports = router;
