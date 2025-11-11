const router = require('express').Router();
const rateLimit = require('express-rate-limit');
const verify = require('./verifyToken');
const Presentation = require('../models/Presentation');
const Workspace = require('../models/Workspace');
const aiService = require('../services/aiService');

console.log('✅ Presentations route loaded');

// Stricter rate limit for expensive AI endpoints
const aiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: parseInt(process.env.AI_RATE_LIMIT_MAX) || 5,
  message: 'Too many AI generation requests. Please wait 15 minutes before trying again.',
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(429).send('Rate limit exceeded. AI generation is limited to 5 requests per 15 minutes to prevent abuse.');
  }
});

// GET /api/presentations?workspaceId=... - Get all presentations for a workspace
router.get('/', verify, async (req, res) => {
    try {
        console.log('📂 GET /api/presentations - User:', req.user._id);
        const { workspaceId } = req.query;
        
        if (!workspaceId) {
            // If no workspace specified, return all presentations for this user
            const presentations = await Presentation.find({ 
                userId: req.user._id 
            }).sort({ updatedAt: -1 });
            console.log(`✅ Found ${presentations.length} presentations for user`);
            return res.send(presentations);
        }

        // Get presentations for specific workspace AND this user
        const workspace = await Workspace.findById(workspaceId);
        if (!workspace) return res.status(404).send('Workspace not found.');

        // Check if user is a member of the workspace
        if (!workspace.members.includes(req.user._id) && workspace.owner.toString() !== req.user._id) {
            return res.status(403).send('Access denied.');
        }

        const presentations = await Presentation.find({ 
            workspace: workspaceId,
            userId: req.user._id // Only show user's own presentations
        }).sort({ updatedAt: -1 });
        
        console.log(`✅ Found ${presentations.length} presentations for user in workspace`);
        res.send(presentations);
    } catch (err) {
        console.error('Error fetching presentations:', err);
        res.status(500).send('Server Error');
    }
});

// GET /api/presentations/:id - Get a single presentation by ID
router.get('/:id', verify, async (req, res) => {
    try {
        const presentation = await Presentation.findById(req.params.id);
        if (!presentation) return res.status(404).send('Presentation not found.');

        // Verify ownership - users can only view their own presentations
        if (presentation.userId && presentation.userId.toString() !== req.user._id) {
            return res.status(403).send('Access denied. You can only view your own presentations.');
        }

        res.json(presentation);
    } catch (err) {
        console.error('Error fetching presentation:', err);
        res.status(500).send('Server Error');
    }
});

// POST /api/presentations - Create a new presentation
router.post('/', verify, async (req, res) => {
    const { title, workspaceId } = req.body;

    try {
        const workspace = await Workspace.findById(workspaceId);
        if (!workspace) return res.status(404).send('Workspace not found.');

        if (!workspace.members.includes(req.user._id) && workspace.owner.toString() !== req.user._id) {
            return res.status(403).send('Access denied. You must be a member of the workspace to create a presentation.');
        }
        
        const newPresentation = new Presentation({
            title,
            workspace: workspaceId
        });

        const savedPresentation = await newPresentation.save();
        res.status(201).send(savedPresentation);
    } catch (err) {
        res.status(400).send(err);
    }
});

// POST /api/presentations/generate-storyline - Generate a presentation storyline
router.post('/generate-storyline', aiLimiter, verify, async (req, res) => {
    const { topic, numSlides } = req.body;

    // Input validation
    if (!topic || typeof topic !== 'string') {
        return res.status(400).send('Valid topic is required.');
    }
    
    if (topic.trim().length < 3) {
        return res.status(400).send('Topic must be at least 3 characters.');
    }
    
    if (topic.length > 2000) {
        return res.status(400).send('Topic is too long (maximum 2000 characters).');
    }
    
    if (numSlides !== null && numSlides !== undefined) {
        const slides = parseInt(numSlides);
        if (isNaN(slides) || slides < 3 || slides > 20) {
            return res.status(400).send('Number of slides must be between 3 and 20.');
        }
    }

    try {
        console.log('📝 Generating storyline for user:', req.user._id);
        const storyline = await aiService.generateStoryline(topic, numSlides);
        
        if (!storyline.title || !storyline.storyline) {
            return res.status(500).send('Invalid AI storyline response format.');
        }

        res.status(200).json(storyline);

    } catch (err) {
        console.error('Error generating storyline:', err);
        res.status(500).send(`Failed to generate storyline: ${err.message}`);
    }
});

// POST /api/presentations/generate - Generate presentation with AI
router.post('/generate', aiLimiter, verify, async (req, res) => {
    const { storyline, workspaceId } = req.body;

    // Input validation
    if (!storyline || typeof storyline !== 'object') {
        return res.status(400).send('Valid storyline is required.');
    }
    
    if (!storyline.title || !storyline.storyline || !Array.isArray(storyline.storyline)) {
        return res.status(400).send('Invalid storyline structure.');
    }
    
    if (storyline.storyline.length > 20) {
        return res.status(400).send('Too many chapters (maximum 20).');
    }

    try {
        console.log('🎨 Generating presentation for user:', req.user._id);
        
        // Generate AI content
        const aiResponse = await aiService.generatePresentation(storyline);
        
        if (!aiResponse.slides || !Array.isArray(aiResponse.slides)) {
            return res.status(500).send('Invalid AI response format.');
        }

        // Check if workspaceId is valid MongoDB ObjectId
        const mongoose = require('mongoose');
        let validWorkspaceId = null;
        
        if (workspaceId && mongoose.Types.ObjectId.isValid(workspaceId) && workspaceId.length === 24) {
            validWorkspaceId = workspaceId;
        }

        // Create academic presentation structure
        const allSlides = [];
        
        // Slide 1: Title Slide
        allSlides.push({
            title: storyline.title,
            subtitle: storyline.subtitle || '',
            author: storyline.author || '',
            collegeName: storyline.collegeName || storyline.author || '',
            slideType: 'title',
            content: '',
            blocks: []
        });
        
        // Slide 2+: Table of Contents (split if too many items)
        // Maximum items per TOC slide to prevent overflow
        const MAX_TOC_ITEMS_PER_SLIDE = 6;
        const allTocItems = aiResponse.slides.map((slide) => slide.title);
        
        // Split TOC into multiple slides if needed
        if (allTocItems.length > MAX_TOC_ITEMS_PER_SLIDE) {
            // Calculate number of TOC slides needed
            const numTocSlides = Math.ceil(allTocItems.length / MAX_TOC_ITEMS_PER_SLIDE);
            
            for (let i = 0; i < numTocSlides; i++) {
                const startIdx = i * MAX_TOC_ITEMS_PER_SLIDE;
                const endIdx = Math.min(startIdx + MAX_TOC_ITEMS_PER_SLIDE, allTocItems.length);
                const tocSliceItems = allTocItems.slice(startIdx, endIdx);
                
                allSlides.push({
                    title: numTocSlides > 1 ? `Table of Contents - Part ${i + 1}` : 'Table of Contents',
                    content: tocSliceItems.join('\n'),
                    slideType: 'toc',
                    tocStartNumber: startIdx + 1, // For proper numbering (1-6, 7-12, etc.)
                    blocks: []
                });
            }
        } else {
            // Single TOC slide
            allSlides.push({
                title: 'Table of Contents',
                content: allTocItems.join('\n'),
                slideType: 'toc',
                tocStartNumber: 1,
                blocks: []
            });
        }
        
        // Slides 3+: Content Slides from AI
        aiResponse.slides.forEach(slide => {
            allSlides.push({
                title: slide.title,
                content: slide.bullets ? slide.bullets.join('\n') : '',
                notes: '',
                slideType: 'content',
                blocks: []
            });
        });

        // Create presentation document
        const newPresentation = new Presentation({
            title: storyline.title,
            subtitle: storyline.subtitle || '',
            author: storyline.author || '',
            collegeName: storyline.collegeName || storyline.author || '',
            userId: req.user._id, // Save the user who created this presentation
            workspace: validWorkspaceId, // Only use if valid, otherwise null
            slides: allSlides
        });

        // Save to MongoDB
        try {
            const savedPresentation = await newPresentation.save();
            console.log('✅ Presentation saved to MongoDB:', savedPresentation._id);
            res.status(201).json({
                presentation: savedPresentation,
                aiContent: aiResponse
            });
        } catch (saveError) {
            // If MongoDB save fails, log error and return temp presentation
            console.error('❌ MongoDB save failed:', saveError.message);
            
            // Return presentation with temp ID but inform client
            res.status(201).json({
                presentation: {
                    _id: 'temp-' + Date.now(),
                    title: storyline.title,
                    subtitle: storyline.subtitle || '',
                    author: storyline.author || '',
                    collegeName: storyline.collegeName || storyline.author || '',
                    workspace: validWorkspaceId,
                    slides: allSlides,
                    createdAt: new Date(),
                    updatedAt: new Date()
                },
                aiContent: aiResponse,
                warning: 'Presentation generated but not saved to database. Please check your connection.',
                saveError: saveError.message
            });
        }

    } catch (err) {
        console.error('Error generating presentation:', err);
        res.status(500).send(`Failed to generate presentation: ${err.message}`);
    }
});

// POST /api/presentations/:id/generate-slide - Generate additional slide content
router.post('/:id/generate-slide', verify, async (req, res) => {
    const { id } = req.params;
    const { topic, slideType } = req.body;

    if (!topic) {
        return res.status(400).send('Topic is required.');
    }

    try {
        const presentation = await Presentation.findById(id);
        if (!presentation) return res.status(404).send('Presentation not found.');

        // Check if user has access to this presentation
        const workspace = await Workspace.findById(presentation.workspace);
        if (!workspace.members.includes(req.user._id) && workspace.owner.toString() !== req.user._id) {
            return res.status(403).send('Access denied.');
        }

        // Generate slide content using AI
        const aiResponse = await aiService.generateSlideContent(topic, slideType);
        
        res.json({
            slideContent: aiResponse,
            slideType: slideType
        });

    } catch (err) {
        console.error('Error generating slide content:', err);
        res.status(500).send(`Failed to generate slide content: ${err.message}`);
    }
});

// PUT /api/presentations/:id - Update presentation
router.put('/:id', verify, async (req, res) => {
    const { id } = req.params;
    const updateData = req.body;

    try {
        const presentation = await Presentation.findById(id);
        if (!presentation) return res.status(404).send('Presentation not found.');

        // Verify ownership - users can only update their own presentations
        if (presentation.userId && presentation.userId.toString() !== req.user._id) {
            return res.status(403).send('Access denied. You can only edit your own presentations.');
        }

        // Update all allowed fields
        const allowedFields = [
            'title', 'subtitle', 'author', 'collegeName', 'logo', 
            'slides', 'theme'
        ];
        
        allowedFields.forEach(field => {
            if (updateData[field] !== undefined) {
                presentation[field] = updateData[field];
            }
        });

        const updatedPresentation = await presentation.save();
        console.log('✅ Presentation updated:', id);
        res.json(updatedPresentation);

    } catch (err) {
        console.error('Error updating presentation:', err);
        res.status(400).send(`Failed to update presentation: ${err.message}`);
    }
});

// DELETE /api/presentations/:id - Delete presentation
router.delete('/:id', verify, async (req, res) => {
    const { id } = req.params;

    try {
        const presentation = await Presentation.findById(id);
        if (!presentation) return res.status(404).send('Presentation not found.');

        // Check if user owns this presentation
        if (presentation.userId && presentation.userId.toString() !== req.user._id.toString()) {
            return res.status(403).send('Access denied. You can only delete your own presentations.');
        }

        // If presentation has a workspace, also check workspace permissions
        if (presentation.workspace) {
            const workspace = await Workspace.findById(presentation.workspace);
            if (workspace && !workspace.members.includes(req.user._id) && workspace.owner.toString() !== req.user._id) {
                return res.status(403).send('Access denied.');
            }
        }

        await Presentation.findByIdAndDelete(id);
        console.log(`🗑️ Presentation deleted: ${id} by user: ${req.user._id}`);
        res.json({ message: 'Presentation deleted successfully' });

    } catch (err) {
        console.error('Error deleting presentation:', err);
        res.status(500).send('Server Error');
    }
});

module.exports = router; 