require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./src/config/db');
const swaggerUi = require('swagger-ui-express');

// Import routes
const authRoutes = require('./src/routes/authRoutes');
const txnRoutes = require('./src/routes/txnRoutes');
const walletRoutes = require('./src/routes/walletRoutes'); // New Routes

let swaggerDocument = {};
try {
  swaggerDocument = require('./swagger-output.json');
} catch (e) {
  console.log("Swagger doc not generated yet. Run 'npm run swagger'");
}

const app = express();
connectDB();

// Setup CORS allowed origins
const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:3000',
  ...(process.env.FRONTEND_URL
    ? process.env.FRONTEND_URL.split(',').map((url) => url.trim().replace(/\/+$/, ''))
    : []),
];

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps, Postman) or if unrestricted
      if (!origin || !process.env.FRONTEND_URL || process.env.FRONTEND_URL === '*' || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(null, true);
    },
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

app.get('/', (req, res) => {
  res.send('RupeeGo Backend is running...');
});

// App Routes (RupeeGo endpoints)
app.use('/api/auth', authRoutes);
app.use('/api/transactions', txnRoutes);
app.use('/api/wallet', walletRoutes);

// Aliases for /api/rupeego/* routes
app.use('/api/rupeego/auth', authRoutes);
app.use('/api/rupeego/transactions', txnRoutes);
app.use('/api/rupeego/wallet', walletRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Swagger Docs available at http://localhost:${PORT}/api-docs`);
});
