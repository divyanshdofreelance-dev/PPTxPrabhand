/**
 * Theme utility functions for applying color themes to presentation elements
 */

/**
 * Get the current theme or return default theme
 * @param {Object} theme - The theme object from presentation
 * @returns {Object} Theme colors object
 */
export const getThemeColors = (theme) => {
  if (!theme || !theme.colors) {
    // Default theme (Academic Blue)
    return {
      primary: '#2563eb',
      secondary: '#1e40af',
      accent: '#60a5fa',
      background: '#f8fafc',
      text: '#1e293b',
      textLight: '#64748b'
    };
  }
  return theme.colors;
};

/**
 * Apply theme colors to inline styles
 * @param {Object} theme - The theme object
 * @param {string} type - The element type ('primary', 'secondary', 'accent', 'background', 'text', 'textLight')
 * @returns {Object} Inline style object
 */
export const getThemeStyle = (theme, type) => {
  const colors = getThemeColors(theme);
  
  switch (type) {
    case 'primary':
      return { color: colors.primary };
    case 'primaryBg':
      return { backgroundColor: colors.primary, color: '#ffffff' };
    case 'secondary':
      return { color: colors.secondary };
    case 'secondaryBg':
      return { backgroundColor: colors.secondary, color: '#ffffff' };
    case 'accent':
      return { color: colors.accent };
    case 'accentBg':
      return { backgroundColor: colors.accent, color: '#ffffff' };
    case 'background':
      return { backgroundColor: colors.background };
    case 'text':
      return { color: colors.text };
    case 'textLight':
      return { color: colors.textLight };
    case 'border':
      return { borderColor: colors.primary };
    default:
      return {};
  }
};

/**
 * Generate Tailwind-compatible color classes (for dynamic styling)
 * Note: This returns inline styles since Tailwind can't generate classes dynamically
 * @param {Object} theme - The theme object
 * @returns {Object} Style objects for different element types
 */
export const getThemeStyles = (theme) => {
  const colors = getThemeColors(theme);
  
  return {
    title: { color: colors.primary },
    subtitle: { color: colors.secondary },
    heading: { color: colors.secondary },
    text: { color: colors.text },
    textLight: { color: colors.textLight },
    background: { backgroundColor: colors.background },
    button: {
      backgroundColor: colors.primary,
      color: '#ffffff',
      borderColor: colors.primary
    },
    buttonOutline: {
      backgroundColor: 'transparent',
      color: colors.primary,
      borderColor: colors.primary,
      borderWidth: '2px'
    },
    accent: {
      backgroundColor: colors.accent,
      color: '#ffffff'
    },
    card: {
      backgroundColor: '#ffffff',
      borderColor: colors.primary,
      borderWidth: '1px'
    }
  };
};

/**
 * Create gradient style from theme colors
 * @param {Object} theme - The theme object
 * @param {string} direction - Gradient direction ('to-r', 'to-br', etc.)
 * @returns {Object} Gradient background style
 */
export const getThemeGradient = (theme, direction = 'to-r') => {
  const colors = getThemeColors(theme);
  
  let gradientDirection;
  switch (direction) {
    case 'to-r':
      gradientDirection = 'to right';
      break;
    case 'to-br':
      gradientDirection = 'to bottom right';
      break;
    case 'to-b':
      gradientDirection = 'to bottom';
      break;
    case 'to-tr':
      gradientDirection = 'to top right';
      break;
    default:
      gradientDirection = 'to right';
  }
  
  return {
    background: `linear-gradient(${gradientDirection}, ${colors.primary}, ${colors.secondary})`
  };
};

/**
 * Get theme-aware shadow styles
 * @param {Object} theme - The theme object
 * @param {string} intensity - Shadow intensity ('sm', 'md', 'lg')
 * @returns {Object} Box shadow style
 */
export const getThemeShadow = (theme, intensity = 'md') => {
  const colors = getThemeColors(theme);
  
  // Convert hex to rgba for shadow
  const hexToRgba = (hex, alpha) => {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  };
  
  const shadowColor = hexToRgba(colors.primary, 0.2);
  
  switch (intensity) {
    case 'sm':
      return { boxShadow: `0 1px 2px 0 ${shadowColor}` };
    case 'md':
      return { boxShadow: `0 4px 6px -1px ${shadowColor}, 0 2px 4px -1px ${shadowColor}` };
    case 'lg':
      return { boxShadow: `0 10px 15px -3px ${shadowColor}, 0 4px 6px -2px ${shadowColor}` };
    default:
      return { boxShadow: `0 4px 6px -1px ${shadowColor}` };
  }
};

/**
 * Save theme to localStorage
 * @param {string} presentationId - The presentation ID
 * @param {Object} theme - The theme object
 */
export const saveThemeToStorage = (presentationId, theme) => {
  try {
    const key = `presentation-theme-${presentationId}`;
    localStorage.setItem(key, JSON.stringify(theme));
  } catch (e) {
    console.error('Failed to save theme to localStorage', e);
  }
};

/**
 * Load theme from localStorage
 * @param {string} presentationId - The presentation ID
 * @returns {Object|null} Theme object or null if not found
 */
export const loadThemeFromStorage = (presentationId) => {
  try {
    const key = `presentation-theme-${presentationId}`;
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : null;
  } catch (e) {
    console.error('Failed to load theme from localStorage', e);
    return null;
  }
};

/**
 * Apply theme to CSS variables (alternative approach)
 * @param {Object} theme - The theme object
 */
export const applythemeToCSS = (theme) => {
  const colors = getThemeColors(theme);
  const root = document.documentElement;
  
  root.style.setProperty('--theme-primary', colors.primary);
  root.style.setProperty('--theme-secondary', colors.secondary);
  root.style.setProperty('--theme-accent', colors.accent);
  root.style.setProperty('--theme-background', colors.background);
  root.style.setProperty('--theme-text', colors.text);
  root.style.setProperty('--theme-text-light', colors.textLight);
};

const themeUtils = {
  getThemeColors,
  getThemeStyle,
  getThemeStyles,
  getThemeGradient,
  getThemeShadow,
  saveThemeToStorage,
  loadThemeFromStorage,
  applythemeToCSS
};

export default themeUtils;
