import React from 'react';
import MathText from './MathText';
import { getThemeColors } from '../utils/themeUtils';

/**
 * Academic Title Slide Component
 * Professional title page with logo support for academic presentations
 * Layout: Title on top, Logo in center, College name below logo
 */
const AcademicTitleSlide = ({ title, subtitle, author, logo, collegeName, theme, onEdit }) => {
  // Priority: Use collegeName if provided, otherwise author, otherwise empty
  const displayCollegeName = collegeName || author || '';
  
  // Get theme colors
  const themeColors = getThemeColors(theme);
  
  return (
    <div className="flex flex-col items-center justify-between p-24 relative overflow-hidden select-none" style={{ 
      width: '1920px', 
      height: '1080px', 
      backgroundColor: themeColors.background,
      userSelect: 'none',
      WebkitUserSelect: 'none',
      MozUserSelect: 'none',
      msUserSelect: 'none'
    }}>
      {/* Title at Top */}
      <div className="flex flex-col items-center text-center max-w-7xl pt-16 px-8">
        <h1 
          className={`text-8xl font-bold mb-6 break-words overflow-wrap-anywhere max-w-full ${onEdit ? 'cursor-text select-text' : 'select-none'}`}
          style={{ 
            color: '#000000',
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
        </h1>
        
        {/* Subtitle below title */}
        {subtitle && (
          <h2 
            className={`text-4xl font-light break-words overflow-wrap-anywhere max-w-full ${onEdit ? 'cursor-text select-text' : 'select-none'}`}
            style={{ 
              color: themeColors.textLight,
              userSelect: onEdit ? 'text' : 'none',
              WebkitUserSelect: onEdit ? 'text' : 'none',
              MozUserSelect: onEdit ? 'text' : 'none',
              msUserSelect: onEdit ? 'text' : 'none'
            }}
            contentEditable={!!onEdit}
            suppressContentEditableWarning
            onBlur={(e) => onEdit && onEdit('subtitle', e.target.textContent)}
          >
            <MathText>{subtitle}</MathText>
          </h2>
        )}
      </div>
      
      {/* Logo in Center */}
      <div className="flex flex-col items-center justify-center flex-1">
        {logo ? (
          <>
            <img 
              src={logo} 
              alt="Institution Logo" 
              className="h-64 w-auto object-contain mb-12" 
            />
            {/* College/Institution Name below logo */}
            {displayCollegeName && (
              <h3 
                className={`text-5xl font-semibold text-center break-words overflow-wrap-anywhere max-w-full px-8 ${onEdit ? 'cursor-text select-text' : 'select-none'}`}
                style={{ 
                  color: themeColors.secondary,
                  userSelect: onEdit ? 'text' : 'none',
                  WebkitUserSelect: onEdit ? 'text' : 'none',
                  MozUserSelect: onEdit ? 'text' : 'none',
                  msUserSelect: onEdit ? 'text' : 'none'
                }}
                contentEditable={!!onEdit}
                suppressContentEditableWarning
                dangerouslySetInnerHTML={{ __html: displayCollegeName }}
                onBlur={(e) => onEdit && onEdit('collegeName', e.target.innerText)}
              />
            )}
          </>
        ) : (
          <>
            {/* If no logo, show college name with larger text */}
            <div className="w-48 h-48 rounded-full flex items-center justify-center mb-12" style={{ backgroundColor: `${themeColors.primary}20` }}>
              <span className="text-8xl font-bold" style={{ color: themeColors.primary }}>
                {displayCollegeName ? displayCollegeName.charAt(0).toUpperCase() : 'A'}
              </span>
            </div>
            {displayCollegeName && (
              <h3 
                className={`text-6xl font-bold text-center break-words overflow-wrap-anywhere max-w-full px-8 ${onEdit ? 'cursor-text select-text' : 'select-none'}`}
                style={{ 
                  color: themeColors.secondary,
                  userSelect: onEdit ? 'text' : 'none',
                  WebkitUserSelect: onEdit ? 'text' : 'none',
                  MozUserSelect: onEdit ? 'text' : 'none',
                  msUserSelect: onEdit ? 'text' : 'none'
                }}
                contentEditable={!!onEdit}
                suppressContentEditableWarning
                dangerouslySetInnerHTML={{ __html: displayCollegeName }}
                onBlur={(e) => onEdit && onEdit('collegeName', e.target.innerText)}
              />
            )}
          </>
        )}
      </div>
      
      {/* Footer with date */}
      <div className="text-2xl text-center pb-8" style={{ color: themeColors.textLight }}>
        {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
      </div>
    </div>
  );
};

export default AcademicTitleSlide;

