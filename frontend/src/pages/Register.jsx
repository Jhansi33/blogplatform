import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserPlus, Mail, Lock, User, AlertCircle, ArrowRight, Check } from 'lucide-react';
import './Auth.css';

const Register = () => {
  const { register } = useAuth();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  // Preset Avatars for custom selection (gorgeous initials with custom colors)
  const presets = [
    { name: 'Aurora', url: 'https://api.dicebear.com/7.x/initials/svg?seed=Aurora&radius=50&backgroundColor=6366f1' },
    { name: 'Cosmo', url: 'https://api.dicebear.com/7.x/initials/svg?seed=Cosmo&radius=50&backgroundColor=a855f7' },
    { name: 'Sunset', url: 'https://api.dicebear.com/7.x/initials/svg?seed=Sunset&radius=50&backgroundColor=ec4899' },
    { name: 'Ocean', url: 'https://api.dicebear.com/7.x/initials/svg?seed=Ocean&radius=50&backgroundColor=3b82f6' },
    { name: 'Forest', url: 'https://api.dicebear.com/7.x/initials/svg?seed=Forest&radius=50&backgroundColor=10b981' },
    { name: 'Amber', url: 'https://api.dicebear.com/7.x/initials/svg?seed=Amber&radius=50&backgroundColor=f59e0b' }
  ];

  const [selectedAvatar, setSelectedAvatar] = useState(presets[0].url);
  const [customAvatar, setCustomAvatar] = useState('');
  const [showCustomAvatarInput, setShowCustomAvatarInput] = useState(false);
  
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Pre-validation
    if (!username || !email || !password || !confirmPassword) {
      setError('Please fill in all fields.');
      return;
    }

    if (username.length < 3) {
      setError('Username must be at least 3 characters.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);

    // Finalize avatar URL (either custom or selected preset)
    const avatarUrl = showCustomAvatarInput && customAvatar.trim() 
      ? customAvatar.trim() 
      : selectedAvatar;

    try {
      const result = await register(username, email, password, avatarUrl);
      if (result.success) {
        navigate('/dashboard');
      } else {
        setError(result.message || 'Registration failed. Try a different email/username.');
      }
    } catch (err) {
      setError('An unexpected connection error occurred.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page-container animate-fade-in">
      <div className="auth-card glass-panel register-card">
        {/* Header */}
        <div className="auth-header">
          <div className="auth-logo-icon">
            <UserPlus size={24} />
          </div>
          <h2>Create Account</h2>
          <p>Join the community to start publishing and commenting.</p>
        </div>

        {error && (
          <div className="alert alert-danger auth-alert">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label className="form-label" htmlFor="username">Username</label>
            <div className="input-icon-wrapper">
              <User size={18} className="input-icon" />
              <input
                type="text"
                id="username"
                className="form-input auth-input"
                placeholder="developer_jane"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="email">Email Address</label>
            <div className="input-icon-wrapper">
              <Mail size={18} className="input-icon" />
              <input
                type="email"
                id="email"
                className="form-input auth-input"
                placeholder="jane@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          {/* Selectable Avatar Section */}
          <div className="form-group">
            <label className="form-label">Select Profile Icon</label>
            <div className="presets-grid">
              {presets.map((p) => {
                const isSelected = !showCustomAvatarInput && selectedAvatar === p.url;
                return (
                  <button
                    key={p.name}
                    type="button"
                    className={`preset-avatar-btn ${isSelected ? 'active' : ''}`}
                    onClick={() => {
                      setSelectedAvatar(p.url);
                      setShowCustomAvatarInput(false);
                    }}
                    title={p.name}
                  >
                    <img src={p.url} alt={p.name} className="preset-avatar-img" />
                    {isSelected && <div className="active-badge"><Check size={10} /></div>}
                  </button>
                );
              })}
            </div>
            
            <div className="custom-avatar-toggle">
              <button
                type="button"
                className="toggle-custom-btn"
                onClick={() => setShowCustomAvatarInput(!showCustomAvatarInput)}
              >
                {showCustomAvatarInput ? 'Use standard avatar preset' : 'Or use a custom image URL'}
              </button>
            </div>

            {showCustomAvatarInput && (
              <input
                type="url"
                className="form-input auth-input animate-fade-in"
                placeholder="https://example.com/avatar.jpg"
                value={customAvatar}
                onChange={(e) => setCustomAvatar(e.target.value)}
              />
            )}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="password">Password</label>
            <div className="input-icon-wrapper">
              <Lock size={18} className="input-icon" />
              <input
                type="password"
                id="password"
                className="form-input auth-input"
                placeholder="Min 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="confirmPassword">Confirm Password</label>
            <div className="input-icon-wrapper">
              <Lock size={18} className="input-icon" />
              <input
                type="password"
                id="confirmPassword"
                className="form-input auth-input"
                placeholder="Confirm password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary auth-submit-btn" disabled={loading}>
            {loading ? 'Creating Account...' : (
              <>
                <span>Sign Up</span>
                <ArrowRight size={16} />
              </>
            )}
          </button>
        </form>

        <div className="auth-footer">
          <p>Already have an account? <Link to="/login">Sign In</Link></p>
        </div>
      </div>
    </div>
  );
};

export default Register;
