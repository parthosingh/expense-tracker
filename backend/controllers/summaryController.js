const Expense = require('../models/Expense');
const Budget = require('../models/Budget');

const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const round2 = (n) => Math.round(n * 100) / 100;

const getSummary = asyncHandler(async (req, res) => {
  const { month } = req.query;
  const [year, m] = month.split('-').map(Number);
  const range = {
    $gte: new Date(Date.UTC(year, m - 1, 1)),
    $lt: new Date(Date.UTC(year, m, 1)),
  };

  const rows = await Expense.aggregate([
    { $match: { date: range } },
    { $group: { _id: '$category', total: { $sum: '$amount' }, count: { $sum: 1 } } },
    { $sort: { total: -1 } },
  ]);

  const byCategory = rows.map((r) => ({ category: r._id, total: round2(r.total), count: r.count }));
  const total = round2(byCategory.reduce((sum, c) => sum + c.total, 0));
  const count = byCategory.reduce((sum, c) => sum + c.count, 0);

  const budgetDoc = await Budget.findOne({ month });
  const limit = budgetDoc ? budgetDoc.limit : null;

  res.json({
    month,
    total,
    count,
    byCategory,
    budget: limit,
    remaining: limit === null ? null : round2(limit - total),
    percentUsed: limit ? round2((total / limit) * 100) : null,
    overBudget: limit !== null && total > limit,
  });
});

const getBudget = asyncHandler(async (req, res) => {
  const budget = await Budget.findOne({ month: req.params.month });
  res.json({ month: req.params.month, limit: budget ? budget.limit : null });
});

const setBudget = asyncHandler(async (req, res) => {
  const budget = await Budget.findOneAndUpdate(
    { month: req.params.month },
    { limit: req.body.limit },
    { returnDocument: 'after', upsert: true, runValidators: true }
  );
  res.json({ month: budget.month, limit: budget.limit });
});

module.exports = { getSummary, getBudget, setBudget };