import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import CommentSection from '../components/CommentSection';
import { Calendar, Edit, Trash2, ArrowLeft, Clock, Tag } from 'lucide-react';
import './BlogDetails.css';

const BlogDetails = () => {
  const { id } = useParams();
  const { user, token } = useAuth();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const response = await fetch(`/api/posts/${id}`);
        const data = await response.json();

        if (data.success) {
          setPost(data.post);
        } else {
          setError(data.message || 'Article not found');
        }
      } catch (err) {
        console.error('Fetch post details error:', err);
        setError('Unable to reach the server to fetch post details.');
      } finally {
        setLoading(false);
      }
    };

    fetchPost();
  }, [id]);

  const handleDelete = async () => {
    if (!window.confirm('WARNING: Are you absolutely sure you want to delete this article? This action will permanently remove it along with all its comments!')) {
      return;
    }

    setIsDeleting(true);

    try {
      const response = await fetch(`/api/posts/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();

      if (data.success) {
        navigate('/dashboard');
      } else {
        setError(data.message || 'Failed to delete the article');
        setIsDeleting(false);
      }
    } catch (err) {
      console.error('Delete article error:', err);
      setError('Connection error. Could not delete article.');
      setIsDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="blog-details-loading">
        <div className="loading-spinner"></div>
        <p>Opening story...</p>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="blog-details-error glass-panel animate-fade-in">
        <h3>Story Unreachable</h3>
        <p>{error || 'The story you are looking for does not exist or has been removed.'}</p>
        <Link to="/" className="btn btn-primary">
          <ArrowLeft size={16} />
          <span>Return Home</span>
        </Link>
      </div>
    );
  }

  const { title, content, coverImage, tags, author, createdAt } = post;
  const isAuthor = user && author?._id === user.id;

  const formattedDate = new Date(createdAt).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });

  // Calculate approximate reading time (1 min per 200 words)
  const wordCount = content.trim().split(/\s+/).length;
  const readingTime = Math.ceil(wordCount / 200);

  // Dynamic banner gradient backup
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
    <article className="blog-details animate-fade-in">
      {/* Return back button */}
      <Link to="/" className="back-home-link">
        <ArrowLeft size={16} />
        <span>Back to stories</span>
      </Link>

      {/* Main Header / Banner */}
      <header className="blog-details-header">
        {tags && tags.length > 0 && (
          <div className="details-tags">
            {tags.map(tag => (
              <span key={tag} className="details-tag-badge">
                <Tag size={12} />
                <span>#{tag}</span>
              </span>
            ))}
          </div>
        )}
        
        <h1 className="details-title">{title}</h1>

        <div className="details-meta">
          <div className="details-author-profile">
            <img src={author?.avatar} alt={author?.username} className="details-author-avatar" />
            <div>
              <span className="details-author-name">Written by <strong>{author?.username}</strong></span>
              <span className="details-author-email">{author?.email}</span>
            </div>
          </div>
          <div className="details-article-stats">
            <div className="details-stat">
              <Calendar size={14} />
              <span>{formattedDate}</span>
            </div>
            <div className="details-stat">
              <Clock size={14} />
              <span>{readingTime} min read</span>
            </div>
          </div>
        </div>

        {/* Edit / Delete action triggers */}
        {isAuthor && (
          <div className="author-controls glass-panel">
            <span className="controls-label">Author Controls:</span>
            <div className="controls-buttons">
              <Link to={`/posts/${id}/edit`} className="btn btn-secondary btn-control-edit">
                <Edit size={16} />
                <span>Edit Article</span>
              </Link>
              <button 
                onClick={handleDelete} 
                className="btn btn-danger btn-control-delete"
                disabled={isDeleting}
              >
                <Trash2 size={16} />
                <span>{isDeleting ? 'Deleting...' : 'Delete Article'}</span>
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Cover Media */}
      <div className="details-cover-container">
        {coverImage ? (
          <img src={coverImage} alt={title} className="details-cover-image" />
        ) : (
          <div className="details-cover-gradient" style={{ background: getDynamicGradient(title) }}>
            <span className="cover-gradient-title">{title}</span>
          </div>
        )}
      </div>

      {/* Article Content Body */}
      <div className="details-body glass-panel">
        <div className="details-content">
          {content.split('\n\n').map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>
      </div>

      {/* Comments Section */}
      <CommentSection postId={id} postAuthorId={author?._id} />
    </article>
  );
};

export default BlogDetails;
