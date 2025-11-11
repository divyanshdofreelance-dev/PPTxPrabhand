import React, { useState, useEffect } from 'react';
import { Book, Settings, ChevronLeft, LogOut, Check, Trash2, ChevronDown } from 'react-feather';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import config from '../config';

const Sidebar = ({ isOpen, toggleSidebar, togglePricingModal, toggleSettingsModal, user, handleLogout, workspace, refreshPresentations }) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [invitations, setInvitations] = useState([]);
  const [presentations, setPresentations] = useState([]);
  const navigate = useNavigate();

  const fetchInvitations = async () => {
    try {
      const res = await axios.get(`${config.API_URL}/api/invitations`, {
        headers: { 'auth-token': localStorage.getItem('token') }
      });
      setInvitations(res.data);
    } catch (error) {
      console.error('Failed to fetch invitations', error);
    }
  };

  const fetchPresentations = React.useCallback(async () => {
    if (!workspace) {
      console.log('No workspace available');
      return;
    }
    
    const token = localStorage.getItem('token');
    if (!token) {
      console.log('⚠️ No auth token - user must login to see presentations');
      setPresentations([]);
      return;
    }
    
    try {
      // If workspace._id is null or invalid, fetch all presentations for user (no workspaceId param)
      const url = (workspace._id && workspace._id !== 'guest-workspace') 
        ? `${config.API_URL}/api/presentations?workspaceId=${workspace._id}`
        : `${config.API_URL}/api/presentations`; // No workspaceId - returns all user's presentations
      
      console.log('📂 Fetching presentations from:', url);
      const res = await axios.get(url, {
        headers: { 'auth-token': token }
      });
      console.log('✅ Fetched presentations:', res.data.length);
      setPresentations(res.data);
    } catch (error) {
      console.error('❌ Failed to fetch presentations:', error);
      if (error.response?.status === 401) {
        console.log('⚠️ Unauthorized - token may be invalid');
        toast.error('Please login to view your presentations');
      } else if (error.response?.status !== 404) {
        console.warn('Error details:', error.response?.data || error.message);
      }
      setPresentations([]); // Set to empty array on error
    }
  }, [workspace]);

  useEffect(() => {
    if(user) {
        fetchInvitations();
    }
    if (workspace) {
        fetchPresentations();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, workspace]);

  // Listen for refresh requests from parent component
  useEffect(() => {
    if (refreshPresentations) {
      fetchPresentations();
    }
  }, [refreshPresentations, fetchPresentations]);
  
  // Also refresh presentations when window regains focus (user comes back from editing)
  useEffect(() => {
    const handleFocus = () => {
      console.log('🔄 Window focused - refreshing presentations');
      fetchPresentations();
    };
    
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [fetchPresentations]);

  const handleAcceptInvite = async (id) => {
    try {
      await axios.post(`${config.API_URL}/api/invitations/${id}/accept`, {}, {
        headers: { 'auth-token': localStorage.getItem('token') }
      });
      toast.success('Invitation accepted!');
      window.location.reload(); // Reload to get new workspace list
    } catch (error) {
      toast.error('Failed to accept invitation.');
    }
  };

  const handleDeclineInvite = async (id) => {
    // This is a new function for declining, which we can add later
    toast('Decline functionality not implemented yet.');
  };

  // Removed unused handleAddWorkspace function

  const getInitials = (user) => {
    if (!user) return 'U';
    if (user.firstName && user.lastName) {
      return `${user.firstName[0]}${user.lastName[0]}`.toUpperCase();
    }
    if (user.name) {
      const nameParts = user.name.split(' ');
      if (nameParts.length >= 2) {
        return `${nameParts[0][0]}${nameParts[1][0]}`.toUpperCase();
      }
      return user.name.substring(0, 2).toUpperCase();
    }
    return 'GU';
  };

  const handleDeletePresentation = async (presentationId) => {
    if (!window.confirm('Are you sure you want to delete this presentation?')) return;
    try {
      await axios.delete(`${config.API_URL}/api/presentations/${presentationId}`, {
        headers: { 'auth-token': localStorage.getItem('token') }
      });
      toast.success('Presentation deleted!');
      setPresentations(prev => prev.filter(p => p._id !== presentationId));
    } catch (error) {
      console.error('Delete error:', error);
      const errorMessage = error.response?.data || 'Failed to delete presentation.';
      toast.error(errorMessage);
    }
  };

  if (!workspace) return null;

  return (
    <div className={`fixed top-0 left-0 h-full bg-white text-gray-900 flex flex-col justify-between z-40 w-72 transition-transform duration-300 ease-in-out border-r-4 border-black shadow-[8px_0px_0px_0px_rgba(0,0,0,1)] ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
      <div>
        {/* Header */}
        <div className="p-4 flex items-center justify-between border-b-4 border-black h-[73px] bg-yellow-400">
          <div className="relative w-full flex items-center justify-between">
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="flex-grow flex items-center text-left p-2 rounded-lg hover:bg-yellow-500 transition-colors"
            >
              <div className="flex items-center">
                  {workspace.logoUrl ? (
                    <img src={workspace.logoUrl} alt="Workspace Logo" className="w-8 h-8 rounded-lg mr-3 border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]" />
                  ) : (
                    <div className="w-8 h-8 bg-black rounded-lg mr-3 flex items-center justify-center text-sm font-black text-yellow-400 border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">{getInitials(user)}</div>
                  )}
                  <div>
                    <span className="font-black text-sm whitespace-nowrap text-black">{workspace.name}</span>
                    <span className="text-xs text-black font-bold block text-left">Pro plan</span>
                  </div>
              </div>
              <ChevronDown className="text-black ml-auto" size={18} strokeWidth={3} />
            </button>
            <button onClick={toggleSidebar} className="p-2 ml-2 rounded-lg hover:bg-yellow-500 text-black transition-colors">
              <ChevronLeft size={18} strokeWidth={3} />
            </button>
            {dropdownOpen && (
              <div className="absolute top-full mt-2 w-full bg-white rounded-xl border-4 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] z-10 p-2 overflow-hidden">
                <div className="flex items-center justify-between p-3 rounded-lg bg-yellow-400 cursor-default mb-2 border-2 border-black">
                  <div className="flex items-center">
                      {workspace.logoUrl ? (
                        <img src={workspace.logoUrl} alt="Workspace Logo" className="w-6 h-6 rounded-md mr-3 border-2 border-black" />
                      ) : (
                        <div className="w-6 h-6 bg-black rounded-md mr-3 flex items-center justify-center text-sm font-black text-yellow-400">{getInitials(user)}</div>
                      )}
                      <span className="whitespace-nowrap text-black font-bold">{workspace.name}</span>
                  </div>
                  <Check className="text-black" size={16} strokeWidth={3} />
                </div>
                {/* Invitations */}
                {invitations.length > 0 && (
                  <>
                    <div className="border-t-2 border-black my-2"></div>
                    <h4 className="px-2 py-1 text-xs text-black font-black uppercase tracking-wider">Invitations</h4>
                    {invitations.map(invite => (
                      <div key={invite._id} className="p-3 rounded-lg bg-gray-50 border-2 border-black mb-2">
                        <p className="text-sm text-black font-bold">
                          Join <span className="font-black">{invite.workspace.name}</span>
                        </p>
                        <p className="text-xs text-gray-600 mt-1 font-medium">
                          Invited by {invite.sender.firstName} {invite.sender.lastName}
                        </p>
                        <div className="flex items-center justify-end space-x-2 mt-3">
                          <button onClick={() => handleDeclineInvite(invite._id)} className="text-xs px-3 py-1.5 rounded-lg bg-white border-2 border-black hover:bg-gray-100 text-black font-bold shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[1px] hover:translate-y-[1px] transition-all">Decline</button>
                          <button onClick={() => handleAcceptInvite(invite._id)} className="text-xs px-3 py-1.5 rounded-lg bg-purple-500 border-2 border-black hover:bg-purple-600 text-white font-bold shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[1px] hover:translate-y-[1px] transition-all">Accept</button>
                        </div>
                      </div>
                    ))}
                  </>
                )}
                <div className="border-t-2 border-black my-2"></div>
                <button onClick={handleLogout} className="w-full flex items-center p-3 rounded-lg hover:bg-yellow-400 text-black text-left font-bold transition-colors">
                  <LogOut className="mr-3 text-black" size={18} strokeWidth={2.5} />
                  <span>Logout</span>
                </button>
              </div>
            )}
          </div>
        </div>
        
        {/* Navigation */}
        <nav className="flex-grow p-4 space-y-2 overflow-y-auto max-h-[calc(100vh-200px)]">
            {presentations.map(presentation => (
                <div
                  key={presentation._id}
                  className="flex items-center p-3 text-sm rounded-lg text-black bg-white border-2 border-black hover:bg-yellow-400 hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[-2px] hover:translate-y-[-2px] group cursor-pointer transition-all font-bold"
                  onClick={e => {
                    // Only navigate if not clicking the delete button
                    if (e.target.closest('button')) return;
                    navigate(`/presentation/${presentation._id}`);
                  }}
                >
                    <Book className="mr-3 text-black flex-shrink-0" size={16} strokeWidth={2.5} />
                    <span className="flex-1 truncate">{presentation.title}</span>
                    <button
                      className="ml-2 text-black hover:text-red-600 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0"
                      title="Delete presentation"
                      onClick={e => { e.stopPropagation(); handleDeletePresentation(presentation._id); }}
                    >
                      <Trash2 size={14} strokeWidth={2.5} />
                    </button>
                </div>
            ))}
        </nav>
      </div>

      {/* Footer */}
      <div className="p-4 space-y-2 border-t-4 border-black bg-gray-50">
        <button onClick={toggleSettingsModal} className="w-full flex items-center p-3 rounded-lg bg-white border-2 border-black hover:bg-yellow-400 hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[-2px] hover:translate-y-[-2px] text-sm text-black text-left font-bold transition-all">
          <Settings className="mr-3 text-black" size={18} strokeWidth={2.5} />
          <span>Settings</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar; 