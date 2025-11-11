import React, { useState } from 'react';
import { FaImage, FaVideo, FaProjectDiagram, FaExternalLinkAlt, FaSearch, FaQuoteRight } from 'react-icons/fa';
import { formatCitation, generateSearchUrl } from '../utils/citationFormatter';

/**
 * MediaReference Component
 * Displays media references (images, videos, diagrams) with proper citations
 */
const MediaReference = ({ media, onUrlUpdate }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [customUrl, setCustomUrl] = useState(media.url || '');
  const [isFetching, setIsFetching] = useState(false);
  const formattedCitation = formatCitation(media);

  const getIcon = () => {
    switch (media.type) {
      case 'image':
        return <FaImage className="text-blue-500" />;
      case 'video':
        return <FaVideo className="text-red-500" />;
      case 'diagram':
        return <FaProjectDiagram className="text-green-500" />;
      default:
        return <FaImage className="text-gray-500" />;
    }
  };

  const searchUrl = generateSearchUrl(media.searchTerm, media.suggestedSource);

  const handleUrlSave = () => {
    if (onUrlUpdate) {
      onUrlUpdate(customUrl);
    }
  };

  const handleAutoFetch = async () => {
    setIsFetching(true);
    try {
      // Simple Unsplash search (no API key needed for demo)
      const query = encodeURIComponent(media.searchTerm);
      const unsplashSearchUrl = `https://source.unsplash.com/800x600/?${query}`;
      
      // Set the fetched URL
      setCustomUrl(unsplashSearchUrl);
      if (onUrlUpdate) {
        onUrlUpdate(unsplashSearchUrl);
      }
    } catch (error) {
      console.error('Auto-fetch failed:', error);
    } finally {
      setIsFetching(false);
    }
  };

  return (
    <div className="bg-gray-50 border-2 border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-all">
      {/* Header */}
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center space-x-2">
          {getIcon()}
          <span className="font-semibold text-gray-800 capitalize">{media.type}</span>
        </div>
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="text-blue-600 hover:text-blue-800 text-sm"
        >
          {isExpanded ? '▼' : '▶'}
        </button>
      </div>

      {/* Description */}
      <p className="text-gray-700 text-sm mb-2">{media.description}</p>

      {/* Auto-fetched indicator */}
      {media.fetched && (
        <div className="mb-2">
          <span className="inline-flex items-center px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
            ✓ Auto-fetched from {media.actualSource || media.suggestedSource}
          </span>
        </div>
      )}

      {/* Search Term Badge */}
      <div className="flex flex-wrap gap-2 mb-2">
        <span className="inline-flex items-center px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
          <FaSearch className="mr-1" />
          {media.searchTerm}
        </span>
        {!media.fetched && (
          <span className="inline-flex items-center px-2 py-1 bg-purple-100 text-purple-800 text-xs rounded-full">
            {media.suggestedSource}
          </span>
        )}
      </div>

      {/* Media Preview (if auto-fetched) */}
      {media.url && media.type === 'image' && (
        <div className="mb-2 rounded overflow-hidden border border-gray-300">
          <img
            src={media.thumbnail || media.url}
            alt={media.description}
            className="w-full h-auto object-cover cursor-pointer hover:opacity-90 transition-opacity"
            onClick={() => window.open(media.url, '_blank')}
            onError={(e) => {
              e.target.style.display = 'none';
            }}
          />
        </div>
      )}

      {/* Quick Actions */}
      <div className="flex gap-2 mb-2">
        {!media.fetched && !media.url && (
          <>
            <button
              onClick={handleAutoFetch}
              disabled={isFetching}
              className="flex items-center gap-1 px-3 py-1 bg-green-500 text-white text-xs rounded hover:bg-green-600 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {isFetching ? '⏳' : '✨'} Auto-Fetch
            </button>
            <a
              href={searchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 px-3 py-1 bg-blue-500 text-white text-xs rounded hover:bg-blue-600 transition-colors"
            >
              <FaSearch />
              Find {media.type}
            </a>
          </>
        )}
        {media.url && (
          <a
            href={media.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 px-3 py-1 bg-green-500 text-white text-xs rounded hover:bg-green-600 transition-colors"
          >
            <FaExternalLinkAlt />
            View Full Size
          </a>
        )}
        {media.downloadUrl && (
          <a
            href={media.downloadUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 px-3 py-1 bg-purple-500 text-white text-xs rounded hover:bg-purple-600 transition-colors"
            download
          >
            ⬇ Download
          </a>
        )}
      </div>

      {/* Expanded Details */}
      {isExpanded && (
        <div className="mt-4 pt-4 border-t border-gray-300 space-y-3">
          {/* Citation */}
          <div className="bg-yellow-50 border-l-4 border-yellow-400 p-3 rounded">
            <div className="flex items-start">
              <FaQuoteRight className="text-yellow-600 mr-2 mt-1 flex-shrink-0" />
              <div>
                <p className="text-xs font-semibold text-gray-700 mb-1">Citation:</p>
                <p className="text-xs text-gray-600 italic">{formattedCitation}</p>
              </div>
            </div>
          </div>

          {/* URL Input */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Direct URL (optional):
            </label>
            <div className="flex gap-2">
              <input
                type="url"
                value={customUrl}
                onChange={(e) => setCustomUrl(e.target.value)}
                placeholder="https://example.com/image.jpg"
                className="flex-1 px-2 py-1 text-xs border border-gray-300 rounded focus:outline-none focus:border-blue-500"
              />
              <button
                onClick={handleUrlSave}
                className="px-3 py-1 bg-blue-500 text-white text-xs rounded hover:bg-blue-600"
              >
                Save
              </button>
            </div>
          </div>

          {/* Preview */}
          {media.url && media.type === 'image' && (
            <div className="mt-2">
              <img
                src={media.url}
                alt={media.description}
                className="max-w-full h-auto rounded border border-gray-300"
                onError={(e) => {
                  e.target.style.display = 'none';
                }}
              />
            </div>
          )}

          {media.url && media.type === 'video' && (
            <div className="mt-2">
              <div className="aspect-video bg-gray-900 rounded overflow-hidden">
                {media.url.includes('youtube.com') || media.url.includes('youtu.be') ? (
                  <iframe
                    src={media.url.replace('watch?v=', 'embed/')}
                    title={media.description}
                    className="w-full h-full"
                    allowFullScreen
                  />
                ) : (
                  <video src={media.url} controls className="w-full h-full">
                    Your browser does not support the video tag.
                  </video>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

/**
 * MediaReferencesPanel Component
 * Container for multiple media references
 */
export const MediaReferencesPanel = ({ mediaReferences = [], onMediaUpdate }) => {
  if (!mediaReferences || mediaReferences.length === 0) {
    return null;
  }

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-bold text-gray-700 flex items-center">
        <FaImage className="mr-2" />
        Media Resources ({mediaReferences.length})
      </h3>
      <div className="space-y-3">
        {mediaReferences.map((media, index) => (
          <MediaReference
            key={index}
            media={media}
            onUrlUpdate={(url) => {
              if (onMediaUpdate) {
                const updated = [...mediaReferences];
                updated[index] = { ...media, url };
                onMediaUpdate(updated);
              }
            }}
          />
        ))}
      </div>
      <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded text-xs text-gray-700">
        <p className="font-semibold mb-1">💡 How to use media references:</p>
        <ul className="list-disc list-inside space-y-1 text-gray-600">
          <li>Click "Find {mediaReferences[0]?.type}" to search for relevant media</li>
          <li>Copy the URL of the image/video you find</li>
          <li>Paste it in the "Direct URL" field and click Save</li>
          <li>The media will appear in your slide with proper citation</li>
        </ul>
      </div>
    </div>
  );
};

export default MediaReference;

