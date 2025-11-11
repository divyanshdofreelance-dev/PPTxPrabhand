import React, { useState, useEffect } from 'react';
import { FaTimes, FaSave, FaPalette, FaCheck } from 'react-icons/fa';

// Preset color themes with professional color schemes
const PRESET_THEMES = [
  {
    name: 'Academic Blue',
    colors: {
      primary: '#2563eb',
      secondary: '#1e40af',
      accent: '#60a5fa',
      background: '#f8fafc',
      text: '#1e293b',
      textLight: '#64748b'
    }
  },
  {
    name: 'Modern Purple',
    colors: {
      primary: '#9333ea',
      secondary: '#7c3aed',
      accent: '#c084fc',
      background: '#faf5ff',
      text: '#581c87',
      textLight: '#a855f7'
    }
  },
  {
    name: 'Professional Gray',
    colors: {
      primary: '#475569',
      secondary: '#334155',
      accent: '#94a3b8',
      background: '#f1f5f9',
      text: '#0f172a',
      textLight: '#64748b'
    }
  },
  {
    name: 'Vibrant Orange',
    colors: {
      primary: '#ea580c',
      secondary: '#c2410c',
      accent: '#fb923c',
      background: '#fff7ed',
      text: '#7c2d12',
      textLight: '#9a3412'
    }
  },
  {
    name: 'Nature Green',
    colors: {
      primary: '#16a34a',
      secondary: '#15803d',
      accent: '#4ade80',
      background: '#f0fdf4',
      text: '#14532d',
      textLight: '#166534'
    }
  },
  {
    name: 'Ocean Teal',
    colors: {
      primary: '#0d9488',
      secondary: '#0f766e',
      accent: '#5eead4',
      background: '#f0fdfa',
      text: '#134e4a',
      textLight: '#14b8a6'
    }
  },
  {
    name: 'Sunset Red',
    colors: {
      primary: '#dc2626',
      secondary: '#b91c1c',
      accent: '#f87171',
      background: '#fef2f2',
      text: '#7f1d1d',
      textLight: '#991b1b'
    }
  },
  {
    name: 'Royal Indigo',
    colors: {
      primary: '#4f46e5',
      secondary: '#4338ca',
      accent: '#818cf8',
      background: '#eef2ff',
      text: '#312e81',
      textLight: '#6366f1'
    }
  },
  {
    name: 'Midnight Dark',
    colors: {
      primary: '#1e293b',
      secondary: '#0f172a',
      accent: '#475569',
      background: '#f8fafc',
      text: '#020617',
      textLight: '#334155'
    }
  },
  {
    name: 'Sunset Pink',
    colors: {
      primary: '#ec4899',
      secondary: '#db2777',
      accent: '#f9a8d4',
      background: '#fdf2f8',
      text: '#831843',
      textLight: '#be185d'
    }
  }
];

const ColorThemeBuilder = ({ onApplyTheme, onClose, currentTheme = null }) => {
  const [selectedPreset, setSelectedPreset] = useState(null);
  const [customColors, setCustomColors] = useState({
    primary: '#2563eb',
    secondary: '#1e40af',
    accent: '#60a5fa',
    background: '#f8fafc',
    text: '#1e293b',
    textLight: '#64748b'
  });
  const [isCustomMode, setIsCustomMode] = useState(false);
  const [savedThemes, setSavedThemes] = useState([]);

  // Load saved themes from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('customThemes');
    if (saved) {
      try {
        setSavedThemes(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to load saved themes', e);
      }
    }

    // Initialize with current theme if provided
    if (currentTheme) {
      setCustomColors(currentTheme.colors);
      setIsCustomMode(true);
    }
  }, [currentTheme]);

  const handlePresetSelect = (preset) => {
    setSelectedPreset(preset.name);
    setCustomColors(preset.colors);
    setIsCustomMode(false);
  };

  const handleColorChange = (colorKey, value) => {
    setCustomColors(prev => ({
      ...prev,
      [colorKey]: value
    }));
    setIsCustomMode(true);
    setSelectedPreset(null);
  };

  const handleApplyTheme = () => {
    const theme = {
      name: selectedPreset || 'Custom Theme',
      colors: customColors,
      isCustom: isCustomMode
    };
    onApplyTheme(theme);
  };

  const handleSaveCustomTheme = () => {
    const themeName = prompt('Enter a name for this theme:');
    if (!themeName) return;

    const newTheme = {
      name: themeName,
      colors: customColors,
      timestamp: Date.now()
    };

    const updatedThemes = [...savedThemes, newTheme];
    setSavedThemes(updatedThemes);
    localStorage.setItem('customThemes', JSON.stringify(updatedThemes));
  };

  const handleDeleteSavedTheme = (index) => {
    const updatedThemes = savedThemes.filter((_, i) => i !== index);
    setSavedThemes(updatedThemes);
    localStorage.setItem('customThemes', JSON.stringify(updatedThemes));
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-6xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <FaPalette className="text-2xl" />
            <div>
              <h2 className="text-2xl font-bold">Color Theme Builder</h2>
              <p className="text-sm text-purple-100">Choose a preset or create your custom theme</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white hover:bg-opacity-20 rounded-lg transition-colors"
          >
            <FaTimes className="text-xl" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left Column - Theme Selection */}
            <div className="space-y-6">
              {/* Preset Themes */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
                  <FaPalette className="text-purple-600" />
                  Preset Themes
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  {PRESET_THEMES.map((preset) => (
                    <button
                      key={preset.name}
                      onClick={() => handlePresetSelect(preset)}
                      className={`p-3 rounded-lg border-2 transition-all ${
                        selectedPreset === preset.name
                          ? 'border-purple-600 bg-purple-50'
                          : 'border-gray-200 hover:border-purple-300'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-sm text-gray-800">{preset.name}</span>
                        {selectedPreset === preset.name && (
                          <FaCheck className="text-purple-600" />
                        )}
                      </div>
                      <div className="flex gap-1 h-6">
                        {Object.values(preset.colors).slice(0, 3).map((color, idx) => (
                          <div
                            key={idx}
                            className="flex-1 rounded"
                            style={{ backgroundColor: color }}
                          />
                        ))}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Saved Custom Themes */}
              {savedThemes.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-3">Saved Custom Themes</h3>
                  <div className="space-y-2">
                    {savedThemes.map((theme, index) => (
                      <div
                        key={index}
                        className="p-3 rounded-lg border border-gray-200 hover:border-purple-300 transition-all flex items-center justify-between"
                      >
                        <button
                          onClick={() => {
                            setCustomColors(theme.colors);
                            setSelectedPreset(null);
                            setIsCustomMode(true);
                          }}
                          className="flex-1 flex items-center gap-3"
                        >
                          <div className="flex gap-1 w-20 h-6">
                            {Object.values(theme.colors).slice(0, 3).map((color, idx) => (
                              <div
                                key={idx}
                                className="flex-1 rounded"
                                style={{ backgroundColor: color }}
                              />
                            ))}
                          </div>
                          <span className="font-medium text-sm text-gray-800">{theme.name}</span>
                        </button>
                        <button
                          onClick={() => handleDeleteSavedTheme(index)}
                          className="p-2 text-red-500 hover:bg-red-50 rounded transition-colors"
                        >
                          <FaTimes />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Custom Color Editor */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-3">
                  Custom Colors {isCustomMode && <span className="text-sm text-purple-600">(Modified)</span>}
                </h3>
                <div className="space-y-3">
                  {[
                    { key: 'primary', label: 'Primary Color', desc: 'Main brand color' },
                    { key: 'secondary', label: 'Secondary Color', desc: 'Supporting color' },
                    { key: 'accent', label: 'Accent Color', desc: 'Highlights & CTAs' },
                    { key: 'background', label: 'Background', desc: 'Slide background' },
                    { key: 'text', label: 'Text Color', desc: 'Main text' },
                    { key: 'textLight', label: 'Light Text', desc: 'Secondary text' }
                  ].map(({ key, label, desc }) => (
                    <div key={key} className="flex items-center gap-3">
                      <input
                        type="color"
                        value={customColors[key]}
                        onChange={(e) => handleColorChange(key, e.target.value)}
                        className="w-16 h-10 rounded border border-gray-300 cursor-pointer"
                      />
                      <div className="flex-1">
                        <div className="font-medium text-sm text-gray-800">{label}</div>
                        <div className="text-xs text-gray-500">{desc}</div>
                      </div>
                      <code className="text-xs font-mono bg-gray-100 px-2 py-1 rounded">
                        {customColors[key]}
                      </code>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column - Live Preview */}
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-3">Live Preview</h3>
              <div 
                className="rounded-lg p-6 shadow-lg border"
                style={{ backgroundColor: customColors.background }}
              >
                {/* Title Preview */}
                <div className="mb-6">
                  <h1 
                    className="text-3xl font-bold mb-2"
                    style={{ color: customColors.primary }}
                  >
                    Presentation Title
                  </h1>
                  <p style={{ color: customColors.textLight }}>
                    Academic Research Conference 2024
                  </p>
                </div>

                {/* Content Section */}
                <div className="mb-6">
                  <h2 
                    className="text-xl font-semibold mb-3"
                    style={{ color: customColors.secondary }}
                  >
                    Section Heading
                  </h2>
                  <p 
                    className="mb-3 leading-relaxed"
                    style={{ color: customColors.text }}
                  >
                    This is how your main content text will appear in the presentation. 
                    It uses the primary text color for maximum readability.
                  </p>
                  <p style={{ color: customColors.textLight }}>
                    Secondary text uses a lighter shade for less important information.
                  </p>
                </div>

                {/* Button Preview */}
                <div className="flex gap-3">
                  <button
                    className="px-4 py-2 rounded-lg font-medium text-white"
                    style={{ backgroundColor: customColors.primary }}
                  >
                    Primary Button
                  </button>
                  <button
                    className="px-4 py-2 rounded-lg font-medium text-white"
                    style={{ backgroundColor: customColors.accent }}
                  >
                    Accent Button
                  </button>
                </div>

                {/* Accent Elements */}
                <div className="mt-6 p-4 rounded-lg" style={{ backgroundColor: customColors.accent, opacity: 0.1 }}>
                  <p style={{ color: customColors.secondary, opacity: 1 }}>
                    This shows how accent colors highlight important sections
                  </p>
                </div>
              </div>

              {/* Color Palette Display */}
              <div className="mt-4">
                <h4 className="text-sm font-semibold text-gray-700 mb-2">Color Palette</h4>
                <div className="grid grid-cols-3 gap-2">
                  {Object.entries(customColors).map(([key, value]) => (
                    <div key={key} className="text-center">
                      <div 
                        className="h-16 rounded-lg border border-gray-200 mb-1"
                        style={{ backgroundColor: value }}
                      />
                      <div className="text-xs font-medium text-gray-600 capitalize">
                        {key.replace(/([A-Z])/g, ' $1').trim()}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="border-t border-gray-200 px-6 py-4 bg-gray-50 flex items-center justify-between">
          <button
            onClick={handleSaveCustomTheme}
            className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors flex items-center gap-2"
          >
            <FaSave />
            Save as Custom Theme
          </button>
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleApplyTheme}
              className="px-6 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:from-purple-700 hover:to-blue-700 transition-colors font-medium"
            >
              Apply Theme
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ColorThemeBuilder;