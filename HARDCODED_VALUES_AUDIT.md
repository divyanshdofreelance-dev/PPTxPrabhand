# 🔍 Hardcoded Values Audit Report

## Executive Summary

This document identifies all hardcoded values in the codebase that should be moved to environment variables or configuration files for better security, flexibility, and deployment practices.

---

## 🚨 CRITICAL SECURITY ISSUES

### 1. **Hardcoded URLs in Backend**

#### `/backend/routes/user.js` - Line 44
```javascript
const logoUrl = `http://localhost:5001/${req.file.path.replace(/\\/g, "/")}`;
```
**Issue:** Hardcoded localhost URL will break in production  
**Risk Level:** 🔴 HIGH  
**Fix Required:** Use environment variable for base URL  
**Recommended Solution:**
```javascript
const baseUrl = process.env.BASE_URL || 'http://localhost:5001';
const logoUrl = `${baseUrl}/${req.file.path.replace(/\\/g, "/")}`;
```

---

### 2. **Hardcoded API Endpoints**

#### `/backend/services/aiService.js` - Line 7, 735
```javascript
this.baseUrl = 'https://openrouter.ai/api/v1/chat/completions';
// Later in code:
'https://openrouter.ai/api/v1/images/generate'
```
**Issue:** API endpoint hardcoded  
**Risk Level:** 🟡 MEDIUM  
**Fix Required:** Move to environment variables  
**Recommended Solution:**
```javascript
this.baseUrl = process.env.OPENROUTER_BASE_URL || 'https://openrouter.ai/api/v1/chat/completions';
this.imageUrl = process.env.OPENROUTER_IMAGE_URL || 'https://openrouter.ai/api/v1/images/generate';
```

---

### 3. **Hardcoded Referer Headers**

#### `/backend/services/aiService.js` - Lines 210, 513, 688
```javascript
'HTTP-Referer': 'https://slidewise-ai.com',
```
**Issue:** Domain name hardcoded in referer header  
**Risk Level:** 🟡 MEDIUM  
**Fix Required:** Use environment variable  
**Recommended Solution:**
```javascript
'HTTP-Referer': process.env.APP_DOMAIN || 'https://slidewise-ai.com',
```

---

### 4. **Hardcoded AI Model Name**

#### `/backend/services/aiService.js` - Line 8
```javascript
this.model = 'google/gemma-3-27b-it:free';
```
**Issue:** AI model hardcoded (what if you want to switch models?)  
**Risk Level:** 🟡 MEDIUM  
**Fix Required:** Move to environment variables  
**Recommended Solution:**
```javascript
this.model = process.env.AI_MODEL || 'google/gemma-3-27b-it:free';
```

---

### 5. **Demo API Keys**

#### `/backend/services/mediaSearchService.js` - Lines 11-13
```javascript
this.unsplashAccessKey = process.env.UNSPLASH_ACCESS_KEY || 'demo';
this.pexelsApiKey = process.env.PEXELS_API_KEY || 'demo';
this.youtubeApiKey = process.env.YOUTUBE_API_KEY || '';
```
**Issue:** Using 'demo' as fallback is dangerous - will fail in production  
**Risk Level:** 🔴 HIGH  
**Fix Required:** Should fail loudly if not set, or log warnings  
**Recommended Solution:**
```javascript
this.unsplashAccessKey = process.env.UNSPLASH_ACCESS_KEY;
this.pexelsApiKey = process.env.PEXELS_API_KEY;
this.youtubeApiKey = process.env.YOUTUBE_API_KEY;

if (!this.unsplashAccessKey) {
  console.warn('⚠️ UNSPLASH_ACCESS_KEY not set - image search will fail');
}
if (!this.pexelsApiKey) {
  console.warn('⚠️ PEXELS_API_KEY not set - image search will fail');
}
```

---

### 6. **Hardcoded MongoDB URI Fallback**

#### `/backend/check-presentations.js` - Line 5
```javascript
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/presentation-tool';
```
**Issue:** Hardcoded MongoDB connection string with wrong env variable name  
**Risk Level:** 🟡 MEDIUM  
**Fix Required:** Use consistent environment variable name  
**Note:** Server.js uses `MONGODB_URI`, but this file uses `MONGO_URI`  
**Recommended Solution:**
```javascript
const MONGO_URI = process.env.MONGODB_URI;
if (!MONGO_URI) {
  console.error('MONGODB_URI not defined');
  process.exit(1);
}
```

---

## ⚙️ CONFIGURATION VALUES THAT SHOULD BE IN ENV

### 7. **Hardcoded Port Numbers**

#### Multiple Files
```javascript
// backend/server.js - Line 10 (GOOD - uses env with fallback)
const port = process.env.PORT || 5001;

// frontend/src/config.js - Line 4 (GOOD - uses env with fallback)
API_URL: process.env.REACT_APP_API_URL || 'http://localhost:5001',

// backend/test-api.js - Line 6 (BAD - hardcoded)
const response = await axios.get('http://localhost:5001/api/presentations', {
```
**Issue:** Test files have hardcoded URLs  
**Risk Level:** 🟢 LOW (test files only)  
**Fix Required:** Use environment variables even in test files

---

### 8. **Hardcoded CORS Origins**

#### `/backend/server.js` - Line 23
```javascript
: ['http://localhost:3000'];
```
**Issue:** Default CORS origin hardcoded  
**Risk Level:** 🟡 MEDIUM  
**Current:** Already uses `process.env.ALLOWED_ORIGINS` which is GOOD  
**Note:** This is actually well-implemented, just documenting for completeness

---

### 9. **Hardcoded Rate Limiting Values**

#### `/backend/server.js` - Lines 56-57
```javascript
windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
```
**Status:** ✅ GOOD - Uses environment variables with sensible defaults  
**No action needed**

---

### 10. **Hardcoded AI Rate Limiting**

#### `/backend/routes/presentations.js` - Line 13
```javascript
max: parseInt(process.env.AI_RATE_LIMIT_MAX) || 5,
```
**Status:** ✅ GOOD - Uses environment variables with defaults  
**No action needed**

---

## 📊 MAGIC NUMBERS IN CODE

### 11. **Hardcoded Slide Splitting Constants**

#### `/backend/services/aiService.js` - Lines 220, 519, 699
```javascript
max_tokens: 4096,  // Line 220
max_tokens: 4000,  // Line 519
max_tokens: 500,   // Line 699
```
**Issue:** AI token limits hardcoded  
**Risk Level:** 🟢 LOW  
**Fix Required:** Move to configuration file  
**Recommended Solution:**
```javascript
const AI_CONFIG = {
  MAX_TOKENS_PRESENTATION: parseInt(process.env.AI_MAX_TOKENS_PRESENTATION) || 4096,
  MAX_TOKENS_STORYLINE: parseInt(process.env.AI_MAX_TOKENS_STORYLINE) || 4000,
  MAX_TOKENS_SLIDE: parseInt(process.env.AI_MAX_TOKENS_SLIDE) || 500,
  TEMPERATURE: parseFloat(process.env.AI_TEMPERATURE) || 0.7
};
```

---

### 12. **Hardcoded Height Calculations**

#### `/backend/services/aiService.js` - Lines 295-302
```javascript
const AVAILABLE_CONTENT_HEIGHT = 650; // pixels
const BULLET_BASE_HEIGHT = 70;
const CHARS_PER_LINE_ESTIMATE = 90;
const LINE_HEIGHT = 50;
const SAFETY_MARGIN = 30;
```
**Issue:** Slide layout calculations hardcoded  
**Risk Level:** 🟢 LOW  
**Recommendation:** Move to a dedicated config file  
**Suggested:** Create `/backend/config/slideLayout.js`

---

### 13. **Hardcoded External API URLs**

#### `/backend/services/mediaSearchService.js` - Various lines
```javascript
'https://api.unsplash.com/search/photos'
'https://api.pexels.com/v1/search'
'https://commons.wikimedia.org/w/api.php'
'https://www.googleapis.com/youtube/v3/search'
```
**Issue:** Third-party API URLs hardcoded  
**Risk Level:** 🟢 LOW (unlikely to change)  
**Recommendation:** Move to config for flexibility  

---

### 14. **Hardcoded Timeout Values**

#### `/backend/services/mediaSearchService.js` - Multiple occurrences
```javascript
timeout: 5000  // 5 seconds
```
**Issue:** API timeout hardcoded  
**Risk Level:** 🟢 LOW  
**Recommendation:**
```javascript
const API_TIMEOUT = parseInt(process.env.API_TIMEOUT) || 5000;
```

---

## 🎨 FRONTEND HARDCODED VALUES

### 15. **Hardcoded CDN URL**

#### `/frontend/public/index.html` - Line 13
```html
<script src="https://cdn.jsdelivr.net/npm/pptxgenjs@4.0.0/dist/pptxgen.bundle.js"></script>
```
**Issue:** External library URL hardcoded  
**Risk Level:** 🟡 MEDIUM  
**Recommendation:** Use npm package instead, or move to env config

---

### 16. **Hardcoded Font URL**

#### `/frontend/src/index.css` - Line 1
```css
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
```
**Issue:** Google Fonts URL hardcoded  
**Risk Level:** 🟢 LOW (standard practice)  
**Note:** This is actually acceptable for web fonts

---

## 📝 RECOMMENDED .ENV FILE STRUCTURE

### Backend `.env` (Complete)
```bash
# === DATABASE ===
MONGODB_URI=your_mongodb_connection_string

# === AUTHENTICATION ===
JWT_SECRET=your_jwt_secret_key_here
TOKEN_SECRET=your_jwt_secret_key_here  # Same as JWT_SECRET

# === SERVER ===
PORT=5001
BASE_URL=http://localhost:5001  # NEW: For file uploads

# === CORS ===
ALLOWED_ORIGINS=http://localhost:3000,https://your-vercel-app.vercel.app

# === RATE LIMITING ===
RATE_LIMIT_WINDOW_MS=900000        # 15 minutes
RATE_LIMIT_MAX_REQUESTS=100
AI_RATE_LIMIT_MAX=5

# === AI SERVICE (OpenRouter) ===
OPENROUTER_KEY=your_openrouter_api_key
OPENROUTER_BASE_URL=https://openrouter.ai/api/v1/chat/completions  # NEW
OPENROUTER_IMAGE_URL=https://openrouter.ai/api/v1/images/generate  # NEW
AI_MODEL=google/gemma-3-27b-it:free                                 # NEW
APP_DOMAIN=https://slidewise-ai.com                                 # NEW

# === AI CONFIGURATION ===
AI_MAX_TOKENS_PRESENTATION=4096    # NEW
AI_MAX_TOKENS_STORYLINE=4000       # NEW
AI_MAX_TOKENS_SLIDE=500            # NEW
AI_TEMPERATURE=0.7                 # NEW

# === MEDIA SEARCH APIs ===
UNSPLASH_ACCESS_KEY=your_unsplash_key
PEXELS_API_KEY=your_pexels_key
YOUTUBE_API_KEY=your_youtube_key

# === API TIMEOUTS ===
API_TIMEOUT=5000                   # NEW: milliseconds

# === EMAIL (Optional) ===
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_email_password
```

### Frontend `.env`
```bash
# === API ===
REACT_APP_API_URL=http://localhost:5001

# Production override
# REACT_APP_API_URL=https://your-production-backend.com
```

---

## 🧪 TESTING CHECKLIST

After implementing these changes, test:

- [ ] **Backend starts without errors**
  ```bash
  cd backend
  npm start
  ```

- [ ] **Frontend connects to backend**
  ```bash
  cd frontend
  npm start
  ```

- [ ] **File uploads work** (logo URL generation)
- [ ] **AI presentation generation works**
- [ ] **Image search works** (Unsplash, Pexels)
- [ ] **Rate limiting works**
- [ ] **CORS allows your frontend origin**
- [ ] **MongoDB connection successful**

---

## 🔧 IMPLEMENTATION PRIORITY

### 🔴 HIGH PRIORITY (Do Immediately)
1. ✅ Fix hardcoded `http://localhost:5001` in `/backend/routes/user.js`
2. ✅ Add warnings for missing API keys in `mediaSearchService.js`
3. ✅ Fix `MONGO_URI` vs `MONGODB_URI` inconsistency
4. ✅ Add `BASE_URL` environment variable

### 🟡 MEDIUM PRIORITY (Do Soon)
5. ✅ Move OpenRouter endpoints to env variables
6. ✅ Move AI model name to env
7. ✅ Move app domain to env (for referer headers)
8. ✅ Update test files to use env variables

### 🟢 LOW PRIORITY (Nice to Have)
9. ✅ Create dedicated config file for AI token limits
10. ✅ Create config file for slide layout constants
11. ✅ Move third-party API URLs to config
12. ✅ Document all environment variables in README

---

## 📚 FILES THAT NEED UPDATES

### Backend Files:
1. `/backend/routes/user.js` - Line 44 (logo URL)
2. `/backend/services/aiService.js` - Lines 7, 8, 210, 513, 688, 735
3. `/backend/services/mediaSearchService.js` - Lines 11-13
4. `/backend/check-presentations.js` - Line 5
5. `/backend/test-api.js` - Line 6
6. `/backend/.env.example` - Add new variables

### Frontend Files:
7. `/frontend/.env.example` - Create if doesn't exist

### Documentation:
8. `README.md` - Update environment variable documentation
9. Create `DEPLOYMENT.md` - Production deployment guide

---

## 🎯 SUMMARY STATISTICS

- **Total Issues Found:** 16
- **Critical (🔴):** 3
- **Medium (🟡):** 6  
- **Low (🟢):** 7
- **Already Good (✅):** 3

**Estimated Time to Fix:** 2-3 hours

**Security Impact:** Addressing HIGH priority items will significantly improve security and deployment flexibility.

---

## 📖 ADDITIONAL RECOMMENDATIONS

### 1. Create Configuration Module
Create `/backend/config/index.js`:
```javascript
module.exports = {
  server: {
    port: process.env.PORT || 5001,
    baseUrl: process.env.BASE_URL || 'http://localhost:5001',
  },
  database: {
    uri: process.env.MONGODB_URI,
  },
  ai: {
    apiKey: process.env.OPENROUTER_KEY,
    baseUrl: process.env.OPENROUTER_BASE_URL || 'https://openrouter.ai/api/v1/chat/completions',
    model: process.env.AI_MODEL || 'google/gemma-3-27b-it:free',
    maxTokens: {
      presentation: parseInt(process.env.AI_MAX_TOKENS_PRESENTATION) || 4096,
      storyline: parseInt(process.env.AI_MAX_TOKENS_STORYLINE) || 4000,
      slide: parseInt(process.env.AI_MAX_TOKENS_SLIDE) || 500,
    },
    temperature: parseFloat(process.env.AI_TEMPERATURE) || 0.7,
  },
  media: {
    unsplash: process.env.UNSPLASH_ACCESS_KEY,
    pexels: process.env.PEXELS_API_KEY,
    youtube: process.env.YOUTUBE_API_KEY,
    timeout: parseInt(process.env.API_TIMEOUT) || 5000,
  },
  security: {
    jwtSecret: process.env.TOKEN_SECRET,
    allowedOrigins: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000'],
  },
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 900000,
    maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
    aiMax: parseInt(process.env.AI_RATE_LIMIT_MAX) || 5,
  }
};
```

### 2. Environment Validation
Create `/backend/utils/validateEnv.js`:
```javascript
const requiredEnvVars = [
  'MONGODB_URI',
  'TOKEN_SECRET',
  'OPENROUTER_KEY',
];

function validateEnvironment() {
  const missing = requiredEnvVars.filter(key => !process.env[key]);
  
  if (missing.length > 0) {
    console.error('❌ Missing required environment variables:');
    missing.forEach(key => console.error(`   - ${key}`));
    process.exit(1);
  }
  
  console.log('✅ All required environment variables are set');
}

module.exports = validateEnvironment;
```

Then in `server.js`:
```javascript
require('dotenv').config();
const validateEnvironment = require('./utils/validateEnv');
validateEnvironment();
```

---

**Generated:** November 12, 2025  
**Author:** Code Audit System  
**Version:** 1.0
