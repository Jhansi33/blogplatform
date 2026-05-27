import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Trash2, MessageSquare, Send } from 'lucide-react';
import { Link } from 'react-router-dom';
import './CommentSection.css';

const CommentSection = ({ postId, postAuthorId }) => {
  const { user, token, isAuthenticated } = useAuth();
  const [comments, setComments] = useState([]);
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch comments for post
  useEffect(() => {
    const fetchComments = async () => {
      try {
        const response = await fetch(`/api/comments/post/${postId}`);
        const data = await response.json();

        if (data.success) {
          setComments(data.comments);
        } else {
          setError(data.message || 'Failed to fetch comments');
        }
      } catch (err) {
        console.error('Comments retrieval error:', err);
        setError('Could not connect to comment server');
      } finally {
        setLoading(false);
      }
    };

    fetchComments();
  }, [postId]);

  // Submit comment handler
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim()) return;

    setIsSubmitting(true);
    setError('');

    try {
      const response = await fetch('/api/comments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ postId, content: content.trim() })
      });

      const data = await response.json();

      if (data.success) {
        setComments([...comments, data.comment]);
        setContent('');
      } else {
        setError(data.message || 'Failed to add comment');
      }
    } catch (err) {
      console.error('Submit comment error:', err);
      setError('Connection interrupted. Comment was not posted.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Delete comment handler
  const handleDelete = async (commentId) => {
    if (!window.confirm('Are you sure you want to remove this comment?')) return;

    try {
      const response = await fetch(`/api/comments/${commentId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();

      if (data.success) {
        setComments(comments.filter(c => c._id !== commentId));
      } else {
        setError(data.message || 'Failed to delete comment');
      }
    } catch (err) {
      console.error('Delete comment error:', err);
      setError('Connection error. Could not delete comment.');
    }
  };

  const formatCommentDate = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="comment-section">
      <div className="comment-header">
        <MessageSquare size={20} className="comment-header-icon" />
        <h3>Discussion ({comments.length})</h3>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {/* Add Comment Form */}
      {isAuthenticated ? (
        <form onSubmit={handleSubmit} className="add-comment-form glass-panel">
          <div className="comment-user-badge">
            <img src={user?.avatar} alt={user?.username} className="comment-form-avatar" />
            <span className="comment-form-username">{user?.username}</span>
          </div>
          <div className="comment-input-wrapper">
            <textarea
              placeholder="Join the discussion... write your thoughts respectfully."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="form-input form-textarea comment-textarea"
              maxLength={1000}
              required
            />
            <button 
              type="submit" 
              className="btn btn-primary comment-submit-btn" 
              disabled={isSubmitting || !content.trim()}
            >
              {isSubmitting ? 'Posting...' : <><Send size={16} /><span>Post</span></>}
            </button>
          </div>
        </form>
      ) : (
        <div className="login-to-comment-banner glass-panel">
          <p>Please log in or register to join the discussion and share your feedback on this article.</p>
          <div className="banner-buttons">
            <Link to="/login" className="btn btn-secondary">Log In</Link>
            <Link to="/register" className="btn btn-primary">Sign Up</Link>
          </div>
        </div>
      )}

      {/* Comments List */}
      {loading ? (
        <div className="comments-loading">
          <div className="loading-spinner"></div>
          <p>Loading comments...</p>
        </div>
      ) : comments.length === 0 ? (
        <div className="no-comments-prompt glass-panel">
          <p>No comments yet. Be the first to share your thoughts!</p>
        </div>
      ) : (
        <div className="comments-list">
          {comments.map((comment) => {
            const isCommentAuthor = user && comment.author?._id === user.id;
            const isPostAuthor = user && postAuthorId === user.id;
            const canDelete = isCommentAuthor || isPostAuthor;

            return (
              <div key={comment._id} className={`comment-card glass-panel ${isCommentAuthor ? 'own-comment' : ''}`}>
                <div className="comment-meta">
                  <div className="comment-author-info">
                    <img 
                      src={comment.author?.avatar} 
                      alt={comment.author?.username} 
                      className="comment-author-avatar" 
                    />
                    <div>
                      <span className="comment-author-name">
                        {comment.author?.username}
                        {isCommentAuthor && <span className="author-badge you">You</span>}
                        {comment.author?._id === postAuthorId && <span className="author-badge op">Author</span>}
                      </span>
                      <span className="comment-timestamp">{formatCommentDate(comment.createdAt)}</span>
                    </div>
                  </div>

                  {canDelete && (
                    <button 
                      onClick={() => handleDelete(comment._id)} 
                      className="delete-comment-btn"
                      title={isPostAuthor && !isCommentAuthor ? "Moderator: Delete comment" : "Delete your comment"}
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
                <div className="comment-content">
                  <p>{comment.content}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default CommentSection;
