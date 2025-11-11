import DOMPurify from 'dompurify';

/**
 * Sanitize HTML content to prevent XSS attacks
 * @param {string} dirty - Potentially unsafe HTML string
 * @returns {string} - Sanitized HTML safe for rendering
 */
export const sanitizeHTML = (dirty) => {
  if (!dirty || typeof dirty !== 'string') return '';
  
  return DOMPurify.sanitize(dirty, {
    ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'u', 'br', 'p', 'span', 'div'],
    ALLOWED_ATTR: ['class'],
    KEEP_CONTENT: true
  });
};

/**
 * Sanitize plain text (remove all HTML)
 * @param {string} text - Text that may contain HTML
 * @returns {string} - Plain text with HTML removed
 */
export const sanitizeText = (text) => {
  if (!text || typeof text !== 'string') return '';
  
  // Remove all HTML tags
  return DOMPurify.sanitize(text, {
    ALLOWED_TAGS: [],
    KEEP_CONTENT: true
  });
};

/**
 * Validate and sanitize college/institution name
 * @param {string} name - Institution name
 * @returns {string} - Sanitized name
 */
export const sanitizeInstitutionName = (name) => {
  if (!name || typeof name !== 'string') return '';
  
  // Allow only alphanumeric, spaces, hyphens, apostrophes, periods
  const cleaned = name.replace(/[^a-zA-Z0-9\s\-'.]/g, '');
  
  // Limit length
  return cleaned.substring(0, 200);
};

/**
 * Validate file for upload
 * @param {File} file - File object
 * @param {Object} options - Validation options
 * @returns {Object} - {valid: boolean, error: string}
 */
export const validateFile = (file, options = {}) => {
  const {
    maxSize = 2 * 1024 * 1024, // 2MB default
    allowedTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/svg+xml']
  } = options;

  if (!file) {
    return { valid: false, error: 'No file provided' };
  }

  // Check file size
  if (file.size > maxSize) {
    return { 
      valid: false, 
      error: `File too large. Maximum size is ${(maxSize / 1024 / 1024).toFixed(1)}MB` 
    };
  }

  // Check file type
  if (!allowedTypes.includes(file.type)) {
    return { 
      valid: false, 
      error: `Invalid file type. Allowed: ${allowedTypes.join(', ')}` 
    };
  }

  // Check filename
  const filename = file.name;
  if (filename.length > 255) {
    return { valid: false, error: 'Filename too long' };
  }

  // Check for double extensions (.jpg.exe)
  const parts = filename.split('.');
  if (parts.length > 2) {
    return { valid: false, error: 'Invalid filename format' };
  }

  return { valid: true, error: null };
};

