import React from 'react';
import MathText from './MathText';
import { getThemeColors } from '../utils/themeUtils';

/**
 * Table of Contents Slide Component
 * Professional TOC for academic presentations
 * Supports multi-page TOC with proper numbering
 */
const TableOfContentsSlide = ({ items, logo, theme, onEdit, tocStartNumber = 1, slideNumber = 2 }) => {
  const themeColors = getThemeColors(theme);
  
  // Debug logging
  console.log('📋 TOC Slide - tocStartNumber:', tocStartNumber, 'items:', items?.length);
  
  const handleItemEdit = (index, newValue) => {
    if (onEdit) {
      const updatedItems = [...items];
      updatedItems[index] = newValue;
      onEdit('content', updatedItems.join('\n'));
    }
  };

  return (
    <div className="flex flex-col p-24 relative overflow-hidden select-none" style={{ 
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
        <div className="absolute top-16 right-16">
          <img src={logo} alt="Institution Logo" className="h-32 w-auto object-contain opacity-90" />
        </div>
      )}
      
      {/* Header */}
      <div className="mb-16">
        <h2 className="text-7xl font-bold pb-8 break-words overflow-wrap-anywhere" style={{ color: themeColors.primary, borderBottom: `8px solid ${themeColors.primary}` }}>
          Table of Contents
        </h2>
      </div>
      
      {/* Contents List */}
      <div className="flex-1 flex flex-col justify-center overflow-hidden px-8">
        <ol className="space-y-8" style={{ color: themeColors.text }}>
          {items && items.map((item, index) => {
            const itemNumber = tocStartNumber + index; // Use starting number for proper continuation
            return (
              <li 
                key={index} 
                className="flex items-start text-4xl transition-colors"
                onMouseEnter={(e) => e.currentTarget.style.color = themeColors.accent}
                onMouseLeave={(e) => e.currentTarget.style.color = themeColors.text}
              >
                <span className="font-bold mr-8 min-w-[4rem]" style={{ color: themeColors.accent }}>
                  {itemNumber}.
                </span>
                <span 
                  className={`flex-1 break-words overflow-wrap-anywhere max-w-full ${onEdit ? 'cursor-text select-text' : 'select-none'}`}
                  contentEditable={!!onEdit}
                  suppressContentEditableWarning
                  onBlur={(e) => handleItemEdit(index, e.target.textContent)}
                  style={{
                    userSelect: onEdit ? 'text' : 'none',
                    WebkitUserSelect: onEdit ? 'text' : 'none',
                    MozUserSelect: onEdit ? 'text' : 'none',
                    msUserSelect: onEdit ? 'text' : 'none'
                  }}
                >
                  <MathText>{item}</MathText>
                </span>
              </li>
            );
          })}
        </ol>
      </div>
      
      {/* Footer */}
      <div className="mt-16 pt-8 text-2xl" style={{ borderTop: `2px solid ${themeColors.textLight}40`, color: themeColors.textLight }}>
        <div className="flex justify-between items-center">
          <span>Table of Contents</span>
          <span>Page {slideNumber}</span>
        </div>
      </div>
    </div>
  );
};

export default TableOfContentsSlide;

