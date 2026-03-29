const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const { readData, writeData, getCurrentMonth, getMonthData } = require('../models/store');

// Get income for a month
router.get('/', (req, res) => {
  const { data, monthKey } = getMonthData(req.query.month);
  res.json({ success: true, income: data.months[monthKey].income, monthKey });
});

// Add income
router.post('/', (req, res) => {
  const { amount, source, description, month } = req.body;
  if (!amount || !source) return res.json({ success: false, message: 'Amount aur source zaroori hai' });

  const { data, monthKey } = getMonthData(month);
  const entry = {
    id: uuidv4(),
    amount: parseFloat(amount),
    source,
    description: description || '',
    date: new Date().toISOString(),
    monthKey
  };
  data.months[monthKey].income.push(entry);
  writeData(data);
  res.json({ success: true, message: 'Income add ho gayi!', entry });
});

// Delete income
router.delete('/:id', (req, res) => {
  const { month } = req.query;
  const { data, monthKey } = getMonthData(month);
  data.months[monthKey].income = data.months[monthKey].income.filter(i => i.id !== req.params.id);
  writeData(data);
  res.json({ success: true, message: 'Income delete ho gayi!' });
});

// Update income
router.put('/:id', (req, res) => {
  const { amount, source, description, month } = req.body;
  const { data, monthKey } = getMonthData(month);
  const idx = data.months[monthKey].income.findIndex(i => i.id === req.params.id);
  if (idx === -1) return res.json({ success: false, message: 'Income nahi mili' });
  data.months[monthKey].income[idx] = { ...data.months[monthKey].income[idx], amount: parseFloat(amount), source, description };
  writeData(data);
  res.json({ success: true, message: 'Income update ho gayi!' });
});

module.exports = router;
