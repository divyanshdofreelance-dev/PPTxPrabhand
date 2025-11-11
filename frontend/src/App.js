import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import ModernLandingPage from './components/ModernLandingPage';
import SignUp from './components/SignUp';
import Login from './components/Login';
import Account from './components/Account';
import Dashboard from './components/Dashboard';
import PresentationViewer from './components/PresentationViewer';
import ProtectedRoute from './components/ProtectedRoute';
import { Toaster } from 'react-hot-toast';
import './App.css';

function App() {
  return (
    <Router>
      <Toaster />
      <Routes>
        <Route path="/" element={<ModernLandingPage />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/login" element={<Login />} />
        <Route path="/account" element={
          <ProtectedRoute>
            <Account />
          </ProtectedRoute>
        } />
        <Route path="/dashboard" element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        } />
        <Route path="/presentation/:id" element={
          <ProtectedRoute>
            <PresentationViewer />
          </ProtectedRoute>
        } />
      </Routes>
    </Router>
  );
}

export default App;
