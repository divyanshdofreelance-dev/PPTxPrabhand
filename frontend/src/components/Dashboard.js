import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import Sidebar from './Sidebar';
import PricingModal from './PricingModal';
import SettingsModal from './SettingsModal';
import AIPresentationGenerator from './AIPresentationGenerator';
import TeacherPresentationWizard from './TeacherPresentationWizard';
import config from '../config';

const Dashboard = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isPricingModalOpen, setIsPricingModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [isAIGeneratorOpen, setIsAIGeneratorOpen] = useState(false);
  const [isTeacherWizardOpen, setIsTeacherWizardOpen] = useState(false);
  const [user] = useState({ name: 'Guest User', email: 'guest@example.com' });
  const [activeWorkspace, setActiveWorkspace] = useState({ _id: null, name: 'Teacher\'s Workspace' }); // Changed to null - will fetch all user's presentations
  const [refreshPresentations, setRefreshPresentations] = useState(false);
  const navigate = useNavigate();

  const handleLogout = useCallback(() => {
    localStorage.removeItem('token');
    navigate('/login');
  }, [navigate]);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const togglePricingModal = () => {
    setIsPricingModalOpen(!isPricingModalOpen);
  };

  const toggleSettingsModal = () => {
    setIsSettingsModalOpen(!isSettingsModalOpen);
  };

  const toggleAIGenerator = () => {
    setIsAIGeneratorOpen(!isAIGeneratorOpen);
  };

  const toggleTeacherWizard = () => {
    setIsTeacherWizardOpen(!isTeacherWizardOpen);
  };

  const handleUpdateWorkspace = async (newName, newLogoFile) => {
    if (!activeWorkspace) return;
    try {
      // NOTE: Logo upload functionality has been temporarily removed
      // and will need to be re-implemented with the new data structure.
      const res = await axios.put(`${config.API_URL}/api/workspaces/${activeWorkspace._id}`, 
        { name: newName },
        { headers: { 'auth-token': localStorage.getItem('token') } }
      );

      setActiveWorkspace(res.data);
      toast.success('Workspace updated successfully!');

    } catch (err) {
      console.error('Failed to update workspace', err);
      toast.error(err.response?.data?.message || 'Could not update workspace.');
    }
  };

  const handlePresentationCreated = (presentation) => {
    // Trigger refresh of presentations in sidebar
    setRefreshPresentations(prev => !prev);
    toast.success(`Presentation "${presentation.title}" created successfully!`);
  };

  const options = [
    {
      icon: '🎓',
      title: 'Teacher Wizard (Recommended)',
      description: 'Step-by-step guided process for teachers. Select grade level, subject, and learning objectives to generate perfectly structured lesson presentations.',
      badge: 'NEW',
      bgColor: 'bg-purple-200',
      onClick: toggleTeacherWizard,
    },
    {
      icon: '⚡',
      title: 'Quick Generate',
      description: 'Use templates or write a custom prompt for fast generation. Perfect for experienced users.',
      bgColor: 'bg-yellow-300',
      onClick: toggleAIGenerator,
    },
  ];

  return (
    <div className="relative flex h-screen bg-gray-50 text-gray-900 overflow-x-hidden">
      {!sidebarOpen && (
        <button 
          onClick={toggleSidebar}
          className="fixed top-4 left-4 z-50 p-3 bg-yellow-400 rounded-lg text-black hover:bg-yellow-500 transition-colors border-2 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px]"
          aria-label="Open sidebar"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      )}
      <Sidebar 
        isOpen={sidebarOpen} 
        toggleSidebar={toggleSidebar} 
        togglePricingModal={togglePricingModal}
        toggleSettingsModal={toggleSettingsModal} 
        user={user} 
        handleLogout={handleLogout}
        workspace={activeWorkspace}
        refreshPresentations={refreshPresentations}
      />
      <main className={`flex-1 flex flex-col items-center justify-center p-10 transition-all duration-300 ${sidebarOpen ? 'ml-72' : 'ml-0'}`}>
        <div className="text-center w-full max-w-5xl">
          {/* Main Heading */}
          <h1 className="text-5xl md:text-6xl font-black text-black mb-4 leading-tight tracking-tight">
            Create a new Presentation
          </h1>
          <p className="text-lg text-gray-600 mb-12 font-medium">Choose your preferred creation method</p>
          
          {/* Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            {options.map((option, index) => (
              <div 
                key={index} 
                className={`${option.bgColor} p-10 rounded-2xl text-left border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[4px] hover:translate-y-[4px] cursor-pointer transition-all relative group`}
                onClick={option.onClick}
              >
                {option.badge && (
                  <span className="absolute top-4 right-4 bg-gradient-to-r from-purple-500 to-pink-500 text-white text-xs font-black px-3 py-1.5 rounded-full border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                    {option.badge}
                  </span>
                )}
                <div className="text-5xl mb-5">
                  {option.icon}
                </div>
                <h3 className="text-2xl font-black text-black mb-3 leading-tight">
                  {option.title}
                </h3>
                <p className="text-sm text-black font-medium leading-relaxed">
                  {option.description}
                </p>
              </div>
            ))}
          </div>
          
          {/* Info Box */}
          <div className="mt-8 p-6 bg-white border-4 border-black rounded-xl shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
            <p className="text-sm text-black font-bold flex items-start">
              <span className="text-2xl mr-3">💡</span>
              <span>
                <strong className="font-black">New to the platform?</strong> Use the Teacher Wizard for a guided experience that creates grade-appropriate presentations with proper learning objectives and educational structure.
              </span>
            </p>
          </div>
        </div>
      </main>
      {isPricingModalOpen && <PricingModal onClose={togglePricingModal} />}
      {isSettingsModalOpen && 
        <SettingsModal 
          onClose={toggleSettingsModal} 
          user={user} 
          workspace={activeWorkspace}
          onUpdateWorkspace={handleUpdateWorkspace}
        />
      }
      {isAIGeneratorOpen && 
        <AIPresentationGenerator 
          workspace={activeWorkspace}
          onClose={toggleAIGenerator}
          onPresentationCreated={handlePresentationCreated}
        />
      }
      {isTeacherWizardOpen && 
        <TeacherPresentationWizard 
          workspace={activeWorkspace}
          onClose={toggleTeacherWizard}
          onPresentationCreated={handlePresentationCreated}
        />
      }
    </div>
  );
};

export default Dashboard; 