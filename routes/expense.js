const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const { readData, writeData, getCurrentMonth, getMonthData } = require('../models/store');

const CATEGORIES = [
  { key: 'gharKaKharcha', label: 'Ghar Ka Kharcha', icon: '🏠', color: '#e67e22' },
  { key: 'khanaKhuraki', label: 'Khana & Khuraki', icon: '🍽️', color: '#27ae60' },
  { key: 'transport', label: 'Transport', icon: '🚗', color: '#2980b9' },
  { key: 'education', label: 'Education', icon: '📚', color: '#8e44ad' },
  { key: 'health', label: 'Health', icon: '🏥', color: '#e74c3c' },
  { key: 'extraKharcha', label: 'Extra Kharcha', icon: '💸', color: '#95a5a6' },
  { key: 'utilities', label: 'Bijli/Paani/Gas', icon: '💡', color: '#f39c12' },
  { key: 'shopping', label: 'Shopping', icon: '🛒', color: '#1abc9c' },
  { key: 'entertainment', label: 'Entertainment', icon: '🎬', color: '#e91e63' },
  { key: 'other', label: 'Other', icon: '📦', color: '#7f8c8d' }
];

// Get expenses
router.get('/', (req, res) => {
  const { data, monthKey } = getMonthData(req.query.month);
  res.json({ success: true, expenses: data.months[monthKey].expenses, categories: CATEGORIES, monthKey });
});

router.get('/categories', (req, res) => {
  res.json({ success: true, categories: CATEGORIES });
});

// Add expense
router.post('/', (req, res) => {
  const { amount, category, description, title, month } = req.body;
  if (!amount || !category || !title) return res.json({ success: false, message: 'Amount, category aur title zaroori hai' });

  const { data, monthKey } = getMonthData(month);
  const cat = CATEGORIES.find(c => c.key === category);
  const entry = {
    id: uuidv4(),
    amount: parseFloat(amount),
    category,
    categoryLabel: cat ? cat.label : category,
    categoryIcon: cat ? cat.icon : '📦',
    title,
    description: description || '',
    date: new Date().toISOString(),
    monthKey
  };
  data.months[monthKey].expenses.push(entry);
  writeData(data);
  res.json({ success: true, message: 'Kharcha add ho gaya!', entry });
});

// Delete expense
router.delete('/:id', (req, res) => {
  const { month } = req.query;
  const { data, monthKey } = getMonthData(month);
  data.months[monthKey].expenses = data.months[monthKey].expenses.filter(e => e.id !== req.params.id);
  writeData(data);
  res.json({ success: true, message: 'Kharcha delete ho gaya!' });
});

module.exports = router;
