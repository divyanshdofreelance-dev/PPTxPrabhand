const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const morgan = require('morgan');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 5001;

// Version: 1.0.1 - Updated CORS for Vercel deployments

// Security Headers
app.use(helmet({
  contentSecurityPolicy: false, // Disable for now, configure properly in production
  crossOriginEmbedderPolicy: false
}));

// CORS Configuration - Secure
const allowedOrigins = process.env.ALLOWED_ORIGINS 
  ? process.env.ALLOWED_ORIGINS.split(',')
  : ['http://localhost:3000'];

const corsOptions = {
  origin: function (origin, callback) {
    // Allow requests with no origin (mobile apps, Postman, curl)
    if (!origin) return callback(null, true);
    
    // Check if origin is in allowed origins
    if (allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } 
    // Allow all Vercel preview deployments
    else if (origin && origin.match(/https:\/\/.*\.vercel\.app$/)) {
      callback(null, true);
    }
    else {
      console.warn(`CORS blocked origin: ${origin}`);
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'auth-token']
};

app.use(cors(corsOptions));
app.use(morgan('dev'));
app.use(express.json({ limit: '10mb' })); // Limit request size
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use('/uploads', express.static('uploads'));

// Rate Limiting - General API
const apiLimiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

app.use('/api/', apiLimiter);

// Import routes
const authRoute = require('./routes/auth');
const userRoute = require('./routes/user');
const workspaceRoute = require('./routes/workspace');
const invitationRoute = require('./routes/invitations');
const presentationRoute = require('./routes/presentations');
const imagesRoute = require('./routes/images');

// Route Middlewares
app.use('/api/auth', authRoute);
app.use('/api/user', userRoute);
app.use('/api/workspaces', workspaceRoute);
app.use('/api/invitations', invitationRoute);
app.use('/api/presentations', presentationRoute);
app.use('/api/images', imagesRoute);

app.get('/', (req, res) => {
  res.send('Hello from the backend!');
});

// MongoDB Connection - Now uses environment variable for security
const mongoURI = process.env.MONGODB_URI;
if (!mongoURI) {
  console.error('FATAL ERROR: MONGODB_URI not defined in environment variables');
  process.exit(1);
}

mongoose.connect(mongoURI)
  .then(() => console.log('MongoDB database connection established successfully'))
  .catch(err => {
    console.error('MongoDB connection error:', err.message);
    // App continues to work with temp presentations even if MongoDB fails
  });

app.listen(port, () => {
    console.log(`Server is running on port: ${port}`);
}); 