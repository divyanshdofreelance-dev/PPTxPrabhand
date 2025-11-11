import React, { useState, useRef, useEffect } from 'react';
import MathText from './MathText';
import { FaGripVertical, FaTimes } from 'react-icons/fa';
import { getThemeColors } from '../utils/themeUtils';

/**
 * Academic Content Slide Component
 * Professional content slide for academic presentations
 */
const AcademicContentSlide = ({ title, content, slideNumber, logo, image, imageWidth = 50, theme, onEdit }) => {
  const contentLines = content ? content.split('\n').filter(line => line.trim()) : [];
  const [editingIndex, setEditingIndex] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [localImageWidth, setLocalImageWidth] = useState(imageWidth);
  const [isHoveringImage, setIsHoveringImage] = useState(false);
  const containerRef = useRef(null);
  const hasImage = Boolean(image);
  
  // Get theme colors
  const themeColors = getThemeColors(theme);

  // Handle resize drag
  const handleMouseDown = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!isDragging || !containerRef.current) return;

      const container = containerRef.current;
      const rect = container.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const percentage = ((rect.width - x) / rect.width) * 100;
      
      // Clamp between 20% and 80%
      const clampedPercentage = Math.min(Math.max(percentage, 20), 80);
      setLocalImageWidth(clampedPercentage);
    };

    const handleMouseUp = () => {
      if (isDragging) {
        setIsDragging(false);
        // Save the new width
        if (onEdit) {
          onEdit('imageWidth', localImageWidth);
        }
      }
    };

    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, localImageWidth, onEdit]);

  // Update local width when prop changes
  useEffect(() => {
    setLocalImageWidth(imageWidth);
  }, [imageWidth]);

  // Handle image removal
  const handleRemoveImage = () => {
    if (onEdit) {
      onEdit('image', null);
      onEdit('imageWidth', undefined);
    }
  };
  
  return (
    <div className="flex flex-col p-24 relative select-none" style={{ 
      width: '1920px', 
      height: '1080px', 
      backgroundColor: themeColors.background,
      userSelect: 'none',
      WebkitUserSelect: 'none',
      MozUserSelect: 'none',
      msUserSelect: 'none'
    }}>
      {/* Logo at top right (if provided) */}
      {logo && (
        <div className="absolute top-16 right-16 z-10">
          <img src={logo} alt="Institution Logo" className="h-32 w-auto object-contain opacity-90" />
        </div>
      )}
      
      {/* Header - Fixed height */}
      <div className="flex-shrink-0 mb-12">
        <h2 
          className={`text-7xl font-bold pb-12 break-words overflow-wrap-anywhere ${onEdit ? 'cursor-text select-text' : 'select-none'}`}
          style={{ 
            color: themeColors.primary, 
            borderBottom: `8px solid ${themeColors.primary}`,
            marginBottom: '64px',
            userSelect: onEdit ? 'text' : 'none',
            WebkitUserSelect: onEdit ? 'text' : 'none',
            MozUserSelect: onEdit ? 'text' : 'none',
            msUserSelect: onEdit ? 'text' : 'none'
          }}
          contentEditable={!!onEdit}
          suppressContentEditableWarning
          onBlur={(e) => onEdit && onEdit('title', e.target.textContent)}
        >
          <MathText>{title}</MathText>
        </h2>
      </div>
      
      {/* Content Area - Fixed max height to prevent footer cutoff */}
      <div 
        ref={containerRef}
        className={`flex ${hasImage ? 'flex-row gap-0' : 'flex-col justify-center'} ${isDragging ? 'select-none' : ''}`}
        style={{ 
          maxHeight: '650px', // Reduced from 700px - ensures content fits in PDF/PPTX exports
          height: '650px',
          overflow: 'hidden'
        }}
      >
          {/* Text Content */}
          <div 
            className={`flex flex-col justify-center ${hasImage ? '' : 'w-full'}`}
            style={{ 
              width: hasImage ? `${100 - localImageWidth}%` : '100%',
              maxHeight: '650px',
              overflow: 'hidden'
            }}
          >
            <ul className="space-y-8 pr-8" style={{ 
              color: themeColors.text,
              maxHeight: '650px',
              overflow: 'hidden'
            }}>
              {contentLines.map((line, index) => (
                <li 
                  key={index} 
                  className={`flex items-start ${
                    hasImage 
                      ? localImageWidth > 60 ? 'text-xl' : localImageWidth > 40 ? 'text-2xl' : 'text-3xl'
                      : 'text-3xl'
                  }`}
                  style={{
                    wordWrap: 'break-word',
                    overflowWrap: 'break-word',
                    hyphens: 'auto',
                    lineHeight: '2.0', // Increased from 1.8 for professional PPTX quality
                    letterSpacing: '0.02em',
                    wordSpacing: '0.1em'
                  }}
                >
                  <span className="mr-6 text-3xl font-bold flex-shrink-0 mt-1" style={{ color: themeColors.accent }}>•</span>
                  {editingIndex === index ? (
                    <span 
                      className="flex-1 cursor-text break-words overflow-wrap-anywhere max-w-full"
                      style={{
                        wordWrap: 'break-word',
                        overflowWrap: 'break-word'
                      }}
                      contentEditable
                      suppressContentEditableWarning
                      onFocus={(e) => {
                        // Set plain text when editing starts
                        e.target.textContent = line;
                      }}
                      onBlur={(e) => {
                        setEditingIndex(null);
                        if (onEdit) {
                          const updatedLines = [...contentLines];
                          updatedLines[index] = e.target.textContent;
                          onEdit('content', updatedLines.join('\n'));
                        }
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          e.target.blur();
                        }
                      }}
                    >
                      {line}
                    </span>
                  ) : (
                    <span 
                      className="flex-1 break-words overflow-wrap-anywhere max-w-full select-none"
                      style={{ 
                        wordWrap: 'break-word',
                        overflowWrap: 'break-word',
                        display: 'block',
                        userSelect: 'none',
                        WebkitUserSelect: 'none',
                        MozUserSelect: 'none',
                        msUserSelect: 'none'
                      }}
                      onClick={() => onEdit && setEditingIndex(index)}
                    >
                      <MathText>{line}</MathText>
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
          
          {/* Resize Handle */}
          {hasImage && (
            <div
              className={`flex items-center justify-center w-8 cursor-col-resize group ${
                isDragging ? 'bg-blue-100' : 'hover:bg-gray-100'
              } transition-colors`}
              onMouseDown={handleMouseDown}
            >
              <div className={`flex flex-col items-center ${isDragging ? 'text-blue-600' : 'text-gray-400 group-hover:text-gray-600'}`}>
                <FaGripVertical className="text-sm" />
                <FaGripVertical className="text-sm -mt-2" />
              </div>
            </div>
          )}
          
          {/* Image Section (if image exists) */}
          {hasImage && (
            <div 
              className="flex items-center justify-center pl-4 relative"
              style={{ 
                width: `${localImageWidth}%`,
                maxHeight: '650px'
              }}
              onMouseEnter={() => setIsHoveringImage(true)}
              onMouseLeave={() => setIsHoveringImage(false)}
            >
              {/* Remove Image Button */}
              {isHoveringImage && (
                <button
                  onClick={handleRemoveImage}
                  className="absolute top-2 right-2 z-20 bg-red-500 hover:bg-red-600 text-white rounded-full p-2 shadow-lg transition-all transform hover:scale-110"
                  title="Remove image"
                >
                  <FaTimes className="text-sm" />
                </button>
              )}
              
              <img 
                src={image} 
                alt={title}
                className="max-w-full max-h-full object-contain rounded-lg shadow-lg"
              />
            </div>
          )}
        </div>
        
        {/* Footer - Fixed at bottom */}
        <div className="flex-shrink-0 mt-auto pt-6 text-2xl" style={{ 
          borderTop: `2px solid ${themeColors.textLight}40`, 
          color: themeColors.textLight,
          minHeight: '60px'
        }}>
          <div className="flex justify-between items-center">
            <span className="break-words overflow-wrap-anywhere max-w-[70%]">{title}</span>
            {slideNumber && <span className="flex-shrink-0">Page {slideNumber}</span>}
          </div>
        </div>
    </div>
  );
};

export default AcademicContentSlide;

