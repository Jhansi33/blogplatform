import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { PenTool, Image, Tag, FileText, ArrowLeft, Eye, Edit3, Save } from 'lucide-react';
import './BlogEditor.css';

const CreateBlog = () => {
  const { token, isAuthenticated } = useAuth();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [coverImage, setCoverImage] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  
  const [activeTab, setActiveTab] = useState('edit'); // 'edit' or 'preview'
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const navigate = useNavigate();

  // Route protection
  if (!isAuthenticated) {
    return (
      <div className="editor-error-state glass-panel animate-fade-in">
        <h3>Unauthenticated Access</h3>
        <p>Please log in to write new stories on the platform.</p>
        <Link to="/login" className="btn btn-primary">Log In</Link>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!title.trim() || !content.trim()) {
      setError('Please provide a title and content for your article.');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/posts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          title: title.trim(),
          content: content.trim(),
          coverImage: coverImage.trim(),
          tags: tagsInput
        })
      });

      const data = await response.json();

      if (data.success) {
        navigate(`/posts/${data.post._id}`);
      } else {
        setError(data.message || 'Failed to publish the post');
        setLoading(false);
      }
    } catch (err) {
      console.error('Publish article error:', err);
      setError('Server connection failed. Could not publish.');
      setLoading(false);
    }
  };

  const getCleanTagsArray = () => {
    return tagsInput
      .split(',')
      .map(t => t.trim().toLowerCase())
      .filter(t => t);
  };

  // Preview Cover image styling fallback
  const getDynamicGradient = (str) => {
    let hash = 0;
    const fallback = str || 'default';
    for (let i = 0; i < fallback.length; i++) {
      hash = fallback.charCodeAt(i) + ((hash << 5) - hash);
    }
    const hue1 = Math.abs(hash % 360);
    const hue2 = (hue1 + 100) % 360;
    return `linear-gradient(135deg, hsl(${hue1}, 75%, 35%) 0%, hsl(${hue2}, 85%, 45%) 100%)`;
  };

  return (
    <div className="blog-editor-page animate-fade-in">
      <Link to="/" className="back-btn">
        <ArrowLeft size={16} />
        <span>Back to stories</span>
      </Link>

      <div className="editor-container">
        <div className="editor-card glass-panel">
          {/* Header */}
          <div className="editor-header">
            <div className="editor-icon-badge">
              <PenTool size={20} />
            </div>
            <div>
              <h2>Create New Story</h2>
              <p>Craft your ideas into beautiful readable posts.</p>
            </div>
          </div>

          {/* Form Tabs Control */}
          <div className="editor-tabs">
            <button
              type="button"
              className={`editor-tab-btn ${activeTab === 'edit' ? 'active' : ''}`}
              onClick={() => setActiveTab('edit')}
            >
              <Edit3 size={16} />
              <span>Compose</span>
            </button>
            <button
              type="button"
              className={`editor-tab-btn ${activeTab === 'preview' ? 'active' : ''}`}
              onClick={() => setActiveTab('preview')}
            >
              <Eye size={16} />
              <span>Live Preview</span>
            </button>
          </div>

          {error && <div className="alert alert-danger editor-alert">{error}</div>}

          {/* Form Composer Tab */}
          {activeTab === 'edit' && (
            <form onSubmit={handleSubmit} className="editor-form">
              <div className="form-group">
                <label className="form-label" htmlFor="title">Article Title</label>
                <input
                  type="text"
                  id="title"
                  className="form-input"
                  placeholder="e.g. Master React Portals in 5 Minutes"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  maxLength={150}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="coverImage">Cover Image URL (Optional)</label>
                <div className="input-icon-wrapper">
                  <Image size={18} className="input-icon" />
                  <input
                    type="url"
                    id="coverImage"
                    className="form-input auth-input"
                    placeholder="https://images.unsplash.com/photo-12345"
                    value={coverImage}
                    onChange={(e) => setCoverImage(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="tags">Tags (Comma-separated)</label>
                <div className="input-icon-wrapper">
                  <Tag size={18} className="input-icon" />
                  <input
                    type="text"
                    id="tags"
                    className="form-input auth-input"
                    placeholder="e.g. react, tutorial, design"
                    value={tagsInput}
                    onChange={(e) => setTagsInput(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="content">Content</label>
                <div className="textarea-wrapper">
                  <FileText size={18} className="textarea-icon" />
                  <textarea
                    id="content"
                    className="form-input form-textarea editor-textarea"
                    placeholder="Write your beautiful content here. Standard spacing creates readable paragraph layouts automatically..."
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    required
                  />
                </div>
              </div>

              <button type="submit" className="btn btn-primary editor-submit-btn" disabled={loading}>
                <Save size={16} />
                <span>{loading ? 'Publishing...' : 'Publish Article'}</span>
              </button>
            </form>
          )}

          {/* Real-time Live Preview Tab */}
          {activeTab === 'preview' && (
            <div className="editor-live-preview animate-fade-in">
              <div className="preview-tags">
                {getCleanTagsArray().length > 0 ? (
                  getCleanTagsArray().map(tag => (
                    <span key={tag} className="details-tag-badge">#{tag}</span>
                  ))
                ) : (
                  <span className="preview-placeholder-text">#notags</span>
                )}
              </div>
              
              <h1 className="preview-title">{title || 'Untitled Article'}</h1>
              
              <div className="preview-cover-container">
                {coverImage ? (
                  <img src={coverImage} alt="Preview Cover" className="preview-cover-img" onError={(e) => { e.target.src = 'https://placehold.co/800x400/131b2e/f8fafc?text=Invalid+Image+URL'; }} />
                ) : (
                  <div className="preview-cover-gradient" style={{ background: getDynamicGradient(title) }}>
                    <span>{title || 'Your Gradient Title Cover'}</span>
                  </div>
                )}
              </div>

              <div className="preview-body">
                {content ? (
                  content.split('\n\n').map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))
                ) : (
                  <p className="preview-placeholder-text font-italic">Start typing content in the Compose tab to see it render live...</p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CreateBlog;
