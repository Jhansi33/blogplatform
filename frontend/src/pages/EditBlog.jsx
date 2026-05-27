import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { PenTool, Image, Tag, FileText, ArrowLeft, Eye, Edit3, Save } from 'lucide-react';
import './BlogEditor.css';

const EditBlog = () => {
  const { id } = useParams();
  const { user, token, isAuthenticated } = useAuth();
  
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [coverImage, setCoverImage] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  
  const [postAuthorId, setPostAuthorId] = useState('');
  const [activeTab, setActiveTab] = useState('edit');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  
  const navigate = useNavigate();

  // Load existing article data
  useEffect(() => {
    const fetchPost = async () => {
      try {
        const response = await fetch(`/api/posts/${id}`);
        const data = await response.json();

        if (data.success) {
          setTitle(data.post.title);
          setContent(data.post.content);
          setCoverImage(data.post.coverImage || '');
          setTagsInput(data.post.tags ? data.post.tags.join(', ') : '');
          setPostAuthorId(data.post.author?._id);
        } else {
          setError(data.message || 'Article not found');
        }
      } catch (err) {
        console.error('Fetch post for edit failed:', err);
        setError('Connection failure. Unable to retrieve post details for editing.');
      } finally {
        setLoading(false);
      }
    };

    if (isAuthenticated) {
      fetchPost();
    }
  }, [id, isAuthenticated]);

  // Route protection
  if (!isAuthenticated) {
    return (
      <div className="editor-error-state glass-panel animate-fade-in">
        <h3>Unauthenticated Access</h3>
        <p>Please log in to edit articles on the platform.</p>
        <Link to="/login" className="btn btn-primary">Log In</Link>
      </div>
    );
  }

  // Access control check
  if (!loading && postAuthorId && user && postAuthorId !== user.id) {
    return (
      <div className="editor-error-state glass-panel animate-fade-in">
        <h3>Access Denied</h3>
        <p>You are not authorized to edit this article. You can only edit your own posts.</p>
        <Link to="/" className="btn btn-primary">Return Home</Link>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!title.trim() || !content.trim()) {
      setError('Please provide a title and content.');
      return;
    }

    setSaving(true);

    try {
      const response = await fetch(`/api/posts/${id}`, {
        method: 'PUT',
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
        navigate(`/posts/${id}`);
      } else {
        setError(data.message || 'Failed to update the article');
        setSaving(false);
      }
    } catch (err) {
      console.error('Update post error:', err);
      setError('Server connection error. Failed to save.');
      setSaving(false);
    }
  };

  const getCleanTagsArray = () => {
    return tagsInput
      .split(',')
      .map(t => t.trim().toLowerCase())
      .filter(t => t);
  };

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

  if (loading) {
    return (
      <div className="blog-details-loading">
        <div className="loading-spinner"></div>
        <p>Retrieving article configurations...</p>
      </div>
    );
  }

  return (
    <div className="blog-editor-page animate-fade-in">
      <Link to={`/posts/${id}`} className="back-btn">
        <ArrowLeft size={16} />
        <span>Cancel and return</span>
      </Link>

      <div className="editor-container">
        <div className="editor-card glass-panel">
          {/* Header */}
          <div className="editor-header">
            <div className="editor-icon-badge">
              <PenTool size={20} />
            </div>
            <div>
              <h2>Edit Article</h2>
              <p>Refine your explanations, fix spelling, or update graphics.</p>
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
                  placeholder="Article title"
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
                    placeholder="https://images.unsplash.com/... "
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
                    placeholder="react, code, styling"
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
                    placeholder="Write content..."
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    required
                  />
                </div>
              </div>

              <button type="submit" className="btn btn-primary editor-submit-btn" disabled={saving}>
                <Save size={16} />
                <span>{saving ? 'Saving changes...' : 'Save Changes'}</span>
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
                  <p className="preview-placeholder-text font-italic">Write content to see the live rendering...</p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EditBlog;
