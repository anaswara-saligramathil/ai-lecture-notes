import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import './index.css';

// Pages
import Sidebar from './components/Sidebar';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import Upload from './pages/Upload';
import Results from './pages/Results';
import Flashcards from './pages/Flashcards';
import Quiz from './pages/Quiz';
import History from './pages/History';
import Library from './pages/Library';
import Analytics from './pages/Analytics';
import Settings from './pages/Settings';
import { LectureProvider } from './context/LectureContext';

// Background Blob Decorator Component
const BackgroundDecorators = () => (
  <div className="bg-blobs">
    <div className="blob blob-1"></div>
    <div className="blob blob-2"></div>
  </div>
);

// Protected Route Wrapper
const ProtectedRoute = ({ children }) => {
  const { user } = useAuth();
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return (
    <div style={{ display: 'flex', minHeight: '100vh', width: '100%', overflow: 'hidden' }}>
      <Sidebar />
      <div style={{ width: '260px', minWidth: '260px', flexShrink: 0 }} />
      <main style={{ flex: 1, padding: '2rem 0', height: '100vh', overflowY: 'auto', boxSizing: 'border-box' }}>
        {children}
      </main>
    </div>
  );
};

function AppRoutes() {
  const { user } = useAuth();

  return (
    <>
      <BackgroundDecorators />
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={!user ? <Login /> : <Navigate to="/dashboard" />} />
        <Route path="/signup" element={!user ? <Signup /> : <Navigate to="/dashboard" />} />

        {/* Protected Routes */}
        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/upload" element={<ProtectedRoute><Upload /></ProtectedRoute>} />
        <Route path="/lectures" element={<ProtectedRoute><History /></ProtectedRoute>} />
        <Route path="/transcript" element={<ProtectedRoute><Results /></ProtectedRoute>} />
        <Route path="/flashcards" element={<ProtectedRoute><Flashcards /></ProtectedRoute>} />
        <Route path="/quiz" element={<ProtectedRoute><Quiz /></ProtectedRoute>} />
        <Route path="/library" element={<ProtectedRoute><Library /></ProtectedRoute>} />
        <Route path="/analytics" element={<ProtectedRoute><Analytics /></ProtectedRoute>} />
        <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />

        {/* Legacy redirect or extra routes if needed */}
        <Route path="/results" element={<Navigate to="/transcript" replace />} />
        <Route path="/history" element={<Navigate to="/lectures" replace />} />

        {/* Default Route */}
        <Route path="*" element={<Navigate to={user ? "/dashboard" : "/login"} replace />} />
      </Routes>
    </>
  );
}

function App() {
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') || 'dark';
    if (savedTheme === 'light') {
      document.documentElement.classList.add('light-theme');
    } else {
      document.documentElement.classList.remove('light-theme');
    }
  }, []);

  return (
    <AuthProvider>
      <LectureProvider>
        <Router>
          <AppRoutes />
        </Router>
      </LectureProvider>
    </AuthProvider>
  );
}

export default App;
