const express = require('express');
const bodyParser = require('body-parser');
const session = require('express-session');
const path = require('path');

const budgetRoutes = require('./routes/budget');
const incomeRoutes = require('./routes/income');
const expenseRoutes = require('./routes/expense');
const savingRoutes = require('./routes/saving');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.use(session({
  secret: 'budget-app-secret-2024',
  resave: false,
  saveUninitialized: true,
  cookie: { secure: false }
}));

// View engine
app.set('view engine', 'html');

// Routes
app.use('/api/budget', budgetRoutes);
app.use('/api/income', incomeRoutes);
app.use('/api/expense', expenseRoutes);
app.use('/api/saving', savingRoutes);

// Home
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`✅ Budget Manager running at http://localhost:${PORT}`);
});
