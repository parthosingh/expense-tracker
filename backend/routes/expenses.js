const express = require('express');
const controller = require('../controllers/expenseController');
const { handleValidation, expenseRules, idRule, listRules } = require('../middleware/validation');

const router = express.Router();

router.get('/', listRules, handleValidation, controller.getExpenses);
router.post('/', expenseRules, handleValidation, controller.createExpense);
router.put('/:id', idRule, expenseRules, handleValidation, controller.updateExpense);
router.delete('/:id', idRule, handleValidation, controller.deleteExpense);

module.exports = router;