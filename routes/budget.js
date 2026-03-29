const express = require('express');
const router = express.Router();
const { readData, writeData, getCurrentMonth } = require('../models/store');

// Get full budget plan
router.get('/plan', (req, res) => {
  const data = readData();
  const monthKey = req.query.month || getCurrentMonth();
  const monthData = data.months[monthKey] || { income: [], expenses: [], savings: [], totalIncome: 0 };

  // Calculate totals
  const totalIncome = monthData.income.reduce((s, i) => s + i.amount, 0);
  const totalExpenses = monthData.expenses.reduce((s, e) => s + e.amount, 0);
  const totalSavings = monthData.savings.reduce((s, s2) => s + s2.amount, 0);
  const remaining = totalIncome - totalExpenses - totalSavings;

  // Expense breakdown by category
  const categoryTotals = {};
  monthData.expenses.forEach(e => {
    categoryTotals[e.category] = (categoryTotals[e.category] || 0) + e.amount;
  });

  // Portions allocation
  const portions = data.budgetPlan.portions;
  const portionAmounts = {};
  Object.entries(portions).forEach(([key, pct]) => {
    portionAmounts[key] = Math.round((pct / 100) * totalIncome);
  });

  res.json({
    success: true,
    monthKey,
    totalIncome,
    totalExpenses,
    totalSavings,
    remaining,
    portions,
    portionAmounts,
    categoryTotals,
    monthData
  });
});

// Update portions
router.post('/portions', (req, res) => {
  const data = readData();
  const { portions } = req.body;

  const total = Object.values(portions).reduce((s, v) => s + Number(v), 0);
  if (Math.abs(total - 100) > 0.1) {
    return res.json({ success: false, message: `Portions ka total 100% hona chahiye. Abhi: ${total}%` });
  }

  data.budgetPlan.portions = portions;
  writeData(data);
  res.json({ success: true, message: 'Budget portions update ho gaye!' });
});

// Get all months summary
router.get('/months', (req, res) => {
  const data = readData();
  const summary = Object.entries(data.months).map(([key, m]) => {
    const inc = m.income.reduce((s, i) => s + i.amount, 0);
    const exp = m.expenses.reduce((s, e) => s + e.amount, 0);
    const sav = m.savings.reduce((s, s2) => s + s2.amount, 0);
    return { key, totalIncome: inc, totalExpenses: exp, totalSavings: sav, balance: inc - exp - sav };
  }).sort((a, b) => b.key.localeCompare(a.key));
  res.json({ success: true, months: summary });
});

// Get dashboard stats
router.get('/stats', (req, res) => {
  const data = readData();
  const months = Object.values(data.months);
  const allIncome = months.reduce((s, m) => s + m.income.reduce((a, i) => a + i.amount, 0), 0);
  const allExpenses = months.reduce((s, m) => s + m.expenses.reduce((a, e) => a + e.amount, 0), 0);
  const allSavings = months.reduce((s, m) => s + m.savings.reduce((a, s2) => a + s2.amount, 0), 0);
  res.json({ success: true, allIncome, allExpenses, allSavings, totalMonths: months.length });
});

module.exports = router;
