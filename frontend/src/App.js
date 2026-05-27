import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import ToastContainer from './components/ToastContainer';
import useToast from './hooks/useToast';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import DashboardPage from './pages/DashboardPage';
import AnalyticsPage from './pages/AnalyticsPage';
import './styles/global.css';

const App = () => {
  const { toasts, addToast, removeToast } = useToast();

  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage addToast={addToast} />} />
          <Route path="/signup" element={<SignupPage addToast={addToast} />} />
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <DashboardPage addToast={addToast} />
            </ProtectedRoute>
          } />
          <Route path="/analytics/:id" element={
            <ProtectedRoute>
              <AnalyticsPage addToast={addToast} />
            </ProtectedRoute>
          } />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <ToastContainer toasts={toasts} removeToast={removeToast} />
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
