import React from 'react';
import 'katex/dist/katex.min.css';
import katex from 'katex';

/**
 * MathText component - Renders text with inline and block math expressions + markdown formatting
 * 
 * Syntax:
 * - Inline math: $x^2 + y^2 = z^2$
 * - Display math: $$\frac{-b \pm \sqrt{b^2-4ac}}{2a}$$
 * - Bold: **text** or __text__
 * - Italic: *text* or _text_
 */
const MathText = ({ children, className = '', contentEditable = false, onBlur, ...props }) => {
  const parseText = (text) => {
    if (!text || typeof text !== 'string') return [{ type: 'text', content: text }];

    // First, handle display math ($$...$$)
    const displayMathRegex = /\$\$(.*?)\$\$/g;
    let lastIndex = 0;
    let match;

    // Split by display math first
    const segments = [];
    while ((match = displayMathRegex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        segments.push({ type: 'text', content: text.slice(lastIndex, match.index) });
      }
      segments.push({ type: 'display', content: match[1] });
      lastIndex = match.index + match[0].length;
    }
    if (lastIndex < text.length) {
      segments.push({ type: 'text', content: text.slice(lastIndex) });
    }

    // Now process each segment for inline math and markdown
    const finalParts = [];
    segments.forEach(segment => {
      if (segment.type === 'display') {
        finalParts.push(segment);
      } else {
        // Process inline math and markdown in this text segment
        processInlineFormats(segment.content, finalParts);
      }
    });

    return finalParts;
  };

  const processInlineFormats = (text, parts) => {
    // Regex to match inline math, bold, and italic (in order of precedence)
    // $$...$$, $...$, **...**, __...__, *...*, _..._
    const formatRegex = /(\$\$[^$]+\$\$|\$[^$]+\$|\*\*[^*]+\*\*|__[^_]+__|(?<!\*)\*(?!\*)([^*]+)\*(?!\*)|(?<!_)_(?!_)([^_]+)_(?!_))/g;
    
    let lastIdx = 0;
    let match;
    
    while ((match = formatRegex.exec(text)) !== null) {
      // Add any text before this match
      if (match.index > lastIdx) {
        parts.push({ type: 'text', content: text.slice(lastIdx, match.index) });
      }
      
      const matched = match[0];
      
      // Determine type and content
      if (matched.startsWith('$$') && matched.endsWith('$$')) {
        // Display math (shouldn't happen here, but just in case)
        parts.push({ type: 'display', content: matched.slice(2, -2) });
      } else if (matched.startsWith('$') && matched.endsWith('$')) {
        // Inline math
        parts.push({ type: 'inline', content: matched.slice(1, -1) });
      } else if (matched.startsWith('**') && matched.endsWith('**')) {
        // Bold
        parts.push({ type: 'bold', content: matched.slice(2, -2) });
      } else if (matched.startsWith('__') && matched.endsWith('__')) {
        // Bold (alternative)
        parts.push({ type: 'bold', content: matched.slice(2, -2) });
      } else if (matched.startsWith('*') && matched.endsWith('*') && !matched.startsWith('**')) {
        // Italic
        parts.push({ type: 'italic', content: matched.slice(1, -1) });
      } else if (matched.startsWith('_') && matched.endsWith('_') && !matched.startsWith('__')) {
        // Italic (alternative)
        parts.push({ type: 'italic', content: matched.slice(1, -1) });
      }
      
      lastIdx = match.index + matched.length;
    }
    
    // Add any remaining text
    if (lastIdx < text.length) {
      parts.push({ type: 'text', content: text.slice(lastIdx) });
    }
  };

  const renderMath = (latex, displayMode = false) => {
    try {
      const html = katex.renderToString(latex, {
        displayMode,
        throwOnError: false,
        output: 'html',
        strict: false,
      });
      return html;
    } catch (error) {
      console.error('KaTeX rendering error:', error);
      return displayMode ? `$$${latex}$$` : `$${latex}$`;
    }
  };

  const parts = parseText(children);

  if (contentEditable) {
    // For contentEditable, we need to render plain text but the parent will handle editing
    return (
      <span className={className} contentEditable suppressContentEditableWarning onBlur={onBlur} {...props}>
        {children}
      </span>
    );
  }

  return (
    <span className={className} {...props}>
      {parts.map((part, idx) => {
        if (part.type === 'display') {
          return (
            <span
              key={idx}
              className="block my-4"
              dangerouslySetInnerHTML={{ __html: renderMath(part.content, true) }}
            />
          );
        } else if (part.type === 'inline') {
          return (
            <span
              key={idx}
              className="inline-block mx-1"
              dangerouslySetInnerHTML={{ __html: renderMath(part.content, false) }}
            />
          );
        } else if (part.type === 'bold') {
          return <strong key={idx}>{part.content}</strong>;
        } else if (part.type === 'italic') {
          return <em key={idx}>{part.content}</em>;
        } else {
          return <span key={idx}>{part.content}</span>;
        }
      })}
    </span>
  );
};

export default MathText;

