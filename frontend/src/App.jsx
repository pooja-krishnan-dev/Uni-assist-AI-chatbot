import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import { GraduationCap, Home as HomeIcon, MessageSquare, Settings, LogOut } from 'lucide-react';
import Home from './Home';
import Chat from './Chat';
import Admin from './Admin';
import Login from './Login';
import CollegeDetail from './CollegeDetail';
import ChatWidget from './ChatWidget';
import ScrollToTop from './ScrollToTop';

function Navbar({ user, onLogout }) {
  const location = useLocation();
  return (
    <nav className="navbar">
      <Link to="/" className="nav-brand">
        <GraduationCap size={24} />
        <span className="nav-brand-text">CollegeHub India</span>
      </Link>
      <div className="nav-links-bar">
        <Link to="/" className={`nav-link-item ${location.pathname === '/' ? 'active' : ''}`}>
          <HomeIcon size={16} /> Home
        </Link>
        <Link to="/chat" className={`nav-link-item ${location.pathname === '/chat' ? 'active' : ''}`}>
          <MessageSquare size={16} /> Chat
        </Link>
        <Link to="/admin" className={`nav-link-item ${location.pathname === '/admin' ? 'active' : ''}`}>
          <Settings size={16} /> Admin
        </Link>
      </div>
      <div className="nav-user-section">
        <div className="nav-avatar">{user?.name?.charAt(0)?.toUpperCase() || 'U'}</div>
        <span className="nav-username">{user?.name || 'User'}</span>
        <button className="nav-logout-btn" onClick={onLogout} title="Log out">
          <LogOut size={16} />
        </button>
      </div>
    </nav>
  );
}

function App() {
  const [token, setToken] = useState(() => localStorage.getItem('uniassist_token'));
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('uniassist_user');
    return stored ? JSON.parse(stored) : null;
  });

  const handleLogin = (newToken, newUser) => {
    setToken(newToken);
    setUser(newUser);
    localStorage.setItem('uniassist_token', newToken);
    localStorage.setItem('uniassist_user', JSON.stringify(newUser));
  };

  const handleLogout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('uniassist_token');
    localStorage.removeItem('uniassist_user');
  };

  if (!token) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <BrowserRouter>
      <div className="app-layout">
        <Navbar user={user} onLogout={handleLogout} />
        <div className="main-page-content">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/chat" element={<Chat />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="/college/:id" element={<CollegeDetail />} />
          </Routes>
        </div>
        <ChatWidget />
        <ScrollToTop />
      </div>
    </BrowserRouter>
  );
}

export default App;
