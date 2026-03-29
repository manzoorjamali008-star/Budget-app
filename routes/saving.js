const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const { getMonthData, writeData } = require('../models/store');

const SAVING_TYPES = [
  { key: 'emergency', label: 'Emergency Fund', icon: '🆘' },
  { key: 'investment', label: 'Investment', icon: '📈' },
  { key: 'goal', label: 'Goal Saving', icon: '🎯' },
  { key: 'bank', label: 'Bank Deposit', icon: '🏦' },
  { key: 'cash', label: 'Cash Saving', icon: '💰' },
  { key: 'other', label: 'Other', icon: '💼' }
];

// Get savings
router.get('/', (req, res) => {
  const { data, monthKey } = getMonthData(req.query.month);
  res.json({ success: true, savings: data.months[monthKey].savings, types: SAVING_TYPES, monthKey });
});

// Add saving
router.post('/', (req, res) => {
  const { amount, type, goal, description, month } = req.body;
  if (!amount || !type) return res.json({ success: false, message: 'Amount aur type zaroori hai' });

  const { data, monthKey } = getMonthData(month);
  const t = SAVING_TYPES.find(s => s.key === type);
  const entry = {
    id: uuidv4(),
    amount: parseFloat(amount),
    type,
    typeLabel: t ? t.label : type,
    typeIcon: t ? t.icon : '💼',
    goal: goal || '',
    description: description || '',
    date: new Date().toISOString(),
    monthKey
  };
  data.months[monthKey].savings.push(entry);
  writeData(data);
  res.json({ success: true, message: 'Saving add ho gayi!', entry });
});

// Delete saving
router.delete('/:id', (req, res) => {
  const { month } = req.query;
  const { data, monthKey } = getMonthData(month);
  data.months[monthKey].savings = data.months[monthKey].savings.filter(s => s.id !== req.params.id);
  writeData(data);
  res.json({ success: true, message: 'Saving delete ho gayi!' });
});

module.exports = router;
