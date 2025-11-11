import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { FaSpinner, FaArrowRight, FaArrowLeft, FaCheck, FaMagic, FaGripVertical, FaTrash, FaPlus, FaGraduationCap, FaBook, FaBullseye, FaTimes } from 'react-icons/fa';
import config from '../config';

const TeacherPresentationWizard = ({ workspace, onClose, onPresentationCreated }) => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [isGenerating, setIsGenerating] = useState(false);
  const [storyline, setStoryline] = useState(null);
  const [contextMenu, setContextMenu] = useState({ visible: false, x: 0, y: 0, index: null });
  const [addSlideModal, setAddSlideModal] = useState({ visible: false, position: null });
  const [newSlideData, setNewSlideData] = useState({ title: '', description: '' });
  const draggedItem = React.useRef(null);
  const draggedOverItem = React.useRef(null);

  // Form data
  const [formData, setFormData] = useState({
    gradeLevel: '',
    customGrade: '',
    subject: '',
    topic: '',
    collegeName: '', // College/Institution name
    numSlides: '', // Number of content slides
    learningObjectives: [''],
    standards: '',
    additionalContext: '',
    presentationType: 'lesson',
    includeActivities: true,
    includeAssessment: true,
    visualStyle: 'professional'
  });

  const gradeLevels = [
    { value: 'k-2', label: 'Kindergarten - 2nd Grade', age: 'Ages 5-7' },
    { value: '3-5', label: '3rd - 5th Grade', age: 'Ages 8-10' },
    { value: '6-8', label: '6th - 8th Grade (Middle School)', age: 'Ages 11-13' },
    { value: '9-12', label: '9th - 12th Grade (High School)', age: 'Ages 14-18' },
    { value: 'college', label: 'College/University', age: 'Ages 18+' },
    { value: 'custom', label: 'Custom Grade Level', age: '' }
  ];

  const subjects = [
    { value: 'math', label: '➕ Mathematics', icon: '📐' },
    { value: 'science', label: '🔬 Science', icon: '🧪' },
    { value: 'english', label: '📖 English/Language Arts', icon: '✍️' },
    { value: 'history', label: '🏛️ History/Social Studies', icon: '🗺️' },
    { value: 'art', label: '🎨 Arts', icon: '🖼️' },
    { value: 'pe', label: '💪 Physical Education', icon: '⚽' },
    { value: 'music', label: '🎵 Music', icon: '🎹' },
    { value: 'technology', label: '💻 Technology/Computer Science', icon: '🖥️' },
    { value: 'language', label: '🌍 Foreign Language', icon: '🗣️' },
    { value: 'other', label: '📚 Other', icon: '📚' }
  ];

  const presentationTypes = [
    { value: 'lesson', label: 'Full Lesson Plan', description: 'Complete lesson with intro, content, and closure' },
    { value: 'introduction', label: 'Topic Introduction', description: 'Introduce new concept or unit' },
    { value: 'review', label: 'Review Session', description: 'Reinforce previous learning' },
    { value: 'test-prep', label: 'Test Preparation', description: 'Exam review and practice' },
    { value: 'project', label: 'Project Guide', description: 'Step-by-step project instructions' },
    { value: 'concept', label: 'Concept Explanation', description: 'Deep dive into specific concept' }
  ];

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleObjectiveChange = (index, value) => {
    const newObjectives = [...formData.learningObjectives];
    newObjectives[index] = value;
    setFormData(prev => ({ ...prev, learningObjectives: newObjectives }));
  };

  const addObjective = () => {
    setFormData(prev => ({
      ...prev,
      learningObjectives: [...prev.learningObjectives, '']
    }));
  };

  const removeObjective = (index) => {
    if (formData.learningObjectives.length > 1) {
      const newObjectives = formData.learningObjectives.filter((_, i) => i !== index);
      setFormData(prev => ({ ...prev, learningObjectives: newObjectives }));
    }
  };

  const constructPrompt = () => {
    const grade = formData.gradeLevel === 'custom' ? formData.customGrade : 
                  gradeLevels.find(g => g.value === formData.gradeLevel)?.label || '';
    
    const typeInfo = presentationTypes.find(t => t.value === formData.presentationType);
    
    let prompt = `Create a ${typeInfo.label.toLowerCase()} presentation for ${grade} students on the topic: "${formData.topic}"\n\n`;
    
    prompt += `SUBJECT: ${subjects.find(s => s.value === formData.subject)?.label || formData.subject}\n`;
    if (formData.numSlides) {
      prompt += `TARGET SLIDES: Generate ${formData.numSlides} content slides\n`;
    }
    prompt += `\n`;
    
    if (formData.learningObjectives.some(obj => obj.trim())) {
      prompt += `LEARNING OBJECTIVES:\n`;
      formData.learningObjectives.filter(obj => obj.trim()).forEach((obj, i) => {
        prompt += `${i + 1}. ${obj}\n`;
      });
      prompt += `\n`;
    }
    
    if (formData.standards) {
      prompt += `EDUCATIONAL STANDARDS: ${formData.standards}\n\n`;
    }
    
    prompt += `PRESENTATION REQUIREMENTS:\n`;
    prompt += `- Make content age-appropriate for ${grade} students\n`;
    prompt += `- Use clear, engaging language suitable for this age group\n`;
    prompt += `- Include visual descriptions for relevant images\n`;
    
    if (formData.includeActivities) {
      prompt += `- Include interactive activities or discussion prompts\n`;
    }
    
    if (formData.includeAssessment) {
      prompt += `- Include assessment questions or checks for understanding\n`;
    }
    
    if (formData.subject === 'math' || formData.subject === 'science') {
      prompt += `- Use LaTeX notation for mathematical formulas: inline math with $...$ and display math with $$...$$\n`;
    }
    
    if (formData.additionalContext) {
      prompt += `\nADDITIONAL CONTEXT:\n${formData.additionalContext}\n`;
    }
    
    prompt += `\nCreate a well-structured, engaging, and pedagogically sound presentation with 5-8 slides that follows best practices for teaching this grade level.`;
    
    return prompt;
  };

  const handleNext = () => {
    // Validation for each step
    if (currentStep === 1) {
      if (!formData.gradeLevel || (formData.gradeLevel === 'custom' && !formData.customGrade)) {
        toast.error('Please select a grade level');
        return;
      }
    }
    
    if (currentStep === 2) {
      if (!formData.subject || !formData.topic.trim()) {
        toast.error('Please select a subject and enter a topic');
        return;
      }
    }
    
    if (currentStep === 3) {
      if (!formData.learningObjectives.some(obj => obj.trim())) {
        toast.error('Please add at least one learning objective');
        return;
      }
    }
    
    if (currentStep === 4) {
      handleGenerateStoryline();
      return;
    }
    
    setCurrentStep(prev => prev + 1);
  };

  const handleBack = () => {
    setCurrentStep(prev => prev - 1);
  };

  const handleGenerateStoryline = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      toast.error('Please login to generate presentations');
      return;
    }

    setIsGenerating(true);
    setCurrentStep(5); // Move to generating step

    try {
      const prompt = constructPrompt();
      console.log('Generated prompt:', prompt);
      
      const slideCount = formData.numSlides && parseInt(formData.numSlides) > 0 ? parseInt(formData.numSlides) : null;
      
      const response = await axios.post(
        `${config.API_URL}/api/presentations/generate-storyline`,
        { topic: prompt, numSlides: slideCount },
        { headers: { 'auth-token': token } }
      );
      
      // Add college name to storyline if provided
      const storylineWithCollege = {
        ...response.data,
        collegeName: formData.collegeName.trim() || response.data.author
      };
      setStoryline(storylineWithCollege);
      setCurrentStep(6); // Move to storyline review
      toast.success('Storyline generated successfully!');
    } catch (error) {
      console.error('Error generating storyline:', error);
      if (error.response?.status === 401) {
        toast.error('Please login to generate presentations');
      } else {
        toast.error(error.response?.data || 'Failed to generate storyline');
      }
      setCurrentStep(4); // Go back to review step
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
      
      const presentation = response.data.presentation;
      
      // Show warning if it's a temporary presentation (MongoDB issue)
      if (response.data.warning || (presentation._id && presentation._id.toString().startsWith('temp-'))) {
        toast.success('Presentation generated! (Note: Not saved to database - MongoDB connection issue)', { id: 'generating-presentation', duration: 5000 });
      } else {
        toast.success('Presentation generated and saved successfully!', { id: 'generating-presentation' });
      }
      
      if (onPresentationCreated) {
        onPresentationCreated(presentation);
      }
      
      onClose();
      
      // Navigate to presentation (even if temp ID - viewer will handle it)
      navigate(`/presentation/${presentation._id}`, { 
        state: { presentationData: presentation } // Pass data directly for temp presentations
      });
      
    } catch (error) {
      console.error('Error creating final presentation:', error);
      if (error.response?.status === 401) {
        toast.error('Please login to create presentations', { id: 'generating-presentation' });
      } else {
        toast.error(error.response?.data || 'Failed to create the final presentation', { id: 'generating-presentation' });
      }
      setStoryline(null);
      setCurrentStep(4);
    } finally {
        setIsGenerating(false);
    }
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
    event.stopPropagation();
    setContextMenu({
      visible: true,
      x: event.clientX,
      y: event.clientY,
      index: index,
    });
  };

  const handleDeleteChapter = () => {
    if (contextMenu.index === null) return;

    const updatedChapters = storyline.storyline.filter((_, i) => i !== contextMenu.index);
    const renumberedChapters = updatedChapters.map((chapter, i) => ({
      ...chapter,
      chapter: i + 1,
    }));

    setStoryline({
      ...storyline,
      storyline: renumberedChapters,
    });

    setContextMenu({ visible: false, x: 0, y: 0, index: null });
  };

  const handleAddSlideClick = (position) => {
    setAddSlideModal({ visible: true, position });
    setNewSlideData({ title: '', description: '' });
  };

  const handleAddSlideConfirm = () => {
    if (!newSlideData.title.trim()) {
      toast.error('Please enter a slide title');
      return;
    }

    const position = addSlideModal.position;
    const updatedChapters = [...storyline.storyline];
    
    // Insert new slide at the specified position
    const newSlide = {
      chapter: position + 1,
      title: newSlideData.title.trim(),
      description: newSlideData.description.trim() || 'Custom slide added by teacher'
    };
    
    updatedChapters.splice(position, 0, newSlide);
    
    // Renumber all chapters
    const renumberedChapters = updatedChapters.map((chapter, i) => ({
      ...chapter,
      chapter: i + 1,
    }));

    setStoryline({
      ...storyline,
      storyline: renumberedChapters,
    });

    setAddSlideModal({ visible: false, position: null });
    setNewSlideData({ title: '', description: '' });
    toast.success('Slide added successfully!');
  };

  const handleAddSlideCancel = () => {
    setAddSlideModal({ visible: false, position: null });
    setNewSlideData({ title: '', description: '' });
  };

  const handleRetry = () => {
    setStoryline(null);
    setCurrentStep(4);
  };

  // Generating screen
  if (currentStep === 5 && isGenerating) {
    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
        <div className="bg-white p-8 rounded-2xl max-w-md w-full mx-4 text-center border border-gray-200 shadow-2xl">
          <div className="flex items-center justify-center mb-4">
            <FaSpinner className="animate-spin text-2xl text-blue-600 mr-3" />
            <span className="text-xl font-semibold text-gray-900">Creating Your Presentation...</span>
          </div>
          <p className="text-gray-600 mb-4">
            Our AI is generating a grade-appropriate presentation based on your specifications. This may take a moment...
          </p>
          <div className="mt-6 space-y-2 text-sm text-gray-500">
            <p>✓ Analyzing learning objectives</p>
            <p>✓ Structuring content for {gradeLevels.find(g => g.value === formData.gradeLevel)?.label}</p>
            <p>✓ Creating engaging slides</p>
          </div>
        </div>
      </div>
    );
  }

  // Storyline review screen
  if (currentStep === 6 && storyline) {
    return (
      <>
        {contextMenu.visible && (
          <div
            style={{ top: contextMenu.y, left: contextMenu.x }}
            className="fixed z-50 bg-white rounded-xl shadow-2xl py-1 border border-gray-200"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => {
                handleAddSlideClick(contextMenu.index);
                setContextMenu({ visible: false, x: 0, y: 0, index: null });
              }}
              className="context-menu-action flex items-center w-full px-4 py-2 text-sm text-green-600 hover:bg-green-50"
            >
              <FaPlus className="mr-2 h-4 w-4" />
              <span>Add Slide Before</span>
            </button>
            <button
              onClick={() => {
                handleAddSlideClick(contextMenu.index + 1);
                setContextMenu({ visible: false, x: 0, y: 0, index: null });
              }}
              className="context-menu-action flex items-center w-full px-4 py-2 text-sm text-blue-600 hover:bg-blue-50"
            >
              <FaPlus className="mr-2 h-4 w-4" />
              <span>Add Slide After</span>
            </button>
            <div className="border-t border-gray-200 my-1"></div>
            <button
              onClick={handleDeleteChapter}
              className="context-menu-action flex items-center w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50"
            >
              <FaTrash className="mr-2 h-4 w-4" />
              <span>Delete Chapter</span>
            </button>
          </div>
        )}

        {/* Add Slide Modal */}
        {addSlideModal.visible && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl max-w-lg w-full p-6 border border-gray-200 shadow-2xl">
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
                    placeholder="e.g., Practice Exercise, Group Activity"
                    className="w-full bg-white border border-gray-300 rounded-xl p-3 text-gray-900 placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                    autoFocus
                    onKeyPress={(e) => {
                      if (e.key === 'Enter' && newSlideData.title.trim()) {
                        handleAddSlideConfirm();
                      }
                    }}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Slide Description (Optional)
                  </label>
                  <textarea
                    value={newSlideData.description}
                    onChange={(e) => setNewSlideData({ ...newSlideData, description: e.target.value })}
                    placeholder="Brief description of what this slide should cover..."
                    rows="3"
                    className="w-full bg-white border border-gray-300 rounded-xl p-3 text-gray-900 placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 resize-none"
                  />
                </div>

                <div className="text-xs text-blue-700 bg-blue-50 border border-blue-200 rounded-xl p-3">
                  <strong>Tip:</strong> This slide will be inserted at position {addSlideModal.position + 1}. 
                  You can reorder it later by dragging.
                </div>
              </div>

              <div className="flex justify-end space-x-3 mt-6">
                <button
                  onClick={handleAddSlideCancel}
                  className="px-4 py-2 text-sm bg-gray-100 border border-gray-300 rounded-xl hover:bg-gray-200 text-gray-700 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddSlideConfirm}
                  className="px-4 py-2 text-sm bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition-colors flex items-center space-x-2 shadow-lg"
                >
                  <FaPlus />
                  <span>Add Slide</span>
                </button>
              </div>
            </div>
          </div>
        )}

        <div 
          className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-40 p-4"
          onClick={() => {
            if (contextMenu.visible) {
              setContextMenu({ visible: false, x: 0, y: 0, index: null });
            }
          }}
        >
          <div className="bg-white rounded-2xl w-full max-w-4xl h-full max-h-[90vh] flex flex-col border border-gray-200 shadow-2xl">
            <div className='p-6'>
              <button onClick={handleRetry} className="text-sm text-gray-600 hover:text-gray-900 font-medium">← Back to Review</button>
            </div>
            <div className="flex-grow overflow-y-auto px-10 pb-6">
              <p className='text-sm text-gray-500 font-medium'>Storyline</p>
              <h1 className='text-4xl font-bold mt-2 text-gray-900'>{storyline.title}</h1>
              <p className='text-lg text-gray-600 mt-2'>{storyline.subtitle}</p>

              {/* Grade and Subject Info */}
              <div className="flex gap-3 mt-4">
                <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
                  {formData.gradeLevel === 'custom' ? formData.customGrade : gradeLevels.find(g => g.value === formData.gradeLevel)?.label}
                </span>
                <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm font-medium">
                  {subjects.find(s => s.value === formData.subject)?.label}
                </span>
                {formData.numSlides && (
                  <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium">
                    {formData.numSlides} content slides
                  </span>
                )}
              </div>

              <div className='mt-10 space-y-2'>
                {/* Add slide button at the beginning */}
                <div className="flex justify-center py-2 group">
                  <button
                    onClick={() => handleAddSlideClick(0)}
                    className="flex items-center space-x-2 px-4 py-2 text-sm text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-xl border border-dashed border-gray-300 hover:border-blue-400 transition-all opacity-0 group-hover:opacity-100"
                  >
                    <FaPlus className="text-xs" />
                    <span>Add slide at beginning</span>
                  </button>
                </div>

                {storyline.storyline.map((item, index) => (
                  <React.Fragment key={item.chapter}>
                    <div 
                      className="flex items-start group relative py-4"
                      draggable
                      onDragStart={() => (draggedItem.current = index)}
                      onDragEnter={() => (draggedOverItem.current = index)}
                      onDragEnd={handleSort}
                      onDragOver={(e) => e.preventDefault()}
                      onContextMenu={(e) => handleContextMenu(e, index)}
                    >
                      <FaGripVertical className="text-gray-400 mr-4 mt-2 invisible group-hover:visible cursor-grab" />
                      <div className="text-xl font-bold text-gray-400 mr-6">{String(item.chapter).padStart(2, '0')}</div>
                      <div className="flex-grow">
                        <div className='flex justify-between items-center'>
                          <h2 className='text-2xl font-semibold text-gray-900'>{item.title}</h2>
                        </div>
                        <p className='mt-2 text-gray-600'>{item.description}</p>
                      </div>
                    </div>

                    {/* Add slide button between chapters */}
                    <div className="flex justify-center py-2 group">
                      <button
                        onClick={() => handleAddSlideClick(index + 1)}
                        className="flex items-center space-x-2 px-4 py-2 text-sm text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-xl border border-dashed border-gray-300 hover:border-blue-400 transition-all opacity-0 group-hover:opacity-100"
                      >
                        <FaPlus className="text-xs" />
                        <span>Add slide here</span>
                      </button>
                    </div>
                  </React.Fragment>
                ))}
              </div>
            </div>
            <div className="p-6 border-t border-gray-200 bg-white flex justify-between items-center rounded-b-2xl">
              <div>
                <button className="px-4 py-2 text-sm bg-gray-100 border border-gray-300 rounded-xl hover:bg-gray-200 text-gray-700 transition-colors">Theme</button>
              </div>
              <div className='flex items-center space-x-4'>
                <span className='text-sm text-green-600 font-medium'>◆ Storyline created</span>
                <button onClick={handleRetry} className='text-sm text-gray-600 hover:text-gray-900 font-medium' disabled={isGenerating}>Retry</button>
                <button 
                  onClick={handleCreatePresentation} 
                  disabled={isGenerating}
                  className="px-6 py-2 text-sm bg-black text-white font-semibold rounded-xl hover:bg-gray-800 disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center space-x-2 transition-all shadow-lg"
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

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-semibold mb-2">What grade level are you teaching?</h3>
              <p className="text-sm text-gray-400 mb-6">
                This helps us adjust the vocabulary, complexity, and teaching approach
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {gradeLevels.map((grade) => (
                <div
                  key={grade.value}
                  onClick={() => handleInputChange('gradeLevel', grade.value)}
                  className={`p-5 rounded-xl border-2 cursor-pointer transition-all ${
                    formData.gradeLevel === grade.value
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-300 bg-white hover:border-gray-400'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-semibold text-gray-900">{grade.label}</h4>
                      {grade.age && <p className="text-sm text-gray-600 mt-1">{grade.age}</p>}
                    </div>
                    {formData.gradeLevel === grade.value && (
                      <FaCheck className="text-blue-600 text-xl" />
                    )}
                  </div>
                </div>
              ))}
            </div>

            {formData.gradeLevel === 'custom' && (
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Specify Grade Level or Age Range
                </label>
                <input
                  type="text"
                  value={formData.customGrade}
                  onChange={(e) => handleInputChange('customGrade', e.target.value)}
                  placeholder="e.g., 7th Grade, Ages 12-13, Adult Learners"
                  className="w-full bg-white border border-gray-300 rounded-xl p-3 text-gray-900 placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
            )}
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-semibold mb-2 text-gray-900">What subject and topic?</h3>
              <p className="text-sm text-gray-600 mb-6">
                Tell us about the subject area and specific topic you're teaching
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">Subject Area</label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {subjects.map((subject) => (
                  <div
                    key={subject.value}
                    onClick={() => handleInputChange('subject', subject.value)}
                    className={`p-4 rounded-xl border-2 cursor-pointer transition-all text-center ${
                      formData.subject === subject.value
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-300 bg-white hover:border-gray-400'
                    }`}
                  >
                    <div className="text-2xl mb-2">{subject.icon}</div>
                    <div className="text-sm font-medium text-gray-900">{subject.label.split(' ').slice(1).join(' ')}</div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Topic or Lesson Title
              </label>
              <input
                type="text"
                value={formData.topic}
                onChange={(e) => handleInputChange('topic', e.target.value)}
                placeholder="e.g., Introduction to Fractions, The Water Cycle, Romeo and Juliet Act 1"
                className="w-full bg-white border border-gray-300 rounded-xl p-3 text-gray-900 placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                🏛️ School/Institution Name (Optional)
              </label>
              <input
                type="text"
                value={formData.collegeName}
                onChange={(e) => handleInputChange('collegeName', e.target.value)}
                placeholder="e.g., Lincoln High School, Springfield Elementary"
                className="w-full bg-white border border-gray-300 rounded-xl p-3 text-gray-900 placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
              />
              <p className="text-xs text-gray-500 mt-1">
                This will appear on the title slide below your school logo
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Presentation Type
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {presentationTypes.map((type) => (
                  <div
                    key={type.value}
                    onClick={() => handleInputChange('presentationType', type.value)}
                    className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                      formData.presentationType === type.value
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-300 bg-white hover:border-gray-400'
                    }`}
                  >
                    <h4 className="font-semibold text-gray-900">{type.label}</h4>
                    <p className="text-xs text-gray-600 mt-1">{type.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-semibold mb-2 text-gray-900">Learning Objectives & Goals</h3>
              <p className="text-sm text-gray-600 mb-6">
                What should students know or be able to do after this lesson?
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Learning Objectives (Students will...)
              </label>
              <div className="space-y-3">
                {formData.learningObjectives.map((objective, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={objective}
                      onChange={(e) => handleObjectiveChange(index, e.target.value)}
                      placeholder={`Objective ${index + 1}: e.g., Understand the concept of equivalent fractions`}
                      className="flex-1 bg-white border border-gray-300 rounded-xl p-3 text-gray-900 placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                    />
                    {formData.learningObjectives.length > 1 && (
                      <button
                        onClick={() => removeObjective(index)}
                        className="p-3 text-red-500 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                      >
                        <FaTrash />
                      </button>
                    )}
                  </div>
                ))}
              </div>
              <button
                onClick={addObjective}
                className="mt-3 text-sm text-blue-600 hover:text-blue-700 font-medium"
              >
                + Add Another Objective
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  🔢 Number of Content Slides (Optional)
                </label>
                <input
                  type="number"
                  value={formData.numSlides}
                  onChange={(e) => handleInputChange('numSlides', e.target.value)}
                  min="3"
                  max="20"
                  placeholder="Leave blank for AI to decide"
                  className="w-full bg-white border border-gray-300 rounded-xl p-3 text-gray-900 placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Total slides = {formData.numSlides && parseInt(formData.numSlides) > 0 ? parseInt(formData.numSlides) + 2 : '7-10'} (Title + TOC + Content)
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Standards (Optional)
                </label>
                <input
                  type="text"
                  value={formData.standards}
                  onChange={(e) => handleInputChange('standards', e.target.value)}
                  placeholder="e.g., CCSS.MATH.4.NF.A.1"
                  className="w-full bg-white border border-gray-300 rounded-xl p-3 text-gray-900 placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
            </div>

            <div className="space-y-3">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.includeActivities}
                  onChange={(e) => handleInputChange('includeActivities', e.target.checked)}
                  className="w-5 h-5 rounded border-gray-300 bg-white text-blue-600 focus:ring-blue-500"
                />
                <span className="text-gray-700">Include interactive activities and discussion prompts</span>
              </label>

              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.includeAssessment}
                  onChange={(e) => handleInputChange('includeAssessment', e.target.checked)}
                  className="w-5 h-5 rounded border-gray-300 bg-white text-blue-600 focus:ring-blue-500"
                />
                <span className="text-gray-700">Include assessment questions and checks for understanding</span>
              </label>
            </div>
          </div>
        );

      case 4:
        const prompt = constructPrompt();
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-semibold mb-2 text-gray-900">Review & Generate</h3>
              <p className="text-sm text-gray-600 mb-6">
                Review your presentation details and generate your custom presentation
              </p>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
                <h4 className="text-sm font-semibold text-gray-600 mb-2">GRADE LEVEL</h4>
                <p className="text-gray-900 font-medium">
                  {formData.gradeLevel === 'custom' ? formData.customGrade : gradeLevels.find(g => g.value === formData.gradeLevel)?.label}
                </p>
              </div>

              <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
                <h4 className="text-sm font-semibold text-gray-600 mb-2">SUBJECT & TYPE</h4>
                <p className="text-gray-900 font-medium">{subjects.find(s => s.value === formData.subject)?.label}</p>
                <p className="text-sm text-gray-600 mt-1">
                  {presentationTypes.find(t => t.value === formData.presentationType)?.label}
                </p>
              </div>

              <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 md:col-span-2">
                <h4 className="text-sm font-semibold text-gray-600 mb-2">TOPIC</h4>
                <p className="text-gray-900 font-medium">{formData.topic}</p>
              </div>

              <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 md:col-span-2">
                <h4 className="text-sm font-semibold text-gray-600 mb-2">LEARNING OBJECTIVES</h4>
                <ul className="space-y-1">
                  {formData.learningObjectives.filter(obj => obj.trim()).map((obj, i) => (
                    <li key={i} className="text-gray-900 text-sm">• {obj}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Additional Context */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Additional Context (Optional)
              </label>
              <textarea
                value={formData.additionalContext}
                onChange={(e) => handleInputChange('additionalContext', e.target.value)}
                placeholder="Any specific requirements, prior knowledge students have, or special considerations..."
                rows="4"
                className="w-full bg-white border border-gray-300 rounded-xl p-3 text-gray-900 placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 resize-none"
              />
            </div>

            {/* Generated Prompt Preview */}
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
              <h4 className="text-sm font-semibold text-blue-700 mb-2 flex items-center">
                <FaMagic className="mr-2" />
                AI Prompt Preview
              </h4>
              <div className="text-xs text-gray-700 max-h-48 overflow-y-auto whitespace-pre-wrap font-mono bg-white p-3 rounded-lg border border-gray-200">
                {prompt}
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  const steps = [
    { number: 1, label: 'Grade Level', icon: <FaGraduationCap /> },
    { number: 2, label: 'Subject & Topic', icon: <FaBook /> },
    { number: 3, label: 'Objectives', icon: <FaBullseye /> },
    { number: 4, label: 'Review', icon: <FaCheck /> }
  ];

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-4xl w-full mx-4 max-h-[95vh] flex flex-col border border-gray-200 shadow-2xl">
        {/* Header */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                <FaGraduationCap className="text-blue-600" />
                Teacher Presentation Wizard
              </h2>
              <p className="text-sm text-gray-600 mt-1">
                Create grade-appropriate presentations in 4 easy steps
              </p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 text-2xl"
            >
              <FaTimes />
            </button>
          </div>

          {/* Progress Steps */}
          <div className="flex items-center justify-between">
            {steps.map((step, index) => (
              <React.Fragment key={step.number}>
                <div className="flex flex-col items-center">
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center text-lg font-semibold transition-all ${
                      currentStep >= step.number
                        ? 'bg-blue-600 text-white shadow-lg'
                        : 'bg-gray-200 text-gray-500'
                    }`}
                  >
                    {currentStep > step.number ? <FaCheck /> : step.icon}
                  </div>
                  <span className={`text-xs mt-2 font-medium ${currentStep >= step.number ? 'text-gray-900' : 'text-gray-500'}`}>
                    {step.label}
                  </span>
                </div>
                {index < steps.length - 1 && (
                  <div
                    className={`flex-1 h-1 mx-2 rounded transition-all ${
                      currentStep > step.number ? 'bg-blue-600' : 'bg-gray-200'
                    }`}
                  />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {renderStepContent()}
        </div>

        {/* Footer */}
        <div className="border-t border-gray-200 p-6 bg-white rounded-b-2xl">
          <div className="flex justify-between items-center">
            <div>
              {currentStep > 1 && currentStep <= 4 && (
                <button
                  onClick={handleBack}
                  className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors font-medium"
                >
                  <FaArrowLeft />
                  <span>Back</span>
                </button>
              )}
            </div>
            <div className="flex space-x-4">
              <button
                onClick={onClose}
                className="bg-white border border-gray-300 hover:bg-gray-100 text-gray-700 px-6 py-3 rounded-xl transition-colors font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleNext}
                disabled={isGenerating}
                className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white px-6 py-3 rounded-xl flex items-center space-x-2 transition-colors font-medium shadow-lg"
              >
                {currentStep === 4 ? (
                  <>
                    <FaMagic />
                    <span>Generate Presentation</span>
                  </>
                ) : (
                  <>
                    <span>Next</span>
                    <FaArrowRight />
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

export default TeacherPresentationWizard;


