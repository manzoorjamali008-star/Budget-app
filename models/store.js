const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join(__dirname, '../data/store.json');

const defaultData = {
  income: [],
  expenses: [],
  savings: [],
  budgetPlan: {
    totalIncome: 0,
    portions: {
      gharKaKharcha: 30,   // Home expenses
      khanaKhuraki: 20,    // Food & grocery
      transport: 10,       // Transport
      education: 10,       // Education
      health: 10,          // Health
      extraKharcha: 10,    // Extra/Misc
      savings: 10          // Savings
    }
  },
  months: {}
};

function readData() {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      writeData(defaultData);
      return defaultData;
    }
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(raw);
  } catch (e) {
    return defaultData;
  }
}

function writeData(data) {
  const dir = path.dirname(DATA_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

function getCurrentMonth() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

function getMonthData(monthKey) {
  const data = readData();
  const key = monthKey || getCurrentMonth();
  if (!data.months[key]) {
    data.months[key] = {
      key,
      income: [],
      expenses: [],
      savings: [],
      totalIncome: 0,
      notes: ''
    };
    writeData(data);
  }
  return { data, monthKey: key };
}

module.exports = { readData, writeData, getCurrentMonth, getMonthData };
