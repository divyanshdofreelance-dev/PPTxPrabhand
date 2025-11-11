// API Configuration
const config = {
  // Use local backend for development, production backend for deployed app
  API_URL: process.env.REACT_APP_API_URL || 'http://localhost:5001',
  
  // Alternative: Automatically detect based on environment
  // API_URL: process.env.NODE_ENV === 'production' 
  //   ? 'https://vandralthesisone.onrender.com'
  //   : 'http://localhost:5001'
};

export default config;

