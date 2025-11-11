import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { FaMagic, FaSpinner, FaArrowRight, FaChevronDown, FaGripVertical, FaTrash, FaBook, FaEdit, FaFlask, FaPlus, FaLandmark, FaBookOpen, FaGraduationCap, FaPalette } from 'react-icons/fa';
import config from '../config';

const AIPresentationGenerator = ({ workspace, onClose, onPresentationCreated }) => {
  const [topic, setTopic] = useState('');
  const [numSlides, setNumSlides] = useState(''); // User-specified number of slides
  const [collegeName, setCollegeName] = useState(''); // College/Institution name
  const [isGenerating, setIsGenerating] = useState(false);
  const [storyline, setStoryline] = useState(null);
  const [currentStep, setCurrentStep] = useState('input'); // input, generating, storyline
  const [contextMenu, setContextMenu] = useState({ visible: false, x: 0, y: 0, index: null });
  const [selectedCategory, setSelectedCategory] = useState('all');
  const navigate = useNavigate();
  const textareaRef = useRef(null);
  const draggedItem = useRef(null);
  const draggedOverItem = useRef(null);

  // Educational Templates for Teachers
  const educationalTemplates = {
    lessonPlan: [
      {
        title: "📚 General Lesson Plan",
        description: "Comprehensive lesson structure",
        prompt: "Create a lesson plan presentation on [TOPIC] for [GRADE LEVEL] students. Include: learning objectives, introduction/hook, main content sections, interactive activities, assessment methods, and homework/extension activities. Make it engaging and age-appropriate with clear visuals."
      },
      {
        title: "🎯 Standards-Based Lesson",
        description: "Aligned with educational standards",
        prompt: "Create a standards-aligned lesson presentation for [SUBJECT] targeting [SPECIFIC STANDARD/OBJECTIVE] for [GRADE LEVEL]. Include: standard reference, learning goals, vocabulary terms, step-by-step instruction, practice exercises, and formative assessment. Format with bullet points and visual examples."
      },
      {
        title: "🔄 Flipped Classroom Lesson",
        description: "For pre-class learning",
        prompt: "Create a flipped classroom presentation on [TOPIC] for students to review before class. Include: overview video script, key concepts with examples, practice problems with solutions, questions to think about, and preview of in-class activities. Keep it concise and self-explanatory."
      }
    ],
    science: [
      {
        title: "🔬 Science Experiment",
        description: "Lab or demonstration guide",
        prompt: "Create a science experiment presentation on [TOPIC/CONCEPT] for [GRADE LEVEL]. Include: hypothesis, materials needed, safety precautions, step-by-step procedure with diagrams, data collection tables, analysis questions, and real-world applications. Make it visually engaging with illustrations."
      },
      {
        title: "🌍 Scientific Concepts",
        description: "Explain complex topics simply",
        prompt: "Create an educational presentation explaining [SCIENTIFIC CONCEPT] for [GRADE LEVEL] students. Break down complex ideas into simple terms, use analogies and real-world examples, include diagrams and visual representations, add comprehension questions, and connect to everyday life."
      },
      {
        title: "🦴 Biology/Life Science",
        description: "Living organisms and systems",
        prompt: "Create a biology presentation about [TOPIC: cells/human body/ecosystems/etc.] for [GRADE LEVEL]. Include: key vocabulary with definitions, labeled diagrams, interactive questions, fun facts, and connections to health/environment. Use clear visuals and age-appropriate language."
      }
    ],
    math: [
      {
        title: "➕ Math Concept Introduction",
        description: "Introduce new mathematical concepts",
        prompt: "Create a math lesson presentation introducing [MATHEMATICAL CONCEPT] to [GRADE LEVEL] students. Include: real-world context, visual representations, step-by-step examples, practice problems of increasing difficulty, common mistakes to avoid, and word problems. Use colors to highlight important steps."
      },
      {
        title: "📊 Data & Statistics",
        description: "Graphs, charts, and analysis",
        prompt: "Create a presentation teaching [GRADE LEVEL] students about [GRAPHS/STATISTICS/DATA ANALYSIS]. Include: types of representations, when to use each, how to create them, real data examples, interpretation practice, and project ideas. Make it interactive with sample data."
      },
      {
        title: "🎲 Math Game/Activity",
        description: "Gamified math practice",
        prompt: "Create an interactive math game presentation for practicing [SKILL] with [GRADE LEVEL] students. Include: clear rules, example rounds, practice problems presented as challenges, point system, team competition format, and answer key. Make it fun and engaging!"
      }
    ],
    socialStudies: [
      {
        title: "🏛️ Historical Event",
        description: "Explore important history",
        prompt: "Create a presentation about [HISTORICAL EVENT/PERIOD] for [GRADE LEVEL] students. Include: timeline of events, key figures and their roles, causes and effects, primary source excerpts, visual artifacts/images, discussion questions, and modern-day relevance. Make it engaging with storytelling."
      },
      {
        title: "🗺️ Geography Lesson",
        description: "Places, cultures, and maps",
        prompt: "Create a geography presentation about [LOCATION/REGION] for [GRADE LEVEL]. Include: maps with labels, climate and physical features, culture and traditions, economic activities, interesting facts, comparison to students' location, and critical thinking questions."
      },
      {
        title: "🏛️ Government & Civics",
        description: "How government works",
        prompt: "Create a civics lesson on [TOPIC: democracy/branches of government/voting/etc.] for [GRADE LEVEL]. Include: key vocabulary, how the system works, roles and responsibilities, real examples, student connections (school government), and activities to practice concepts."
      }
    ],
    languageArts: [
      {
        title: "📖 Literature Analysis",
        description: "Book or story discussion",
        prompt: "Create a literature presentation analyzing [BOOK/STORY TITLE] for [GRADE LEVEL]. Include: author background, plot summary, character analysis, themes and symbols, literary devices used, discussion questions, and creative response activities. Include quotes and page references."
      },
      {
        title: "✍️ Writing Skills",
        description: "Grammar, composition, essays",
        prompt: "Create a writing instruction presentation on [WRITING SKILL: essays/paragraphs/grammar/etc.] for [GRADE LEVEL]. Include: learning objectives, examples of good and poor writing, step-by-step process, practice exercises, editing checklist, and tips for improvement."
      },
      {
        title: "🗣️ Vocabulary Building",
        description: "Word study and usage",
        prompt: "Create a vocabulary lesson presentation with [NUMBER] new words related to [THEME/TOPIC] for [GRADE LEVEL]. For each word include: definition, part of speech, example sentences, synonyms/antonyms, visual representation or mnemonic, and practice using the word in context."
      }
    ],
    classroom: [
      {
        title: "👪 Parent-Teacher Conference",
        description: "Student progress presentation",
        prompt: "Create a parent-teacher conference presentation for discussing [STUDENT NAME]'s progress in [GRADE/SUBJECT]. Include: academic achievements, areas of strength, growth opportunities, behavioral observations, work samples or data, action plan for support, and questions for parents. Keep it positive and constructive."
      },
      {
        title: "📋 Class Expectations",
        description: "Rules and procedures",
        prompt: "Create a classroom expectations presentation for [GRADE LEVEL] students at the beginning of the school year. Include: classroom rules with visuals, daily procedures, consequence system, reward system, examples of expected behaviors, and a positive classroom community message."
      },
      {
        title: "🎉 Back to School Night",
        description: "Meet the teacher presentation",
        prompt: "Create a back-to-school night presentation for parents of [GRADE LEVEL] students. Include: teacher introduction, classroom tour, curriculum overview, grading policy, communication methods, volunteer opportunities, important dates, and how parents can support learning at home."
      }
    ],
    review: [
      {
        title: "📝 Test Review",
        description: "Exam preparation",
        prompt: "Create a test review presentation for [SUBJECT/TOPIC] exam for [GRADE LEVEL]. Include: key concepts to study, sample questions with answers, common mistakes, study strategies, test-taking tips, practice problems organized by difficulty, and a study guide checklist."
      },
      {
        title: "🎮 Review Game/Quiz",
        description: "Interactive review activity",
        prompt: "Create an interactive review game presentation covering [TOPIC] for [GRADE LEVEL]. Structure it as [JEOPARDY/QUIZ BOWL/TRIVIA FORMAT] with categories, questions of varying difficulty, point values, and answer slides. Include team competition instructions and a scoring system."
      }
    ],
    special: [
      {
        title: "🎨 Arts & Creativity",
        description: "Art, music, drama lessons",
        prompt: "Create a [ART/MUSIC/DRAMA] lesson presentation on [TOPIC] for [GRADE LEVEL]. Include: introduction to concept/technique, famous examples, step-by-step instructions with visuals, practice activities, reflection questions, and project ideas. Make it inspiring and hands-on."
      },
      {
        title: "💪 Health & PE",
        description: "Physical education and wellness",
        prompt: "Create a health/PE presentation about [TOPIC: nutrition/exercise/mental health/safety/etc.] for [GRADE LEVEL]. Include: why it matters, key information with facts, demonstrations or examples, healthy habits to practice, common myths vs. facts, and action steps students can take."
      },
      {
        title: "🌟 SEL - Social Emotional Learning",
        description: "Character and emotions",
        prompt: "Create a social-emotional learning presentation on [TOPIC: empathy/resilience/teamwork/etc.] for [GRADE LEVEL]. Include: what it means, why it's important, real-life scenarios, discussion questions, coping strategies or skills, activities to practice, and positive affirmations."
      }
    ]
  };

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [topic]);

  useEffect(() => {
    const closeMenu = (e) => {
      // Don't close if we are clicking on a context menu action
      if (e.target.closest('.context-menu-action')) {
        return;
      }
      setContextMenu({ visible: false, x: 0, y: 0, index: null });
    };

    if (contextMenu.visible) {
      document.addEventListener('click', closeMenu);
      document.addEventListener('contextmenu', closeMenu);
    }

    return () => {
      document.removeEventListener('click', closeMenu);
      document.removeEventListener('contextmenu', closeMenu);
    };
  }, [contextMenu.visible]);

  const categories = [
    { id: 'all', label: 'All Templates', icon: <FaBook /> },
    { id: 'lessonPlan', label: 'Lesson Plans', icon: <FaEdit /> },
    { id: 'science', label: 'Science', icon: <FaFlask /> },
    { id: 'math', label: 'Mathematics', icon: <FaPlus /> },
    { id: 'socialStudies', label: 'Social Studies', icon: <FaLandmark /> },
    { id: 'languageArts', label: 'Language Arts', icon: <FaBookOpen /> },
    { id: 'classroom', label: 'Classroom Mgmt', icon: <FaGraduationCap /> },
    { id: 'review', label: 'Review & Test Prep', icon: <FaEdit /> },
    { id: 'special', label: 'Special Subjects', icon: <FaPalette /> }
  ];

  const getFilteredTemplates = () => {
    if (selectedCategory === 'all') {
      return Object.entries(educationalTemplates).flatMap(([category, templates]) => 
        templates.map(t => ({ ...t, category }))
      );
    }
    return educationalTemplates[selectedCategory]?.map(t => ({ ...t, category: selectedCategory })) || [];
  };

  const handleTemplateClick = (template) => {
    setTopic(template.prompt);
    toast.success(`Template "${template.title}" loaded! Edit the prompt to customize.`, { duration: 3000 });
  };

  const handleGenerateStoryline = async () => {
    if (!topic.trim()) {
      toast.error('Please enter a topic for your presentation');
      return;
    }

    const token = localStorage.getItem('token');
    if (!token) {
      toast.error('Please login to generate presentations');
      return;
    }

    setIsGenerating(true);
    setCurrentStep('generating');

    try {
      const slideCount = numSlides && parseInt(numSlides) > 0 ? parseInt(numSlides) : null;
      const response = await axios.post(
        `${config.API_URL}/api/presentations/generate-storyline`,
        { topic: topic.trim(), numSlides: slideCount },
        { headers: { 'auth-token': token } }
      );
      // Add college name to storyline if provided
      const storylineWithCollege = {
        ...response.data,
        collegeName: collegeName.trim() || response.data.author
      };
      setStoryline(storylineWithCollege);
      setCurrentStep('storyline');
      toast.success('Storyline generated successfully!');
    } catch (error) {
      console.error('Error generating storyline:', error);
      if (error.response?.status === 401) {
        toast.error('Please login to generate storylines');
      } else {
        toast.error(error.response?.data || 'Failed to generate storyline');
      }
      setCurrentStep('input');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCreatePresentation = async () => {
    if (!storyline || storyline.storyline.length === 0) {
        toast.error("Storyline is empty. Cannot create a presentation.");
        return;
    }
    
    const token = localStorage.getItem('token');
    if (!token) {
      toast.error('Please login to create presentations');
      return;
    }
    
    setIsGenerating(true);
    setCurrentStep('generating');
    toast.loading('Creating your presentation...', { id: 'generating-presentation' });
    
    try {
      const response = await axios.post(
        `${config.API_URL}/api/presentations/generate`,
        {
          storyline: storyline,
          workspaceId: workspace._id
        },
        { headers: { 'auth-token': token } }
      );
      
      // Check if there was a save warning
      if (response.data.warning) {
        toast.error(response.data.warning, { id: 'generating-presentation', duration: 5000 });
        console.error('Save warning:', response.data.warning);
        if (response.data.saveError) {
          console.error('Save error details:', response.data.saveError);
        }
      } else {
        toast.success('Presentation created successfully!', { id: 'generating-presentation' });
      }
      
      if (onPresentationCreated) {
        onPresentationCreated(response.data.presentation);
      }
      onClose();
      
      // Navigate with state to handle temp presentations
      if (response.data.presentation._id.toString().startsWith('temp-')) {
        navigate(`/presentation/${response.data.presentation._id}`, {
          state: { presentationData: response.data.presentation }
        });
      } else {
        navigate(`/presentation/${response.data.presentation._id}`);
      }
      
    } catch (error) {
      console.error('Error creating final presentation:', error);
      if (error.response?.status === 401) {
        toast.error('Please login to create presentations', { id: 'generating-presentation' });
      } else {
        toast.error(error.response?.data || 'Failed to create the final presentation', { id: 'generating-presentation' });
      }
      setCurrentStep('storyline');
    } finally {
        setIsGenerating(false);
    }
  };

  const handleRetry = () => {
    setTopic('');
    setStoryline(null);
    setCurrentStep('input');
  };

  const handleSort = () => {
    const storylineClone = {...storyline};
    const temp = storylineClone.storyline[draggedItem.current];
    storylineClone.storyline[draggedItem.current] = storylineClone.storyline[draggedOverItem.current];
    storylineClone.storyline[draggedOverItem.current] = temp;

    const reorderedStoryline = storylineClone.storyline.map((item, index) => ({
      ...item,
      chapter: index + 1
    }));
    
    setStoryline({ ...storyline, storyline: reorderedStoryline });
    draggedItem.current = null;
    draggedOverItem.current = null;
  };

  const handleContextMenu = (event, index) => {
    event.preventDefault();
    event.stopPropagation(); // Prevent the event from bubbling up to the document
    setContextMenu({
      visible: true,
      x: event.clientX,
      y: event.clientY,
      index: index,
    });
  };

  const handleDeleteChapter = () => {
    if (contextMenu.index === null) return;

    const updatedChapters = storyline.storyline.filter(
      (_, i) => i !== contextMenu.index
    );
    const renumberedChapters = updatedChapters.map((chapter, i) => ({
        ...chapter,
        chapter: i + 1,
    }));

    setStoryline({
      ...storyline,
      storyline: renumberedChapters,
    });

    // Hide the context menu after deletion
    setContextMenu({ visible: false, x: 0, y: 0, index: null });
  };

  if (currentStep === 'generating') {
    return (
      <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
        <div className="bg-[#1C1C1C] p-8 rounded-lg max-w-md w-full mx-4 text-center">
          <div className="flex items-center justify-center mb-4">
            <FaSpinner className="animate-spin text-2xl text-blue-400 mr-3" />
            <span className="text-xl font-semibold">Generating...</span>
          </div>
          <p className="text-gray-400 mb-4">
            Our AI is hard at work. This may take a moment...
          </p>
        </div>
      </div>
    );
  }

  if (currentStep === 'storyline') {
    return (
      <>
        {contextMenu.visible && (
            <div
                style={{ top: contextMenu.y, left: contextMenu.x }}
                className="fixed z-50 bg-[#333] rounded-md shadow-lg py-1 border border-gray-700"
            >
                <button
                    onClick={handleDeleteChapter}
                    className="context-menu-action flex items-center w-full px-4 py-2 text-sm text-red-400 hover:bg-red-500 hover:text-white"
                >
                    <FaTrash className="mr-2 h-4 w-4" />
                    <span>Delete Chapter</span>
                </button>
            </div>
        )}
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-40 p-4">
            <div className="bg-[#1C1C1C] rounded-lg w-full max-w-4xl h-full max-h-[90vh] flex flex-col">
                <div className='p-6'>
                    <button onClick={handleRetry} className="text-sm text-gray-300 hover:text-white">← Back</button>
                </div>
                <div className="flex-grow overflow-y-auto px-10 pb-6">
                    <p className='text-sm text-gray-400'>Storyline</p>
                    <h1 className='text-4xl font-bold mt-2 text-white'>{storyline.title}</h1>
                    <p className='text-lg text-gray-300 mt-2'>{storyline.subtitle}</p>

                    <div className='mt-10 space-y-8'>
                        {storyline.storyline.map((item, index) => (
                            <div 
                              key={item.chapter} 
                              className="flex items-start group"
                              draggable
                              onDragStart={() => (draggedItem.current = index)}
                              onDragEnter={() => (draggedOverItem.current = index)}
                              onDragEnd={handleSort}
                              onDragOver={(e) => e.preventDefault()}
                              onContextMenu={(e) => handleContextMenu(e, index)}
                            >
                                <FaGripVertical className="text-gray-600 mr-4 mt-2 invisible group-hover:visible cursor-grab" />
                                <div className="text-xl font-bold text-gray-500 mr-6">{String(item.chapter).padStart(2, '0')}</div>
                                <div className="flex-grow">
                                    <div className='flex justify-between items-center'>
                                        <h2 className='text-2xl font-semibold text-white'>{item.title}</h2>
                                        <button className='text-sm text-gray-400 flex items-center space-x-2'>
                                            <span>2 col description</span>
                                            <FaChevronDown className='w-3 h-3'/>
                                        </button>
                                    </div>
                                    <p className='mt-2 text-gray-400'>{item.description}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
                <div className="p-6 border-t border-gray-800 bg-[#1C1C1C] flex justify-between items-center">
                    <div>
                        <button className="px-4 py-2 text-sm bg-[#2A2A2A] border border-gray-700 rounded-lg mr-2">Theme</button>
                        <button className="px-4 py-2 text-sm bg-[#2A2A2A] border border-gray-700 rounded-lg">Create skeleton</button>
                    </div>
                    <div className='flex items-center space-x-4'>
                        <span className='text-sm text-green-400'>◆ Storyline created</span>
                        <button onClick={handleRetry} className='text-sm text-gray-300 hover:text-white' disabled={isGenerating}>Retry</button>
                        <button 
                            onClick={handleCreatePresentation} 
                            disabled={isGenerating}
                            className="px-6 py-2 text-sm bg-white text-black font-semibold rounded-lg hover:bg-gray-100 disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center space-x-2 transition-all"
                        >
                            {isGenerating ? (
                                <>
                                    <FaSpinner className="animate-spin" />
                                    <span>Generating...</span>
                                </>
                            ) : (
                                <>
                                    <span>Generate presentation</span>
                                    <span>→</span>
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>
      </>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
      <div className="bg-[#1C1C1C] rounded-lg max-w-6xl w-full mx-4 max-h-[95vh] flex flex-col">
        <div className="flex justify-between items-center p-6 border-b border-gray-800">
          <div>
            <h2 className="text-2xl font-bold">Generate AI Presentation</h2>
            <p className="text-sm text-gray-400 mt-1">Choose a template or write your own prompt</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white text-2xl"
          >
            ✕
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Category Filter */}
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  selectedCategory === category.id
                    ? 'bg-blue-600 text-white'
                    : 'bg-[#2A2A2A] text-gray-300 hover:bg-gray-700'
                }`}
              >
                <span className="mr-2">{category.icon}</span>
                {category.label}
              </button>
            ))}
          </div>

          {/* Educational Templates Grid */}
          <div>
            <h3 className="text-lg font-semibold mb-4 text-gray-200">
              {selectedCategory === 'all' ? 'All Educational Templates' : categories.find(c => c.id === selectedCategory)?.label}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
              {getFilteredTemplates().map((template, index) => (
                <div
                  key={index}
                  onClick={() => handleTemplateClick(template)}
                  className="bg-[#2A2A2A] p-4 rounded-lg border border-gray-700 hover:border-blue-500 cursor-pointer transition-all hover:shadow-lg hover:shadow-blue-500/20 group"
                >
                  <h4 className="font-semibold mb-2 text-white group-hover:text-blue-400 transition-colors">
                    {template.title}
                  </h4>
                  <p className="text-xs text-gray-400 mb-3">{template.description}</p>
                  <div className="flex items-center text-xs text-blue-400">
                    <span>Click to use</span>
                    <FaArrowRight className="ml-2 text-xs" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Custom Prompt Section */}
          <div className="border-t border-gray-700 pt-6">
            <label className="block text-sm font-medium text-gray-300 mb-2">
              📝 Or write your own custom prompt
            </label>
            <textarea
              ref={textareaRef}
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Describe the presentation you want to create... (or select a template above to get started)"
              className="w-full bg-[#2A2A2A] border border-gray-700 rounded-lg p-4 text-white placeholder-gray-400 focus:outline-none focus:border-blue-500 resize-none min-h-[120px]"
              rows="5"
            />
            
            {/* College Name Input */}
            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-300 mb-2">
                🏛️ College/Institution Name (Optional)
              </label>
              <input
                type="text"
                value={collegeName}
                onChange={(e) => setCollegeName(e.target.value)}
                placeholder="e.g., Harvard University, ABC High School"
                className="w-full bg-[#2A2A2A] border border-gray-700 rounded-lg p-3 text-white placeholder-gray-400 focus:outline-none focus:border-blue-500"
              />
              <p className="text-xs text-gray-500 mt-1">
                This will appear on the title slide below your logo
              </p>
            </div>

            {/* Number of Slides Input */}
            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-300 mb-2">
                🔢 Number of Content Slides (Optional)
              </label>
              <input
                type="number"
                min="3"
                max="20"
                value={numSlides}
                onChange={(e) => setNumSlides(e.target.value)}
                placeholder="e.g., 5 (Leave blank for AI to decide)"
                className="w-full bg-[#2A2A2A] border border-gray-700 rounded-lg p-3 text-white placeholder-gray-400 focus:outline-none focus:border-blue-500"
              />
              <p className="text-xs text-gray-500 mt-1">
                Note: Your presentation will have {numSlides && parseInt(numSlides) > 0 ? parseInt(numSlides) + 2 : '7-10'} total slides 
                (Title + Table of Contents + {numSlides && parseInt(numSlides) > 0 ? numSlides : '5-8'} content slides)
              </p>
            </div>
          </div>
          
          <div className="bg-[#2A2A2A] p-4 rounded-lg border border-gray-700">
            <h3 className="font-semibold mb-3 flex items-center text-white">
              <FaMagic className="mr-2 text-blue-400" />
              Academic Presentation Format:
            </h3>
            <ul className="space-y-2 text-sm text-gray-300">
              <li className="flex items-start">
                <span className="text-blue-400 mr-2">1.</span>
                <strong>Title Slide</strong> - Professional cover with title, subtitle, and author/institution
              </li>
              <li className="flex items-start">
                <span className="text-blue-400 mr-2">2.</span>
                <strong>Table of Contents</strong> - Auto-generated from your content
              </li>
              <li className="flex items-start">
                <span className="text-blue-400 mr-2">3.</span>
                <strong>Content Slides</strong> - Well-structured academic content with professional formatting
              </li>
              <li className="flex items-start">
                <span className="text-blue-400 mr-2">✓</span>
                Clean, professional design perfect for lectures and conferences
              </li>
            </ul>
          </div>
        </div>

        {/* Footer with action buttons */}
        <div className="border-t border-gray-800 p-6 bg-[#1C1C1C]">
          <div className="flex justify-between items-center">
            <div className="text-sm text-gray-400">
              💡 Tip: Templates include placeholders in [BRACKETS] - customize them before generating
            </div>
            <div className="flex space-x-4">
              <button
                onClick={onClose}
                className="bg-transparent border border-gray-600 hover:bg-gray-700 text-white px-6 py-3 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleGenerateStoryline}
                disabled={!topic.trim() || isGenerating}
                className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white px-6 py-3 rounded-lg flex items-center space-x-2 transition-colors"
              >
                {isGenerating ? (
                  <>
                    <FaSpinner className="animate-spin" />
                    <span>Generating...</span>
                  </>
                ) : (
                  <>
                    <FaMagic />
                    <span>Generate Presentation</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIPresentationGenerator; 