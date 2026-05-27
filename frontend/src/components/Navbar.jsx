import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { BookOpen, LogOut, Menu, X, LayoutDashboard, PlusCircle, User } from 'lucide-react';
import './Navbar.css';

const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setIsOpen(false);
    navigate('/');
  };

  return (
    <nav className="navbar-container glass-panel">
      <div className="navbar-content">
        {/* Brand Logo */}
        <Link to="/" className="brand-logo" onClick={() => setIsOpen(false)}>
          <div className="logo-icon">
            <BookOpen size={24} />
          </div>
          <span className="brand-name">Blog<span>Glow</span></span>
        </Link>

        {/* Desktop Menu */}
        <div className="desktop-menu">
          <Link to="/" className="nav-link">Home</Link>
          {isAuthenticated ? (
            <>
              <Link to="/create" className="nav-link nav-btn-create">
                <PlusCircle size={18} />
                <span>Write</span>
              </Link>
              <Link to="/dashboard" className="nav-link">
                <LayoutDashboard size={18} />
                <span>Dashboard</span>
              </Link>
              <div className="user-profile-menu">
                <img src={user?.avatar} alt={user?.username} className="user-nav-avatar" />
                <span className="user-nav-name">{user?.username}</span>
                <button onClick={handleLogout} className="logout-btn" title="Sign Out">
                  <LogOut size={18} />
                </button>
              </div>
            </>
          ) : (
            <div className="auth-links">
              <Link to="/login" className="nav-link">Log In</Link>
              <Link to="/register" className="btn btn-primary auth-btn-signup">Sign Up</Link>
            </div>
          )}
        </div>

        {/* Mobile Toggle Button */}
        <button className="mobile-toggle" onClick={() => setIsOpen(!isOpen)} aria-label="Toggle menu">
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Drawer Menu */}
      {isOpen && (
        <div className="mobile-drawer animate-fade-in glass-panel">
          <div className="mobile-drawer-links">
            <Link to="/" className="mobile-nav-link" onClick={() => setIsOpen(false)}>Home</Link>
            {isAuthenticated ? (
              <>
                <div className="mobile-user-info">
                  <img src={user?.avatar} alt={user?.username} className="user-drawer-avatar" />
                  <div className="user-drawer-meta">
                    <span className="user-drawer-name">{user?.username}</span>
                    <span className="user-drawer-email">{user?.email}</span>
                  </div>
                </div>
                <Link to="/create" className="mobile-nav-link mobile-btn-create" onClick={() => setIsOpen(false)}>
                  <PlusCircle size={18} />
                  <span>Write Post</span>
                </Link>
                <Link to="/dashboard" className="mobile-nav-link" onClick={() => setIsOpen(false)}>
                  <LayoutDashboard size={18} />
                  <span>Dashboard</span>
                </Link>
                <button onClick={handleLogout} className="mobile-nav-link mobile-logout-btn">
                  <LogOut size={18} />
                  <span>Sign Out</span>
                </button>
              </>
            ) : (
              <div className="mobile-auth-links">
                <Link to="/login" className="mobile-nav-link" onClick={() => setIsOpen(false)}>Log In</Link>
                <Link to="/register" className="btn btn-primary mobile-signup-btn" onClick={() => setIsOpen(false)}>Sign Up</Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
