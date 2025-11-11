import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useParams, useLocation } from 'react-router-dom';
import { FaPlus, FaShareAlt, FaPlay, FaEllipsisH, FaPalette, FaImage, FaTrash, FaUpload, FaDownload } from 'react-icons/fa';
import ContextMenu from './ContextMenu';
import GradientPicker from './GradientPicker';
import OverlaySettingsModal from './OverlaySettingsModal';
import AcademicTitleSlide from './AcademicTitleSlide';
import TableOfContentsSlide from './TableOfContentsSlide';
import AcademicContentSlide from './AcademicContentSlide';
import ColorThemeBuilder from './ColorThemeBuilder';
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import config from '../config';
import { validateFile } from '../utils/sanitize';
import { toast } from 'react-hot-toast';

const gradients = [
  'bg-gradient-to-br from-[#a86e6e] via-[#c9a06a] to-[#18151c]',
  'bg-gradient-to-br from-[#6ea8a8] via-[#6ac9b7] to-[#1c1821]',
  'bg-gradient-to-br from-[#6e7aa8] via-[#6a8fc9] to-[#1c1d21]',
  'bg-gradient-to-br from-[#a86ea0] via-[#c96ab7] to-[#211c1e]',
  'bg-gradient-to-br from-[#a8a76e] via-[#c9c76a] to-[#21211c]',
  'bg-gradient-to-br from-[#6ea87a] via-[#6ac97a] to-[#1c211c]',
  'bg-gradient-to-br from-[#a86e7a] via-[#c96a8f] to-[#211c1d]',
  'bg-gradient-to-br from-[#6e8fa8] via-[#6ab7c9] to-[#1c2121]',
];

function getRandomGradient() {
  return gradients[Math.floor(Math.random() * gradients.length)];
}

const PresentationViewer = () => {
  const { id } = useParams();
  const [presentation, setPresentation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentChapter, setCurrentChapter] = useState(1);
  const [slideGradients, setSlideGradients] = useState([]);
  const slideRefs = useRef([]);
  const [contextMenu, setContextMenu] = useState({ visible: false, x: 0, y: 0 });
  const insertButtonRef = useRef(null);
  const [isPresenting, setIsPresenting] = useState(false);
  const [presentSlideIdx, setPresentSlideIdx] = useState(0);
  const presentContainerRef = useRef(null);
  const [showGradientPicker, setShowGradientPicker] = useState(false);
  const [gradientPickerTargetIdx] = useState(null);
  const [showOverlaySettings, setShowOverlaySettings] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const exportMenuRef = useRef(null);
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [editedTitle, setEditedTitle] = useState("");
  const [isEditingSlideTitle, setIsEditingSlideTitle] = useState(false);
  const [editedSlideTitle, setEditedSlideTitle] = useState("");
  const logoInputRef = useRef(null);
  const [addSlideModal, setAddSlideModal] = useState({ visible: false, position: null });
  const [newSlideData, setNewSlideData] = useState({ title: '', content: '', image: null, imagePreview: null, imageWidth: 50 });
  const slideImageInputRef = useRef(null);
  const [showThemeBuilder, setShowThemeBuilder] = useState(false);
  const [currentTheme, setCurrentTheme] = useState(null);

  const location = useLocation();
  
  useEffect(() => {
    const fetchPresentation = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          toast.error('Please login to view presentations');
          setLoading(false);
          return;
        }

        // Check if presentation data was passed via navigation state (for temp presentations)
        if (location.state?.presentationData) {
          setPresentation(location.state.presentationData);
          setLoading(false);
          return;
        }
        
        // Check if it's a temporary ID (not saved to database)
        if (id && id.toString().startsWith('temp-')) {
          console.warn('Temporary presentation ID - presentation may not be retrievable');
          // Try to use data from state if available
          if (location.state?.presentationData) {
            setPresentation(location.state.presentationData);
          } else {
            setPresentation(null);
            toast.error('Presentation not found. Please create a new one.');
          }
          setLoading(false);
          return;
        }
        
        // Fetch from API for real presentations
        const response = await axios.get(`${config.API_URL}/api/presentations/${id}`, {
          headers: {
            'auth-token': token
          }
        });
        setPresentation(response.data);
      } catch (error) {
        console.error('Error fetching presentation:', error);
        if (error.response?.status === 401) {
          toast.error('Please login to view this presentation');
        } else if (error.response?.status === 403) {
          toast.error('Access denied. This presentation belongs to another user.');
        } else {
          toast.error('Presentation not found');
        }
        setPresentation(null);
      } finally {
        setLoading(false);
      }
    };
    fetchPresentation();
  }, [id, location.state]);

  // Assign random gradients to slides on presentation load
  useEffect(() => {
    if (
      presentation &&
      presentation.slides &&
      slideGradients.length !== presentation.slides.length
    ) {
      setSlideGradients(
        Array.from({ length: presentation.slides.length }, () => getRandomGradient())
      );
    }
    // eslint-disable-next-line
  }, [presentation]);

  // Center-of-viewport logic for current chapter
  useEffect(() => {
    if (!presentation || !presentation.slides) return;
    const handleScroll = () => {
      const viewportCenter = window.innerHeight / 2;
      let minDist = Infinity;
      let closestIdx = 0;
      slideRefs.current.forEach((ref, idx) => {
        if (ref) {
          const rect = ref.getBoundingClientRect();
          const slideCenter = rect.top + rect.height / 2;
          const dist = Math.abs(slideCenter - viewportCenter);
          if (dist < minDist) {
            minDist = dist;
            closestIdx = idx;
          }
        }
      });
      setCurrentChapter(closestIdx + 1);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll(); // Initial call
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [presentation]);

  const handleAddSlideClick = (position) => {
    setAddSlideModal({ visible: true, position });
    setNewSlideData({ title: '', content: '', image: null, imagePreview: null, imageWidth: 50 });
  };

  const handleSlideImageUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    // Security: Validate file before processing
    const validation = validateFile(file, {
      maxSize: 5 * 1024 * 1024, // 5MB
      allowedTypes: ['image/png', 'image/jpeg', 'image/jpg', 'image/gif', 'image/webp']
    });

    if (!validation.valid) {
      toast.error(validation.error);
      event.target.value = ''; // Clear input
      return;
    }

    // Convert to base64 for preview and storage
    const reader = new FileReader();
    reader.onloadend = () => {
      const imageDataUrl = reader.result;
      setNewSlideData(prev => ({
        ...prev,
        image: imageDataUrl,
        imagePreview: imageDataUrl
      }));
      toast.success('Image uploaded successfully!');
    };
    reader.onerror = () => {
      toast.error('Failed to read image file');
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveSlideImage = () => {
    setNewSlideData(prev => ({
      ...prev,
      image: null,
      imagePreview: null,
      imageWidth: 50
    }));
    if (slideImageInputRef.current) {
      slideImageInputRef.current.value = '';
    }
  };

  const handleAddSlideConfirm = () => {
    if (!newSlideData.title.trim()) {
      toast.error('Please enter a slide title');
      return;
    }

    setPresentation(prev => {
      const slides = [...prev.slides];
      
      // Create new slide
      const newSlide = {
        slideType: 'content',
        title: newSlideData.title.trim(),
        content: newSlideData.content.trim() || '',
        image: newSlideData.image || undefined,
        imageWidth: newSlideData.image ? newSlideData.imageWidth : undefined,
        blocks: []
      };
      
      // Insert at specified position
      slides.splice(addSlideModal.position, 0, newSlide);
      
      const updated = { ...prev, slides };
      savePresentation(updated);
      return updated;
    });

    setAddSlideModal({ visible: false, position: null });
    setNewSlideData({ title: '', content: '', image: null, imagePreview: null, imageWidth: 50 });
    toast.success('Slide added successfully!');
  };

  const handleAddSlideCancel = () => {
    setAddSlideModal({ visible: false, position: null });
    setNewSlideData({ title: '', content: '', image: null, imagePreview: null, imageWidth: 50 });
  };

  // Insert block/widget into current slide
  const handleInsertBlock = (type) => {
    setPresentation(prev => {
      const slides = [...prev.slides];
      const idx = currentChapter - 1;
      const slide = { ...slides[idx] };
      if (!slide.blocks) slide.blocks = [];
      slide.blocks.push({ type, content: `New ${type}`, x: 100, y: 100 });
      slides[idx] = slide;
      return { ...prev, slides };
    });
    setContextMenu({ visible: false, x: 0, y: 0 });
  };

  // Add this effect to close menu on outside click
  useEffect(() => {
    if (!contextMenu.visible) return;
    const handleClick = (e) => {
      if (
        insertButtonRef.current &&
        !insertButtonRef.current.contains(e.target)
      ) {
        setContextMenu(prev => ({ ...prev, visible: false }));
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [contextMenu.visible]);

  const savePresentation = async (updatedPresentation) => {
    // Skip saving if it's a temporary presentation
    if (id && id.toString().startsWith('temp-')) {
      console.warn('⚠️ Cannot save temporary presentation (not in database)');
      toast.error('Cannot save: Presentation not found in database. Please create a new presentation.');
      return;
    }
    
    // Skip saving if no valid ID
    if (!id) {
      console.warn('⚠️ No presentation ID available for saving');
      return;
    }
    
    const token = localStorage.getItem('token');
    if (!token) {
      toast.error('Please login to save changes');
      return;
    }
    
    try {
      console.log('💾 Saving presentation:', id);
      
      // Prepare data to save - include all fields that might have changed
      const dataToSave = {
        title: updatedPresentation.title,
        subtitle: updatedPresentation.subtitle,
        author: updatedPresentation.author,
        collegeName: updatedPresentation.collegeName,
        logo: updatedPresentation.logo,
        slides: updatedPresentation.slides,
        theme: updatedPresentation.theme
      };
      
      const response = await axios.put(
        `${config.API_URL}/api/presentations/${id}`,
        dataToSave,
        { headers: { 'auth-token': token } }
      );
      
      console.log('✅ Presentation saved successfully');
      
      return response.data;
    } catch (error) {
      console.error('❌ Failed to save presentation:', error);
      if (error.response?.status === 401) {
        toast.error('Please login to save changes');
      } else if (error.response?.status === 403) {
        toast.error('Access denied. You can only edit your own presentations.');
      } else {
        toast.error('Failed to save changes: ' + (error.response?.data || error.message));
      }
      throw error;
    }
  };

  const handleSlideContentEdit = (slideIdx, field, value) => {
    setPresentation(prev => {
      const slides = [...prev.slides];
      const currentSlide = slides[slideIdx];
      
      // If removing image, also clean up imageWidth
      if (field === 'image' && value === null) {
        slides[slideIdx] = { 
          ...currentSlide, 
          image: null, 
          imageWidth: undefined 
        };
        toast.success('Image removed from slide');
      } else if (field === 'imageWidth' && value === undefined) {
        // Skip toast for imageWidth cleanup (happens automatically with image removal)
        slides[slideIdx] = { ...currentSlide, [field]: value };
      } else {
        slides[slideIdx] = { ...currentSlide, [field]: value };
      }
      
      const updated = { ...prev, slides };
      savePresentation(updated);
      return updated;
    });
  };

  // Theme handler
  const handleApplyTheme = (theme) => {
    setCurrentTheme(theme);
    setPresentation(prev => ({
      ...prev,
      theme: theme
    }));
    setShowThemeBuilder(false);
    
    // Save theme to presentation
    savePresentation({
      ...presentation,
      theme: theme
    });
    
    toast.success(`Theme "${theme.name}" applied successfully!`);
  };

  // Keyboard navigation for present mode
  useEffect(() => {
    if (!isPresenting) return;
    const handleKeyDown = (e) => {
    if (e.key === 'ArrowRight') {
        setPresentSlideIdx(idx => Math.min(presentation.slides.length - 1, idx + 1));
    } else if (e.key === 'ArrowLeft') {
        setPresentSlideIdx(idx => Math.max(0, idx - 1));
      } else if (e.key === 'Escape') {
        setIsPresenting(false);
    }
  };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPresenting, presentation]);

  useEffect(() => {
    if (isPresenting && presentContainerRef.current) {
      if (presentContainerRef.current.requestFullscreen) {
        presentContainerRef.current.requestFullscreen();
      } else if (presentContainerRef.current.webkitRequestFullscreen) {
        presentContainerRef.current.webkitRequestFullscreen();
      } else if (presentContainerRef.current.mozRequestFullScreen) {
        presentContainerRef.current.mozRequestFullScreen();
      } else if (presentContainerRef.current.msRequestFullscreen) {
        presentContainerRef.current.msRequestFullscreen();
      }
    }
    if (!isPresenting && document.fullscreenElement) {
      document.exitFullscreen();
    }
  }, [isPresenting]);

  const handleSetSlideGradient = (slideIdx, gradient) => {
    setPresentation(prev => {
      const slides = [...prev.slides];
      slides[slideIdx] = { ...slides[slideIdx], customGradient: gradient };
      const updated = { ...prev, slides };
      savePresentation(updated);
      return updated;
    });
  };

  const handleSetSlideOverlay = (slideIdx, overlayId) => {
    setPresentation(prev => {
      const slides = [...prev.slides];
      slides[slideIdx] = { ...slides[slideIdx], customOverlay: overlayId };
      const updated = { ...prev, slides };
      savePresentation(updated);
      return updated;
    });
  };

  const handleSetOverlaySettings = (slideIdx, settings) => {
    setPresentation(prev => {
      const slides = [...prev.slides];
      slides[slideIdx] = { ...slides[slideIdx], customOverlaySettings: settings };
      const updated = { ...prev, slides };
      savePresentation(updated);
      return updated;
    });
  };

  const handleLogoUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    // Security: Validate file before processing
    const validation = validateFile(file, {
      maxSize: 2 * 1024 * 1024, // 2MB
      allowedTypes: ['image/png', 'image/jpeg', 'image/jpg', 'image/svg+xml']
    });

    if (!validation.valid) {
      toast.error(validation.error);
      event.target.value = ''; // Clear input
      return;
    }

    // Convert to base64 (in production, upload to cloud storage)
    const reader = new FileReader();
    reader.onloadend = () => {
      const logoDataUrl = reader.result;
      setPresentation(prev => {
        const updated = { ...prev, logo: logoDataUrl };
        savePresentation(updated);
        return updated;
      });
      toast.success('Logo uploaded successfully!');
    };
    reader.onerror = () => {
      toast.error('Failed to read file');
    };
    reader.readAsDataURL(file);
  };

  const handleTitleSlideEdit = (field, value) => {
    setPresentation(prev => {
      const updated = { ...prev, [field]: value };
      // Also update the first slide if editing title slide fields
      if (field === 'collegeName' || field === 'title' || field === 'subtitle' || field === 'author') {
        const slides = [...prev.slides];
        if (slides[0] && slides[0].slideType === 'title') {
          slides[0] = { ...slides[0], [field]: value };
          updated.slides = slides;
        }
      }
      savePresentation(updated);
      return updated;
    });
  };

  // Render academic slide based on slide type
  const renderAcademicSlide = (slide, slideIdx, isReadOnly = false) => {
    const slideType = slide.slideType || 'content';
    const theme = presentation.theme || currentTheme;
    
    switch (slideType) {
      case 'title':
        return (
          <AcademicTitleSlide
            title={slide.title || presentation.title}
            subtitle={slide.subtitle || presentation.subtitle}
            author={slide.author || presentation.author}
            collegeName={presentation.collegeName}
            logo={presentation.logo}
            theme={theme}
            onEdit={isReadOnly ? undefined : handleTitleSlideEdit}
          />
        );
      
      case 'toc':
        // Extract titles from content slides for TOC
        const tocItems = slide.content ? slide.content.split('\n').filter(line => line.trim()) : [];
        return (
          <TableOfContentsSlide
            items={tocItems}
            logo={presentation.logo}
            theme={theme}
            tocStartNumber={slide.tocStartNumber || 1}
            slideNumber={slideIdx + 1}
            onEdit={isReadOnly ? undefined : (field, value) => handleSlideContentEdit(slideIdx, field, value)}
          />
        );
      
      case 'content':
      default:
        return (
          <AcademicContentSlide
            title={slide.title}
            content={slide.content}
            slideNumber={slideIdx + 1}
            logo={presentation.logo}
            image={slide.image}
            imageWidth={slide.imageWidth}
            theme={theme}
            onEdit={isReadOnly ? undefined : (field, value) => handleSlideContentEdit(slideIdx, field, value)}
          />
        );
    }
  };

  // Handle click outside export menu to close it
  useEffect(() => {
    function handleClickOutside(event) {
      if (exportMenuRef.current && !exportMenuRef.current.contains(event.target)) {
        setShowExportMenu(false);
      }
    }
    if (showExportMenu) {
      document.addEventListener("mousedown", handleClickOutside);
    } else {
      document.removeEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showExportMenu]);

  // PPTX Export logic - Creates editable slides with text and images
  const handleExportPPTX = async () => {
    try {
      toast.loading('Generating editable PowerPoint...', { id: 'pptx-export' });
      
      const pptx = new window.PptxGenJS();
      
      // Set presentation properties
      pptx.author = presentation.author || 'ThesisOne';
      pptx.title = presentation.title || 'Presentation';
      pptx.subject = presentation.subtitle || '';
      
      // Define custom layout for 1920x1080 (Full HD)
      // PptxGenJS uses inches: 1920px / 96 DPI = 20 inches, 1080px / 96 DPI = 11.25 inches
      pptx.defineLayout({ name: 'LAYOUT_1920x1080', width: 20, height: 11.25 });
      pptx.layout = 'LAYOUT_1920x1080';
      
      // Get theme colors from presentation or use defaults
      const theme = presentation.theme || currentTheme;
      const themeColors = theme?.colors || {
        primary: '#2563eb',
        secondary: '#1e40af',
        accent: '#60a5fa',
        background: '#f8fafc',
        text: '#1e293b',
        textLight: '#64748b'
      };
      
      // Helper to convert hex color to PPTX format (remove #)
      const hexToPptx = (hex) => hex.replace('#', '');
      
      // Process each slide
      for (let i = 0; i < presentation.slides.length; i++) {
        const slide = presentation.slides[i];
        const slideObj = pptx.addSlide();
        
        // Set slide background using theme color
        slideObj.background = { color: hexToPptx(themeColors.background) };
        
        // Get slide type
        const slideType = slide.slideType || 'content';
        
        if (slideType === 'title' || slideType === 'cover') {
          // Title Slide Layout - matches AcademicTitleSlide.jsx exactly
          // Using full 1920x1080 canvas (20" x 11.25")
          const titleText = slide.title || presentation.title || 'Presentation Title';
          const subtitleText = slide.subtitle || presentation.subtitle || '';
          const collegeName = presentation.collegeName || presentation.author || 'Author';
          
          // Main Title at Top - large and bold (matches web: text-8xl = 96px ~= 72pt)
          // Position: p-24 (96px = 1" padding) from top, centered
          slideObj.addText(titleText, {
            x: 1,
            y: 2,
            w: 18,
            h: 2.5,
            fontSize: 72,
            bold: true,
            color: hexToPptx(themeColors.primary),
            align: 'center',
            valign: 'top',
            fontFace: 'Arial',
            breakLine: true,
            wrap: true
          });
          
          // Subtitle below title (matches web: text-4xl = 36px ~= 27pt)
          if (subtitleText) {
            slideObj.addText(subtitleText, {
              x: 1,
              y: 4.8,
              w: 18,
              h: 1.5,
              fontSize: 32,
              color: hexToPptx(themeColors.textLight),
              align: 'center',
              valign: 'top',
              fontFace: 'Arial',
              breakLine: true,
              wrap: true
            });
          }
          
          // Center section - Logo or Circle with Initial
          if (presentation.logo) {
            // Logo in center
            try {
              slideObj.addImage({
                data: presentation.logo,
                x: 7,
                y: 5.5,
                w: 6,
                h: 3.5,
                sizing: { type: 'contain', w: 6, h: 3.5 }
              });
            } catch (logoError) {
              console.warn('Failed to add logo to title slide:', logoError);
            }
            
            // College name below logo (matches web: text-5xl = 48px ~= 36pt)
            if (collegeName) {
              slideObj.addText(collegeName, {
                x: 1,
                y: 9.2,
                w: 18,
                h: 1,
                fontSize: 40,
                bold: true,
                color: hexToPptx(themeColors.secondary),
                align: 'center',
                valign: 'top',
                fontFace: 'Arial',
                wrap: true
              });
            }
          } else {
            // No logo - show circle with initial (matches web layout)
            const initial = collegeName.charAt(0).toUpperCase();
            
            // Circle background - larger to match web (h-48 = 192px = 2" at 96 DPI)
            slideObj.addShape(pptx.ShapeType.ellipse, {
              x: 8.5,
              y: 5.5,
              w: 3,
              h: 3,
              fill: { color: hexToPptx(themeColors.primary), transparency: 85 },
              line: { type: 'none' }
            });
            
            // Initial letter (matches web: text-8xl = 96px ~= 72pt)
            slideObj.addText(initial, {
              x: 8.5,
              y: 5.5,
              w: 3,
              h: 3,
              fontSize: 84,
              bold: true,
              color: hexToPptx(themeColors.primary),
              align: 'center',
              valign: 'middle',
              fontFace: 'Arial'
            });
            
            // College name below circle (matches web: text-6xl = 60px ~= 45pt)
            if (collegeName) {
              slideObj.addText(collegeName, {
                x: 1,
                y: 8.8,
                w: 18,
                h: 1.2,
                fontSize: 48,
                bold: true,
                color: hexToPptx(themeColors.secondary),
                align: 'center',
                valign: 'top',
                fontFace: 'Arial',
                wrap: true
              });
            }
          }
          
          // Date at bottom (matches web: text-2xl = 24px ~= 18pt)
          const currentDate = new Date().toLocaleDateString('en-US', { 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
          });
          slideObj.addText(currentDate, {
            x: 1,
            y: 10.5,
            w: 18,
            h: 0.5,
            fontSize: 18,
            color: hexToPptx(themeColors.textLight),
            align: 'center',
            valign: 'bottom',
            fontFace: 'Arial'
          });
          
        } else if (slideType === 'toc' || slideType === 'table-of-contents') {
          // Table of Contents Slide - matches TableOfContentsSlide.jsx
          // Using full 1920x1080 canvas (20" x 11.25")
          const titleText = slide.title || 'Table of Contents';
          const tocItems = slide.content ? slide.content.split('\n').filter(line => line.trim()) : [];
          
          // Add logo if present (top right corner)
          if (presentation.logo) {
            try {
              slideObj.addImage({
                data: presentation.logo,
                x: 17.5,
                y: 1,
                w: 2,
                h: 1.3,
                sizing: { type: 'contain', w: 2, h: 1.3 }
              });
            } catch (logoError) {
              console.warn('Failed to add logo to TOC slide:', logoError);
            }
          }
          
          // Title with bottom border
          slideObj.addText(titleText, {
            x: 1,
            y: 1,
            w: 15,
            h: 1.5,
            fontSize: 56,
            bold: true,
            color: hexToPptx(themeColors.primary),
            fontFace: 'Arial',
            valign: 'top'
          });
          
          // Add blue border line under title (matches web: pb-8 + border-b-8)
          slideObj.addShape(pptx.ShapeType.rect, {
            x: 1,
            y: 2.7,
            w: 18,
            h: 0.15,
            fill: { color: hexToPptx(themeColors.primary) },
            line: { type: 'none' }
          });
          
          // TOC Items as numbered list
          if (tocItems.length > 0) {
            const startY = 3.5;
            const lineHeight = 0.8;
            const maxItems = Math.min(tocItems.length, 10); // Limit to fit on slide
            
            tocItems.slice(0, maxItems).forEach((item, idx) => {
              const cleanItem = item.replace(/^[\d.]+\s*/, ''); // Remove numbers if present
              const yPos = startY + (idx * lineHeight);
              
              // Number (matches web: font-bold mr-8 min-w-[4rem])
              slideObj.addText(`${idx + 1}.`, {
                x: 1.5,
                y: yPos,
                w: 1,
                h: lineHeight,
                fontSize: 32,
                bold: true,
                color: hexToPptx(themeColors.accent),
                fontFace: 'Arial',
                valign: 'top'
              });
              
              // Item text (matches web: text-4xl)
              slideObj.addText(cleanItem, {
                x: 2.8,
                y: yPos,
                w: 16,
                h: lineHeight,
                fontSize: 32,
                color: hexToPptx(themeColors.text),
                fontFace: 'Arial',
                valign: 'top',
                wrap: true
              });
            });
          }
          
          // Footer with border (matches web footer styling)
          slideObj.addShape(pptx.ShapeType.rect, {
            x: 1,
            y: 10.2,
            w: 18,
            h: 0.04,
            fill: { color: hexToPptx(themeColors.textLight), transparency: 60 },
            line: { type: 'none' }
          });
          
          slideObj.addText('Table of Contents', {
            x: 1,
            y: 10.4,
            w: 14,
            h: 0.5,
            fontSize: 16,
            color: hexToPptx(themeColors.textLight),
            fontFace: 'Arial'
          });
          
          slideObj.addText('Page 2', {
            x: 16,
            y: 10.4,
            w: 3,
            h: 0.5,
            fontSize: 16,
            color: hexToPptx(themeColors.textLight),
            align: 'right',
            fontFace: 'Arial'
          });
          
        } else {
          // Content Slide Layout - matches AcademicContentSlide.jsx
          // Using full 1920x1080 canvas (20" x 11.25")
          const titleText = slide.title || `Slide ${i + 1}`;
          const contentLines = slide.content ? slide.content.split('\n').filter(line => line.trim()) : [];
          const hasImage = Boolean(slide.image);
          const imageWidth = slide.imageWidth || 50; // percentage
          
          // Add logo if present (top right corner)
          if (presentation.logo) {
            try {
              slideObj.addImage({
                data: presentation.logo,
                x: 17.5,
                y: 1,
                w: 2,
                h: 1.3,
                sizing: { type: 'contain', w: 2, h: 1.3 }
              });
            } catch (logoError) {
              console.warn('Failed to add logo to content slide:', logoError);
            }
          }
          
          // Title with bottom border - EXACT MATCH to web view (text-7xl = 72px, pb-12 = 48px)
          // Web: 1920px width, PPTX: 20" width → 1920px / 20" = 96 pixels per inch
          // text-7xl = 72px = 72/96 = 0.75" = 54pt
          const titleFontSize = 54; // 72px in web = 54pt in PPTX
          
          slideObj.addText(titleText, {
            x: 1,
            y: 1,
            w: 15.5,
            h: 2.5, // Increased from 1.5" to 2.5" to accommodate multi-line titles (up to 3 lines)
            fontSize: titleFontSize,
            bold: true,
            color: hexToPptx(themeColors.primary),
            fontFace: 'Arial',
            valign: 'top',
            wrap: true,
            lineSpacing: 60 // Tighter line spacing for title to prevent excessive height
          });
          
          // Blue border line - positioned after title area + pb-12 (48px = 0.5")
          // Title area: y=1" + h=2.5" = 3.5" top of border
          // pb-12 is visual padding, border sits at bottom of title text box
          slideObj.addShape(pptx.ShapeType.rect, {
            x: 1,
            y: 3.5,
            w: 18,
            h: 0.083, // 8px border in web = 8/96 = 0.083"
            fill: { color: hexToPptx(themeColors.primary) },
            line: { type: 'none' }
          });
          
          // Calculate layout based on image presence
          let contentX = 1;
          let contentWidth = 18;
          let imageX = 0;
          let imageWidthInches = 0;
          
          if (hasImage) {
            // Two-column layout
            const imageWidthPercent = imageWidth / 100;
            imageWidthInches = 18 * imageWidthPercent;
            const contentWidthPercent = 1 - imageWidthPercent;
            contentWidth = 18 * contentWidthPercent - 0.8; // Leave gap for separator
            contentX = 1;
            imageX = 1 + contentWidth + 0.8;
          }
          
          // Define content area dimensions - EXACT MATCH to web view
          // Web: Content area starts after title + pb-12 + mb-16 = ~244px + 64px = 308px
          // PPTX: Title box ends at 3.5", border at 3.5", then mb-16 (64px = 0.667")
          // Content starts at: 3.5" + 0.083" (border) + 0.667" (mb-16) = 4.25"
          const contentAreaStartY = 4.25; // Start of content area after title + border + spacing
          const contentAreaHeight = 6.0; // Adjusted height to fit remaining space (11.25" - 4.25" - 1" footer = 6.0")
          
          // Content bullets - EXACT PIXEL-TO-INCH CONVERSION
          if (contentLines.length > 0) {
            // Font sizes - EXACT match to Tailwind classes
            // text-3xl = 30px, text-2xl = 24px, text-xl = 20px
            // Convert to points: pixels * 0.75 = points (because 1px = 0.75pt at 96 DPI)
            const baseFontSize = hasImage 
              ? (imageWidth > 60 ? 15 : imageWidth > 40 ? 18 : 22.5) // 20px=15pt, 24px=18pt, 30px=22.5pt
              : 22.5; // text-3xl = 30px = 22.5pt
            
            // EXACT height calculation matching web view
            // Web: lineHeight 2.0, space-y-8 = 32px gaps
            // Font size in pixels: 30px (text-3xl)
            // Line height: 30px * 2.0 = 60px per line
            // Convert to inches: pixels / 96 DPI
            
            const estimateBulletHeight = (text, fontSize, width) => {
              // fontSize is in points, convert to pixels for calculation
              const fontSizePixels = fontSize / 0.75; // points to pixels
              const lineHeightPixels = fontSizePixels * 2.0; // lineHeight: 2.0 from web
              
              // Estimate number of lines based on text length and width
              const pixelsPerInch = 96;
              const widthPixels = width * pixelsPerInch;
              const charsPerLine = Math.floor(widthPixels / (fontSizePixels * 0.55)); // ~0.55 pixels per char
              const estimatedLines = Math.max(1, Math.ceil(text.length / charsPerLine));
              
              const totalHeightPixels = estimatedLines * lineHeightPixels;
              return totalHeightPixels / pixelsPerInch; // Convert to inches
            };
            
            // Helper function to strip markdown formatting for PPTX
            const stripMarkdown = (text) => {
              return text
                .replace(/\*\*(.+?)\*\*/g, '$1')  // Remove **bold**
                .replace(/__(.+?)__/g, '$1')      // Remove __bold__
                .replace(/\*(.+?)\*/g, '$1')      // Remove *italic*
                .replace(/_(.+?)_/g, '$1');       // Remove _italic_
            };
            
            // STEP 1: Calculate total content height with EXACT spacing
            const bulletGapPixels = 32; // space-y-8 = 32px in web
            const bulletGap = bulletGapPixels / 96; // Convert to inches = 0.333"
            const bulletsData = contentLines.map(line => {
              const cleanLine = stripMarkdown(line.replace(/^[•\-*]\s*/, '').trim());
              const height = estimateBulletHeight(cleanLine, baseFontSize, contentWidth - 1.1);
              return { line: cleanLine, height };
            });
            
            const totalContentHeight = bulletsData.reduce((sum, bullet, idx) => {
              return sum + bullet.height + (idx > 0 ? bulletGap : 0);
            }, 0);
            
            // STEP 2: Calculate vertical centering offset (matches web view's justify-center)
            const verticalOffset = Math.max(0, (contentAreaHeight - totalContentHeight) / 2);
            const startY = contentAreaStartY + verticalOffset;
            
            // STEP 3: Render bullets with vertical centering
            let currentY = startY;
            bulletsData.forEach(({ line, height }) => {
              // Bullet point (matches web: text-5xl, mr-8)
              const bulletSize = Math.max(baseFontSize, 24);
              slideObj.addText('•', {
                x: contentX + 0.3,
                y: currentY,
                w: 0.4,
                h: height,
                fontSize: bulletSize,
                bold: true,
                color: hexToPptx(themeColors.accent),
                fontFace: 'Arial',
                valign: 'top'
              });
              
              // Content text - EXACT match to web view
              // lineSpacing in PptxGenJS: percentage of font size (100 = single spacing, 200 = double)
              // Web lineHeight 2.0 = 200% line spacing
              slideObj.addText(line, {
                x: contentX + 0.9,
                y: currentY,
                w: contentWidth - 1.1,
                h: height,
                fontSize: baseFontSize,
                color: hexToPptx(themeColors.text),
                fontFace: 'Arial',
                valign: 'top',
                wrap: true,
                breakLine: true,
                lineSpacingMultiple: 2.0 // EXACT match to web lineHeight: 2.0
              });
              
              currentY += height + bulletGap;
            });
            
            console.log(`📐 Slide ${i + 1} "${titleText}": ${bulletsData.length} bullets, total height: ${totalContentHeight.toFixed(2)}", centered with ${verticalOffset.toFixed(2)}" offset`);
          }
          
          // Add image if present (vertically centered to match web view)
          if (hasImage && slide.image) {
            try {
              const imageHeight = 6.4;
              const imageStartY = contentAreaStartY + (contentAreaHeight - imageHeight) / 2;
              
              slideObj.addImage({
                data: slide.image,
                x: imageX,
                y: imageStartY,
                w: imageWidthInches - 0.4,
                h: imageHeight,
                sizing: { type: 'contain', w: imageWidthInches - 0.4, h: imageHeight }
              });
            } catch (imgError) {
              console.warn('Failed to add image to slide:', imgError);
            }
          }
          
          // Footer with border (matches web footer styling)
          slideObj.addShape(pptx.ShapeType.rect, {
            x: 1,
            y: 10.2,
            w: 18,
            h: 0.04,
            fill: { color: hexToPptx(themeColors.textLight), transparency: 60 },
            line: { type: 'none' }
          });
          
          slideObj.addText(titleText, {
            x: 1,
            y: 10.4,
            w: 14,
            h: 0.5,
            fontSize: 16,
            color: hexToPptx(themeColors.textLight),
            fontFace: 'Arial',
            wrap: true
          });
          
          slideObj.addText(`Page ${i + 1}`, {
            x: 16,
            y: 10.4,
            w: 3,
            h: 0.5,
            fontSize: 16,
            color: hexToPptx(themeColors.textLight),
            align: 'right',
            fontFace: 'Arial'
          });
        }
        
        // Note: Logo is added within each slide type's layout for proper positioning
      }
      
      // Save the file
      await pptx.writeFile({ fileName: `${presentation.title || 'presentation'}.pptx` });
      
      toast.success('Editable PowerPoint exported successfully!', { id: 'pptx-export' });
      setShowExportMenu(false);
    } catch (error) {
      console.error('Error exporting to PPTX:', error);
      toast.error('Failed to export PowerPoint: ' + error.message, { id: 'pptx-export' });
    }
  };

  // PDF Export logic
  const handleExportPDF = async () => {
    try {
      toast.loading('Preparing PDF export...', { id: 'pdf-export' });
      
      // Validate we have slides to export
      if (!presentation?.slides || presentation.slides.length === 0) {
        throw new Error('No slides to export');
      }
      
      // Create PDF with 1920x1080 dimensions (landscape)
      const pdf = new jsPDF({ 
        orientation: 'landscape', 
        unit: 'px', 
        format: [1920, 1080],
        compress: true
      });
      
      for (let i = 0; i < presentation.slides.length; i++) {
        const slideRef = slideRefs.current[i];
        if (!slideRef) {
          console.warn(`Slide ${i} ref not found, skipping`);
          continue;
        }
        
        try {
          toast.loading(`Capturing slide ${i + 1} of ${presentation.slides.length}...`, { id: 'pdf-export' });
          
          // Clone the slide element for capture
          const clonedSlide = slideRef.cloneNode(true);
          
          // Set up the clone with proper styling
          clonedSlide.style.transform = 'none';
          clonedSlide.style.width = '1920px';
          clonedSlide.style.height = '1080px';
          clonedSlide.style.position = 'fixed';
          clonedSlide.style.top = '0';
          clonedSlide.style.left = '-10000px';
          clonedSlide.style.zIndex = '-1';
          clonedSlide.style.borderRadius = '0'; // Remove rounded corners for clean PDF
          clonedSlide.style.boxShadow = 'none'; // Remove shadows
          clonedSlide.style.overflow = 'visible';
          
          // Append clone to body
          document.body.appendChild(clonedSlide);
          
          // Wait for rendering and any images to load
          await new Promise(resolve => setTimeout(resolve, 200));
          
          // Capture the cloned slide
          const canvas = await html2canvas(clonedSlide, { 
            backgroundColor: '#ffffff',
            width: 1920,
            height: 1080,
            scale: 1,
            useCORS: true,
            allowTaint: false,
            logging: false,
            imageTimeout: 15000,
            removeContainer: false,
            foreignObjectRendering: false,
            onclone: (clonedDoc) => {
              // Handle any special styling in the cloned document
              const clonedElement = clonedDoc.body.querySelector('[data-slide-index="' + i + '"]');
              if (clonedElement) {
                clonedElement.style.borderRadius = '0';
                clonedElement.style.boxShadow = 'none';
              }
            }
          });
          
          // Remove the cloned element
          document.body.removeChild(clonedSlide);
          
          // Convert canvas to image
          const imgData = canvas.toDataURL('image/jpeg', 0.95);
          
          // Add to PDF
          pdf.addImage(imgData, 'JPEG', 0, 0, 1920, 1080, undefined, 'FAST');
          
          // Add new page if not the last slide
          if (i < presentation.slides.length - 1) {
            pdf.addPage();
          }
          
        } catch (slideError) {
          console.error(`Error capturing slide ${i + 1}:`, slideError);
          
          // Clean up any cloned elements
          const clones = document.querySelectorAll('[style*="-10000px"]');
          clones.forEach(clone => {
            try {
              document.body.removeChild(clone);
            } catch (e) {
              console.warn('Could not remove clone', e);
            }
          });
          
          throw new Error(`Failed to capture slide ${i + 1}: ${slideError.message}`);
        }
      }
      
      toast.loading('Saving PDF file...', { id: 'pdf-export' });
      
      // Save the file
      const fileName = `${(presentation.title || 'presentation').replace(/[^a-zA-Z0-9]/g, '_')}.pdf`;
      pdf.save(fileName);
      
      toast.success('PDF exported successfully!', { id: 'pdf-export' });
      setShowExportMenu(false);
      
    } catch (error) {
      console.error('Error exporting to PDF:', error);
      toast.error(`Failed to export PDF: ${error.message}`, { id: 'pdf-export' });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#1c1f2e] flex items-center justify-center">
        <div className="text-white text-xl">Loading presentation...</div>
      </div>
    );
  }

  if (!presentation) {
    return (
      <div className="min-h-screen bg-[#1c1f2e] flex items-center justify-center">
        <div className="text-white text-xl">Presentation not found</div>
      </div>
    );
  }

  const totalSlides = presentation.slides.length;

  if (isPresenting) {
    const slide = presentation.slides[presentSlideIdx];
    // Calculate scale to fit 1920x1080 in viewport while maintaining aspect ratio
    const scaleX = typeof window !== 'undefined' ? window.innerWidth / 1920 : 1;
    const scaleY = typeof window !== 'undefined' ? window.innerHeight / 1080 : 1;
    const scale = Math.min(scaleX, scaleY, 1); // Don't scale up, only down
    
  return (
      <div ref={presentContainerRef} className="fixed inset-0 bg-gray-100 flex items-center justify-center z-50">
        <div className="w-full h-full flex items-center justify-center">
          <div 
            className="bg-white shadow-2xl"
            style={{
              width: '1920px',
              height: '1080px',
              transform: `scale(${scale})`,
              transformOrigin: 'center center'
            }}
          >
            {renderAcademicSlide(slide, presentSlideIdx, true)}
          </div>
        </div>
        
        {/* Hover trigger area for thumbnail sidebar */}
        <div className="absolute left-0 top-0 bottom-0 w-8 z-50 group/sidebar">
          {/* Visual indicator - appears on hover */}
          <div className="absolute left-0 top-1/2 -translate-y-1/2 bg-white/30 hover:bg-white/50 rounded-r-lg px-1 py-8 group-hover/sidebar:bg-blue-500/50 transition-all">
            <div className="w-1 h-12 bg-white/70 rounded"></div>
          </div>
          
          {/* Thumbnail Sidebar - Shows on hover */}
          <div className="absolute left-0 top-0 bottom-0 w-72 bg-gray-900/95 backdrop-blur-sm shadow-2xl overflow-y-auto transform -translate-x-full group-hover/sidebar:translate-x-0 transition-transform duration-300 ease-in-out">
            <div className="p-4 border-b border-gray-700 sticky top-0 bg-gray-900 z-10">
              <h3 className="text-white font-semibold text-lg">All Slides</h3>
              <p className="text-gray-400 text-sm">{presentation.slides.length} slides • Hover to navigate</p>
            </div>
            <div className="p-3 space-y-3">
              {presentation.slides.map((slideItem, idx) => (
                <button
                  key={idx}
                  onClick={() => setPresentSlideIdx(idx)}
                  className={`w-full group/thumb hover:scale-[1.02] transition-all duration-200 rounded-lg overflow-hidden ${
                    idx === presentSlideIdx ? 'ring-4 ring-blue-500 shadow-lg shadow-blue-500/50' : 'hover:ring-2 hover:ring-gray-400'
                  }`}
                >
                  <div className="relative bg-white">
                    {/* Thumbnail preview container */}
                    <div className="relative w-full" style={{ paddingBottom: '56.25%' }}>
                      <div 
                        className="absolute inset-0 overflow-hidden"
                        style={{
                          transform: 'scale(0.135)',
                          transformOrigin: 'top left',
                          width: '740%',
                          height: '178%'
                        }}
                      >
                        <div style={{ width: '1920px', height: '1080px' }}>
                          {renderAcademicSlide(slideItem, idx, true)}
                        </div>
                      </div>
                    </div>
                    {/* Slide number badge */}
                    <div className="absolute top-2 right-2 bg-gray-900 text-white text-sm font-bold px-2.5 py-1 rounded-md shadow-lg">
                      {idx + 1}
                    </div>
                    {/* Current slide indicator overlay */}
                    {idx === presentSlideIdx && (
                      <div className="absolute inset-0 bg-blue-500/10 border-4 border-blue-500 rounded-lg pointer-events-none">
                        <div className="absolute top-2 left-2 bg-blue-500 text-white text-xs font-bold px-2 py-1 rounded">
                          CURRENT
                        </div>
                      </div>
                    )}
                  </div>
                  {/* Slide title */}
                  <div className="bg-gray-800 px-3 py-2">
                    <p className={`text-sm font-medium truncate text-left ${
                      idx === presentSlideIdx ? 'text-blue-400' : 'text-gray-300'
                    }`}>
                      {slideItem.title || `Slide ${idx + 1}`}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
        
        {/* Navigation arrows */}
        <button
          className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-700 text-3xl bg-white/80 rounded-full px-4 py-2 hover:bg-white shadow-lg z-40"
          onClick={() => setPresentSlideIdx(idx => Math.max(0, idx - 1))}
          disabled={presentSlideIdx === 0}
        >&#8592;</button>
        <button
          className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-700 text-3xl bg-white/80 rounded-full px-4 py-2 hover:bg-white shadow-lg z-40"
          onClick={() => setPresentSlideIdx(idx => Math.min(presentation.slides.length - 1, idx + 1))}
          disabled={presentSlideIdx === presentation.slides.length - 1}
        >&#8594;</button>
        {/* Exit button */}
        <button
          className="absolute top-6 right-6 text-white text-xl bg-gray-800 hover:bg-gray-900 px-4 py-2 rounded shadow-lg z-40"
          onClick={() => setIsPresenting(false)}
        >Exit</button>
        {/* Slide counter */}
        <div className="absolute bottom-6 right-6 text-gray-700 bg-white/90 px-4 py-2 rounded shadow z-40">
          {presentSlideIdx + 1} / {presentation.slides.length}
        </div>
      </div>
    );
  }

  return (
    <div
      className="w-screen min-h-screen bg-gray-100 pb-32"
      onContextMenu={e => {
        if (e.shiftKey) {
          e.preventDefault();
          setContextMenu({ visible: true, x: e.clientX, y: e.clientY });
        }
        // Otherwise, allow default right-click menu
      }}
    >
      {/* Floating Top Bar */}
      <div className="fixed top-6 left-0 w-full flex justify-between items-center px-8 z-50 pointer-events-none">
        <div className="flex items-center pointer-events-auto">
          <div className="bg-white text-gray-900 rounded-xl px-4 py-2 shadow-lg flex items-center space-x-2 text-base font-medium border border-gray-200">
            {isEditingTitle ? (
              <input
                className="bg-transparent border-b border-gray-400 text-gray-900 outline-none w-64 mr-2"
                value={editedTitle}
                autoFocus
                onChange={e => setEditedTitle(e.target.value)}
                onBlur={() => {
                  setIsEditingTitle(false);
                  if (editedTitle.trim() && editedTitle !== presentation.title) {
                    const updated = { ...presentation, title: editedTitle };
                    setPresentation(updated);
                    savePresentation(updated);
                  }
                }}
                onKeyDown={e => {
                  if (e.key === "Enter") {
                    e.target.blur();
                  }
                }}
              />
            ) : (
              <span
                style={{ cursor: "pointer", borderBottom: "1px dashed #aaa" }}
                onClick={() => {
                  setEditedTitle(presentation.title);
                  setIsEditingTitle(true);
                }}
              >
                {presentation.title}
              </span>
            )}
            <span className="mx-2 text-gray-400">/</span>
            {isEditingSlideTitle ? (
              <input
                className="bg-transparent border-b border-gray-400 text-gray-900 outline-none w-64"
                value={editedSlideTitle}
                autoFocus
                onChange={e => setEditedSlideTitle(e.target.value)}
                onBlur={() => {
                  setIsEditingSlideTitle(false);
                  const idx = currentChapter - 1;
                  if (
                    editedSlideTitle.trim() &&
                    editedSlideTitle !== presentation.slides[idx].title
                  ) {
                    handleSlideContentEdit(idx, "title", editedSlideTitle);
                  }
                }}
                onKeyDown={e => {
                  if (e.key === "Enter") {
                    e.target.blur();
                  }
                }}
              />
            ) : (
              <span
                style={{ cursor: "pointer", borderBottom: "1px dashed #aaa" }}
                onClick={() => {
                  const idx = currentChapter - 1;
                  setEditedSlideTitle(presentation.slides[idx].title || "");
                  setIsEditingSlideTitle(true);
                }}
              >
                {presentation.slides[currentChapter - 1]?.title || `Slide ${currentChapter}`}
              </span>
            )}
            <span className="mx-2 text-gray-400">/</span>
            <span>Slide {currentChapter} of {totalSlides}</span>
          </div>
        </div>
        <div className="flex items-center space-x-3 pointer-events-auto">
          <button 
            className="bg-white text-gray-900 rounded-xl px-4 py-2 shadow-lg flex items-center space-x-2 hover:bg-gray-50 transition border border-gray-200"
            onClick={() => logoInputRef.current?.click()}
          >
            <FaImage />
            <span>Logo</span>
          </button>
          <input
            ref={logoInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleLogoUpload}
          />
          <button className="bg-white text-gray-900 rounded-xl px-4 py-2 shadow-lg flex items-center space-x-2 hover:bg-gray-50 transition border border-gray-200">
            <FaShareAlt />
            <span>Share</span>
          </button>
          <button 
            onClick={() => setShowThemeBuilder(true)}
            className="bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl px-4 py-2 shadow-lg flex items-center space-x-2 hover:from-purple-700 hover:to-blue-700 transition"
          >
            <FaPalette />
            <span>Theme</span>
          </button>
          <button className="bg-blue-600 text-white rounded-xl px-4 py-2 shadow-lg flex items-center space-x-2 hover:bg-blue-700 transition"
            onClick={() => {
              setIsPresenting(true);
              setPresentSlideIdx(currentChapter - 1);
            }}
          >
            <FaPlay />
            <span>Present</span>
          </button>
          {/* Export Button */}
          <div className="relative" ref={exportMenuRef}>
            <button
              className="bg-white text-gray-900 rounded-xl px-4 py-2 shadow-lg flex items-center space-x-2 hover:bg-gray-50 transition border border-gray-200"
              onClick={() => setShowExportMenu(v => !v)}
            >
              <FaDownload />
              <span>Export</span>
            </button>
            {showExportMenu && (
              <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-xl shadow-xl z-50">
                <button
                  className="w-full text-left px-4 py-3 text-gray-900 hover:bg-gray-100 transition-colors rounded-t-xl"
                  onClick={handleExportPDF}
                >
                  Export as PDF
                </button>
                <button
                  className="w-full text-left px-4 py-3 text-gray-900 hover:bg-gray-100 transition-colors rounded-b-xl border-t border-gray-200"
                  onClick={handleExportPPTX}
                >
                  Export as PowerPoint
                </button>
              </div>
            )}
          </div>
          <button className="bg-white text-gray-900 rounded-xl p-2 shadow-lg flex items-center hover:bg-gray-50 transition border border-gray-200">
            <FaEllipsisH />
          </button>
        </div>
      </div>

      {/* Floating Toolbar - Hidden for academic format */}
      {/* Academic presentations don't need insert/background tools */}

      {/* ContextMenu for Insert button or Shift+RightClick */}
      {contextMenu.visible && (
        <ContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          onSelect={type => {
            handleInsertBlock(type);
            setContextMenu(prev => ({ ...prev, visible: false }));
          }}
          onClose={() => setContextMenu(prev => ({ ...prev, visible: false }))}
        />
      )}

      {showGradientPicker && (
        <GradientPicker
          onSelect={gradient => {
            const idx = gradientPickerTargetIdx === null ? currentChapter - 1 : gradientPickerTargetIdx;
            handleSetSlideGradient(idx, gradient);
            setShowGradientPicker(false);
          }}
          onSelectOverlay={overlayId => {
            const idx = gradientPickerTargetIdx === null ? currentChapter - 1 : gradientPickerTargetIdx;
            handleSetSlideOverlay(idx, overlayId);
            setShowGradientPicker(false);
            setShowOverlaySettings(true);
          }}
          onClose={() => setShowGradientPicker(false)}
        />
      )}

      {showOverlaySettings && (
        <OverlaySettingsModal
          settings={presentation.slides[(gradientPickerTargetIdx === null ? currentChapter - 1 : gradientPickerTargetIdx)]?.customOverlaySettings || {}}
          onSave={settings => {
            const idx = gradientPickerTargetIdx === null ? currentChapter - 1 : gradientPickerTargetIdx;
            handleSetOverlaySettings(idx, settings);
            setShowOverlaySettings(false);
          }}
          onClose={() => setShowOverlaySettings(false)}
        />
      )}

      {/* Add Slide Modal */}
      {addSlideModal.visible && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Add New Slide</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Slide Title *
                </label>
                <input
                  type="text"
                  value={newSlideData.title}
                  onChange={(e) => setNewSlideData({ ...newSlideData, title: e.target.value })}
                  placeholder="e.g., Key Concepts, Practice Exercise"
                  className="w-full bg-gray-50 border border-gray-300 rounded-lg p-3 text-gray-900 placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  autoFocus
                  onKeyPress={(e) => {
                    if (e.key === 'Enter' && newSlideData.title.trim() && !e.shiftKey) {
                      handleAddSlideConfirm();
                    }
                  }}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Slide Content (Optional)
                </label>
                <textarea
                  value={newSlideData.content}
                  onChange={(e) => setNewSlideData({ ...newSlideData, content: e.target.value })}
                  placeholder="Add content, key points, or notes for this slide..."
                  rows="4"
                  className="w-full bg-gray-50 border border-gray-300 rounded-lg p-3 text-gray-900 placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 resize-none"
                />
              </div>

              {/* Image Upload Section */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Slide Image (Optional)
                </label>
                
                {!newSlideData.imagePreview ? (
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-400 transition-colors">
                    <input
                      ref={slideImageInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleSlideImageUpload}
                    />
                    <FaUpload className="mx-auto text-3xl text-gray-400 mb-3" />
                    <button
                      type="button"
                      onClick={() => slideImageInputRef.current?.click()}
                      className="text-blue-600 hover:text-blue-700 font-medium text-sm"
                    >
                      Click to upload image
                    </button>
                    <p className="text-xs text-gray-500 mt-2">
                      PNG, JPG, GIF or WEBP (Max 5MB)
                    </p>
                  </div>
                ) : (
                  <div className="relative border-2 border-gray-300 rounded-lg overflow-hidden">
                    <img
                      src={newSlideData.imagePreview}
                      alt="Slide preview"
                      className="w-full h-48 object-cover"
                    />
                    <button
                      onClick={handleRemoveSlideImage}
                      className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white rounded-full p-2 shadow-lg transition-colors"
                      title="Remove image"
                    >
                      <FaTrash className="text-sm" />
                    </button>
                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-3">
                      <p className="text-white text-xs">
                        ✓ Image uploaded - You can resize it in the slide by dragging
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <div className="text-xs text-gray-600 bg-blue-50 border border-blue-200 rounded-lg p-3">
                <strong>💡 Tip:</strong> This slide will be inserted at position {addSlideModal.position + 1}. 
                After adding, you can resize the image by dragging the handle between content and image.
              </div>
            </div>

            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={handleAddSlideCancel}
                className="px-4 py-2 text-sm bg-gray-100 hover:bg-gray-200 border border-gray-300 rounded-lg text-gray-700 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleAddSlideConfirm}
                className="px-4 py-2 text-sm bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors flex items-center space-x-2"
              >
                <FaPlus />
                <span>Add Slide</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Slides in Academic Format */}
      <div className="flex flex-col items-center w-full pt-32 space-y-8">
        {/* Add slide button at the beginning */}
        <button
          className="my-4 flex items-center justify-center space-x-2 px-6 py-3 rounded-full bg-white hover:bg-blue-50 text-gray-700 hover:text-blue-600 shadow-lg border-2 border-gray-200 hover:border-blue-400 focus:outline-none transition-all"
          style={{ zIndex: 10 }}
          onClick={() => handleAddSlideClick(0)}
          aria-label="Add slide at beginning"
        >
          <FaPlus />
          <span className="text-sm font-medium">Add Slide at Beginning</span>
        </button>

        {presentation.slides.map((slide, slideIdx) => (
          <React.Fragment key={slideIdx}>
            {/* Academic Slide Card - Scaled container for 1920x1080 */}
            <div 
              className="relative overflow-visible"
              style={{ 
                width: '1152px', // 1920 * 0.6
                height: '648px'  // 1080 * 0.6
              }}
            >
              <section 
                ref={el => slideRefs.current[slideIdx] = el} 
                data-slide-index={slideIdx}
                className="bg-white rounded-2xl shadow-2xl overflow-hidden border border-gray-200 origin-top-left"
                style={{
                  width: '1920px',
                  height: '1080px',
                  transform: 'scale(0.6)',
                  transformOrigin: 'top left'
                }}
              >
                {renderAcademicSlide(slide, slideIdx)}
              </section>
            </div>

            {/* + button between/after slides */}
            <button
              className="my-4 flex items-center justify-center w-12 h-12 rounded-full bg-white hover:bg-blue-50 text-gray-700 hover:text-blue-600 shadow-lg border-2 border-gray-200 hover:border-blue-400 focus:outline-none transition-all"
              style={{ zIndex: 10 }}
              onClick={() => handleAddSlideClick(slideIdx + 1)}
              aria-label="Add slide here"
            >
              <FaPlus />
            </button>
          </React.Fragment>
        ))}
      </div>

      {/* Color Theme Builder Modal */}
      {showThemeBuilder && (
        <ColorThemeBuilder
          onApplyTheme={handleApplyTheme}
          onClose={() => setShowThemeBuilder(false)}
          currentTheme={currentTheme}
        />
      )}
    </div>
  );
};

export default PresentationViewer;
