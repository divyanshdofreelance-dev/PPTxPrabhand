/**
 * Media Search Service
 * Automatically fetches images and videos from free APIs
 */

const axios = require('axios');

class MediaSearchService {
    constructor() {
        // Free API keys - you can add your own for better rate limits
        this.unsplashAccessKey = process.env.UNSPLASH_ACCESS_KEY || 'demo';
        this.pexelsApiKey = process.env.PEXELS_API_KEY || 'demo';
        this.youtubeApiKey = process.env.YOUTUBE_API_KEY || '';
    }

    /**
     * Search for images using multiple free APIs
     * @param {string} query - Search term
     * @param {number} limit - Number of results
     * @returns {Promise<Array>} Array of image objects
     */
    async searchImages(query, limit = 3) {
        const results = [];

        try {
            // Try Unsplash first (high quality, free)
            const unsplashResults = await this.searchUnsplash(query, limit);
            results.push(...unsplashResults);
        } catch (error) {
            console.warn('Unsplash search failed:', error.message);
        }

        // If Unsplash didn't return enough results, try Pexels
        if (results.length < limit) {
            try {
                const pexelsResults = await this.searchPexels(query, limit - results.length);
                results.push(...pexelsResults);
            } catch (error) {
                console.warn('Pexels search failed:', error.message);
            }
        }

        // If still not enough, try Wikimedia Commons
        if (results.length < limit) {
            try {
                const wikimediaResults = await this.searchWikimedia(query, limit - results.length);
                results.push(...wikimediaResults);
            } catch (error) {
                console.warn('Wikimedia search failed:', error.message);
            }
        }

        return results.slice(0, limit);
    }

    /**
     * Search Unsplash for images
     */
    async searchUnsplash(query, limit = 3) {
        try {
            const response = await axios.get('https://api.unsplash.com/search/photos', {
                params: {
                    query: query,
                    per_page: limit,
                    orientation: 'landscape'
                },
                headers: {
                    'Authorization': `Client-ID ${this.unsplashAccessKey}`
                },
                timeout: 5000
            });

            return response.data.results.map(photo => ({
                url: photo.urls.regular,
                thumbnail: photo.urls.small,
                source: 'Unsplash',
                attribution: `Photo by ${photo.user.name} on Unsplash`,
                license: 'Unsplash License (Free to use)',
                downloadUrl: photo.links.download,
                authorUrl: photo.user.links.html
            }));
        } catch (error) {
            if (error.response?.status === 403 || error.response?.status === 401) {
                console.warn('Unsplash API key not configured or invalid');
            }
            return [];
        }
    }

    /**
     * Search Pexels for images
     */
    async searchPexels(query, limit = 3) {
        try {
            const response = await axios.get('https://api.pexels.com/v1/search', {
                params: {
                    query: query,
                    per_page: limit,
                    orientation: 'landscape'
                },
                headers: {
                    'Authorization': this.pexelsApiKey
                },
                timeout: 5000
            });

            return response.data.photos.map(photo => ({
                url: photo.src.large,
                thumbnail: photo.src.small,
                source: 'Pexels',
                attribution: `Photo by ${photo.photographer} on Pexels`,
                license: 'Pexels License (Free to use)',
                downloadUrl: photo.src.original,
                authorUrl: photo.photographer_url
            }));
        } catch (error) {
            if (error.response?.status === 403 || error.response?.status === 401) {
                console.warn('Pexels API key not configured or invalid');
            }
            return [];
        }
    }

    /**
     * Search Wikimedia Commons for images
     */
    async searchWikimedia(query, limit = 3) {
        try {
            const response = await axios.get('https://commons.wikimedia.org/w/api.php', {
                params: {
                    action: 'query',
                    format: 'json',
                    generator: 'search',
                    gsrsearch: query,
                    gsrlimit: limit,
                    prop: 'imageinfo',
                    iiprop: 'url|extmetadata',
                    iiurlwidth: 800
                },
                timeout: 5000
            });

            const pages = response.data.query?.pages || {};
            return Object.values(pages)
                .filter(page => page.imageinfo && page.imageinfo[0])
                .map(page => {
                    const info = page.imageinfo[0];
                    const metadata = info.extmetadata || {};
                    return {
                        url: info.url,
                        thumbnail: info.thumburl || info.url,
                        source: 'Wikimedia Commons',
                        attribution: metadata.Artist?.value || 'Unknown',
                        license: metadata.LicenseShortName?.value || 'Public Domain/CC',
                        downloadUrl: info.url,
                        authorUrl: info.descriptionurl
                    };
                });
        } catch (error) {
            console.warn('Wikimedia search failed:', error.message);
            return [];
        }
    }

    /**
     * Search for educational videos
     * @param {string} query - Search term
     * @param {number} limit - Number of results
     * @returns {Promise<Array>} Array of video objects
     */
    async searchVideos(query, limit = 2) {
        const results = [];

        // Try YouTube if API key is available
        if (this.youtubeApiKey) {
            try {
                const youtubeResults = await this.searchYouTube(query, limit);
                results.push(...youtubeResults);
            } catch (error) {
                console.warn('YouTube search failed:', error.message);
            }
        }

        // If no YouTube key or no results, provide search URLs instead
        if (results.length === 0) {
            results.push({
                url: `https://www.youtube.com/results?search_query=${encodeURIComponent(query + ' educational')}`,
                thumbnail: null,
                source: 'YouTube',
                title: `Search: ${query}`,
                attribution: 'Click to search YouTube',
                isSearchLink: true
            });
        }

        return results;
    }

    /**
     * Search YouTube for educational videos
     */
    async searchYouTube(query, limit = 2) {
        try {
            const response = await axios.get('https://www.googleapis.com/youtube/v3/search', {
                params: {
                    key: this.youtubeApiKey,
                    q: query + ' educational',
                    part: 'snippet',
                    type: 'video',
                    maxResults: limit,
                    videoDuration: 'medium', // 4-20 minutes
                    videoEmbeddable: 'true',
                    safeSearch: 'strict'
                },
                timeout: 5000
            });

            return response.data.items.map(item => ({
                url: `https://www.youtube.com/watch?v=${item.id.videoId}`,
                embedUrl: `https://www.youtube.com/embed/${item.id.videoId}`,
                thumbnail: item.snippet.thumbnails.high.url,
                source: 'YouTube',
                title: item.snippet.title,
                attribution: `${item.snippet.channelTitle} on YouTube`,
                license: 'YouTube Standard License',
                channelUrl: `https://www.youtube.com/channel/${item.snippet.channelId}`
            }));
        } catch (error) {
            console.warn('YouTube API search failed:', error.message);
            return [];
        }
    }

    /**
     * Fetch media for a specific reference
     * @param {Object} mediaReference - Media reference object
     * @returns {Promise<Object>} Updated media reference with actual URL
     */
    async fetchMediaForReference(mediaReference) {
        try {
            let results = [];

            if (mediaReference.type === 'image' || mediaReference.type === 'diagram') {
                results = await this.searchImages(mediaReference.searchTerm, 1);
            } else if (mediaReference.type === 'video') {
                results = await this.searchVideos(mediaReference.searchTerm, 1);
            }

            if (results.length > 0) {
                const media = results[0];
                return {
                    ...mediaReference,
                    url: media.url,
                    thumbnail: media.thumbnail,
                    actualSource: media.source,
                    attribution: media.attribution,
                    license: media.license,
                    downloadUrl: media.downloadUrl,
                    fetched: true,
                    fetchedAt: new Date().toISOString()
                };
            }

            return {
                ...mediaReference,
                fetched: false,
                error: 'No media found'
            };
        } catch (error) {
            console.error('Error fetching media:', error);
            return {
                ...mediaReference,
                fetched: false,
                error: error.message
            };
        }
    }

    /**
     * Fetch media for all references in a slide
     * @param {Array} mediaReferences - Array of media references
     * @returns {Promise<Array>} Updated media references with URLs
     */
    async fetchMediaForSlide(mediaReferences) {
        if (!mediaReferences || mediaReferences.length === 0) {
            return [];
        }

        const promises = mediaReferences.map(ref => 
            this.fetchMediaForReference(ref)
        );

        return await Promise.all(promises);
    }
}

module.exports = new MediaSearchService();

