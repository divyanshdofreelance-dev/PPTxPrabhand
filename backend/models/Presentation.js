const mongoose = require('mongoose');

const presentationSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true
    },
    subtitle: {
        type: String,
        default: ''
    },
    author: {
        type: String,
        default: ''
    },
    collegeName: {
        type: String,
        default: ''
    },
    logo: {
        type: String, // Base64 or URL to logo image
        default: ''
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: false // Allow null for guest users (temporary)
    },
    workspace: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Workspace',
        required: false // Allow null for guest users
    },
    theme: {
        type: mongoose.Schema.Types.Mixed, // Store complete theme object
        default: null
    },
    slides: [{
        title: String,
        subtitle: String,
        author: String,
        content: String,
        notes: String,
        slideType: {
            type: String,
            enum: ['title', 'toc', 'content', 'section', 'cover'],
            default: 'content'
        },
        tocStartNumber: {
            type: Number,
            default: 1 // Starting number for TOC items (for multi-page TOC)
        },
        image: String, // Base64 image data or URL for content slides
        imageWidth: {
            type: Number,
            default: 50 // Percentage width of image
        },
        collegeName: String, // For title slides
        customGradient: String, // Custom background gradient
        customOverlay: String, // Custom overlay pattern
        customOverlaySettings: {
            type: mongoose.Schema.Types.Mixed,
            default: {}
        },
        blocks: [{
            type: {
                type: String,
                default: 'text'
            },
            content: String,
            x: Number,
            y: Number
        }],
        mediaReferences: [{
            type: {
                type: String,
                enum: ['image', 'video', 'diagram'],
                required: true
            },
            searchTerm: String, // What to search for
            description: String, // Description of the media
            suggestedSource: String, // Suggested source (e.g., "Wikimedia Commons", "YouTube")
            url: String, // Optional: direct URL if available
            citation: String, // How to cite this media
            position: {
                type: String,
                enum: ['inline', 'side', 'full'],
                default: 'side'
            }
        }]
    }]
}, { timestamps: true });

module.exports = mongoose.model('Presentation', presentationSchema); 