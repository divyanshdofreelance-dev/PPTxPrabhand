/**
 * Citation Formatter Utility
 * Formats citations for different media types and sources according to academic standards
 */

/**
 * Format a citation based on media type and source
 * @param {Object} media - Media reference object
 * @param {string} media.type - Type of media (image, video, diagram)
 * @param {string} media.searchTerm - Search term used
 * @param {string} media.suggestedSource - Source of the media
 * @param {string} media.url - URL of the media (if available)
 * @param {string} media.description - Description of the media
 * @returns {string} Formatted citation
 */
export const formatCitation = (media) => {
  const currentYear = new Date().getFullYear();
  
  // If custom citation is already provided, use it
  if (media.citation && media.citation.trim()) {
    return media.citation;
  }

  // Generate citation based on source
  switch (media.suggestedSource) {
    case 'Wikimedia Commons':
      return `Image from Wikimedia Commons. "${media.searchTerm}". Retrieved ${currentYear}. Available at: ${media.url || 'commons.wikimedia.org'}. Licensed under Creative Commons.`;
    
    case 'YouTube Educational':
    case 'YouTube':
      return `Video: "${media.searchTerm}". YouTube. Retrieved ${currentYear}. ${media.url || ''}`;
    
    case 'NASA Image Gallery':
      return `Image courtesy of NASA. "${media.searchTerm}". ${currentYear}. Public domain. ${media.url || 'images.nasa.gov'}`;
    
    case 'Google Scholar':
      return `Source: "${media.searchTerm}". Retrieved from Google Scholar, ${currentYear}. ${media.url || ''}`;
    
    case 'Unsplash':
      return `Photo from Unsplash. "${media.searchTerm}". Retrieved ${currentYear}. ${media.url || 'unsplash.com'}. Free to use under Unsplash License.`;
    
    case 'Pexels':
      return `Photo from Pexels. "${media.searchTerm}". Retrieved ${currentYear}. ${media.url || 'pexels.com'}. Free to use.`;
    
    case 'Educational database':
    case 'OpenStax':
      return `Educational Resource: "${media.searchTerm}". OpenStax/Educational Database. Retrieved ${currentYear}. ${media.url || ''}. Licensed for educational use.`;
    
    default:
      return `Source: "${media.searchTerm}" from ${media.suggestedSource}. Retrieved ${currentYear}. ${media.url || ''}`;
  }
};

/**
 * Format citation in APA style
 * @param {Object} params - Citation parameters
 * @returns {string} APA formatted citation
 */
export const formatAPA = ({ author = 'Unknown', year = new Date().getFullYear(), title, source, url }) => {
  let citation = `${author}. (${year}). ${title}.`;
  if (source) {
    citation += ` ${source}.`;
  }
  if (url) {
    citation += ` Retrieved from ${url}`;
  }
  return citation;
};

/**
 * Format citation in MLA style
 * @param {Object} params - Citation parameters
 * @returns {string} MLA formatted citation
 */
export const formatMLA = ({ author = 'Unknown', title, source, year = new Date().getFullYear(), url }) => {
  let citation = `${author}. "${title}."`;
  if (source) {
    citation += ` ${source},`;
  }
  citation += ` ${year}.`;
  if (url) {
    citation += ` Web. ${url}`;
  }
  return citation;
};

/**
 * Format citation in Chicago style
 * @param {Object} params - Citation parameters
 * @returns {string} Chicago formatted citation
 */
export const formatChicago = ({ author = 'Unknown', title, source, year = new Date().getFullYear(), url }) => {
  let citation = `${author}. "${title}."`;
  if (source) {
    citation += ` ${source}`;
  }
  citation += ` (${year}).`;
  if (url) {
    citation += ` ${url}.`;
  }
  return citation;
};

/**
 * Get suggested sources for different media types
 * @param {string} mediaType - Type of media
 * @returns {Array} Array of suggested sources
 */
export const getSuggestedSources = (mediaType) => {
  const commonSources = {
    image: [
      'Wikimedia Commons',
      'Unsplash',
      'Pexels',
      'NASA Image Gallery',
      'Library of Congress',
      'Pixabay',
      'Google Images'
    ],
    video: [
      'YouTube Educational',
      'Khan Academy',
      'TED-Ed',
      'Crash Course',
      'PBS LearningMedia',
      'National Geographic'
    ],
    diagram: [
      'OpenStax',
      'Educational database',
      'Wikimedia Commons',
      'Science Direct',
      'Research Gate',
      'PLOS ONE'
    ]
  };

  return commonSources[mediaType] || ['Google Search', 'Educational Resources'];
};

/**
 * Validate and clean URL
 * @param {string} url - URL to validate
 * @returns {Object} { isValid: boolean, cleanUrl: string }
 */
export const validateUrl = (url) => {
  if (!url || typeof url !== 'string') {
    return { isValid: false, cleanUrl: '' };
  }

  try {
    const cleanUrl = url.trim();
    const urlObj = new URL(cleanUrl);
    return { 
      isValid: true, 
      cleanUrl: urlObj.href,
      domain: urlObj.hostname 
    };
  } catch (error) {
    // Try adding https:// if protocol is missing
    try {
      const withProtocol = `https://${url.trim()}`;
      const urlObj = new URL(withProtocol);
      return { 
        isValid: true, 
        cleanUrl: urlObj.href,
        domain: urlObj.hostname 
      };
    } catch {
      return { isValid: false, cleanUrl: url };
    }
  }
};

/**
 * Generate search URL for media
 * @param {string} searchTerm - Search term
 * @param {string} source - Source to search in
 * @returns {string} Search URL
 */
export const generateSearchUrl = (searchTerm, source) => {
  const term = encodeURIComponent(searchTerm);
  
  const sourceUrls = {
    'Wikimedia Commons': `https://commons.wikimedia.org/w/index.php?search=${term}`,
    'YouTube Educational': `https://www.youtube.com/results?search_query=${term}+educational`,
    'YouTube': `https://www.youtube.com/results?search_query=${term}`,
    'NASA Image Gallery': `https://images.nasa.gov/search-results?q=${term}`,
    'Google Scholar': `https://scholar.google.com/scholar?q=${term}`,
    'Unsplash': `https://unsplash.com/s/photos/${term}`,
    'Pexels': `https://www.pexels.com/search/${term}`,
    'Khan Academy': `https://www.khanacademy.org/search?page_search_query=${term}`,
    'OpenStax': `https://openstax.org/search?q=${term}`,
    'Library of Congress': `https://www.loc.gov/search/?q=${term}&fo=json`,
    'Google Images': `https://www.google.com/search?q=${term}&tbm=isch`
  };

  return sourceUrls[source] || `https://www.google.com/search?q=${term}`;
};

/**
 * Extract metadata from URL
 * @param {string} url - URL to extract metadata from
 * @returns {Object} Metadata object
 */
export const extractMetadata = (url) => {
  try {
    const urlObj = new URL(url);
    const domain = urlObj.hostname.replace('www.', '');
    
    // Determine media type from URL
    let mediaType = 'image';
    if (domain.includes('youtube.com') || domain.includes('vimeo.com')) {
      mediaType = 'video';
    }
    
    // Extract potential title from URL path
    const pathParts = urlObj.pathname.split('/').filter(p => p);
    const lastPart = pathParts[pathParts.length - 1] || '';
    const title = lastPart.replace(/[-_]/g, ' ').replace(/\.[^.]+$/, '');
    
    return {
      domain,
      mediaType,
      suggestedTitle: title,
      source: domain
    };
  } catch {
    return {
      domain: 'Unknown',
      mediaType: 'image',
      suggestedTitle: '',
      source: 'Unknown'
    };
  }
};

export default {
  formatCitation,
  formatAPA,
  formatMLA,
  formatChicago,
  getSuggestedSources,
  validateUrl,
  generateSearchUrl,
  extractMetadata
};

