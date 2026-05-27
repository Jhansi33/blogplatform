import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Calendar, Mail, FileText, Edit, Trash2, PlusCircle, ArrowUpRight, ShieldAlert, Award } from 'lucide-react';
import './Dashboard.css';

const Dashboard = () => {
  const { user, token, isAuthenticated } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isDeleting, setIsDeleting] = useState(null); // Tracks active deleting ID

  useEffect(() => {
    const fetchUserPosts = async () => {
      if (!user) return;
      try {
        const response = await fetch(`/api/posts?authorId=${user.id}`);
        const data = await response.json();

        if (data.success) {
          setPosts(data.posts);
        } else {
          setError(data.message || 'Failed to fetch your posts');
        }
      } catch (err) {
        console.error('Fetch dashboard posts failed:', err);
        setError('Unable to load your dashboard stats from server.');
      } finally {
        setLoading(false);
      }
    };

    if (isAuthenticated && user) {
      fetchUserPosts();
    }
  }, [user, isAuthenticated]);

  // Route protection
  if (!isAuthenticated) {
    return (
      <div className="dashboard-error-state glass-panel animate-fade-in">
        <ShieldAlert size={48} className="dashboard-error-icon" />
        <h3>Unauthenticated Access</h3>
        <p>Please sign in to access your personal dashboard and statistics.</p>
        <Link to="/login" className="btn btn-primary">Log In</Link>
      </div>
    );
  }

  const handleDelete = async (postId) => {
    if (!window.confirm('WARNING: Are you absolutely sure you want to delete this article? This will permanently erase it and its comments.')) {
      return;
    }

    setIsDeleting(postId);

    try {
      const response = await fetch(`/api/posts/${postId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();

      if (data.success) {
        setPosts(posts.filter(p => p._id !== postId));
      } else {
        setError(data.message || 'Failed to delete the article');
      }
    } catch (err) {
      console.error('Delete dashboard article failed:', err);
      setError('Connection disrupted. Post delete aborted.');
    } finally {
      setIsDeleting(null);
    }
  };

  const formatJoinedDate = (dateStr) => {
    if (!dateStr) return 'N/A';
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      year: 'numeric'
    });
  };

  const getDynamicGradient = (str) => {
    let hash = 0;
    const fallback = str || 'default';
    for (let i = 0; i < fallback.length; i++) {
      hash = fallback.charCodeAt(i) + ((hash << 5) - hash);
    }
    return `linear-gradient(135deg, hsl(${Math.abs(hash % 360)}, 65%, 40%) 0%, hsl(${(Math.abs(hash % 360) + 120) % 360}, 75%, 50%) 100%)`;
  };

  return (
    <div className="dashboard-page animate-fade-in">
      {/* Top Banner Grid */}
      <div className="dashboard-grid">
        
        {/* Profile Card */}
        <section className="profile-section glass-panel">
          <div className="profile-badge">
            <Award size={14} />
            <span>Member Creator</span>
          </div>
          <img src={user?.avatar} alt={user?.username} className="profile-avatar" />
          <h2 className="profile-name">{user?.username}</h2>
          <div className="profile-details">
            <div className="profile-detail-row">
              <Mail size={16} className="detail-icon" />
              <span>{user?.email}</span>
            </div>
            <div className="profile-detail-row">
              <Calendar size={16} className="detail-icon" />
              <span>Creator since: {formatJoinedDate(user?.createdAt || new Date())}</span>
            </div>
          </div>
          <Link to="/create" className="btn btn-primary dashboard-write-btn">
            <PlusCircle size={16} />
            <span>Compose Article</span>
          </Link>
        </section>

        {/* Stats Panel */}
        <section className="stats-section glass-panel">
          <div className="stat-card">
            <div className="stat-icon-wrapper">
              <FileText size={24} />
            </div>
            <div className="stat-meta">
              <span className="stat-number">{posts.length}</span>
              <span className="stat-label">Published Articles</span>
            </div>
          </div>
          
          <div className="stats-welcome-box">
            <h3>Keep Creating!</h3>
            <p>Your publications are highly valuable. Sharing detailed tutorials, guides, and thoughts increases community engagement and builds credibility.</p>
          </div>
        </section>

      </div>

      {/* Main Publications Table */}
      <section className="publications-section glass-panel">
        <div className="publications-header">
          <h3>Your Publications ({posts.length})</h3>
        </div>

        {error && <div className="alert alert-danger dashboard-alert">{error}</div>}

        {loading ? (
          <div className="dashboard-loading">
            <div className="loading-spinner"></div>
            <p>Loading your catalog...</p>
          </div>
        ) : posts.length === 0 ? (
          <div className="dashboard-empty-state">
            <FileText size={48} className="empty-catalog-icon" />
            <h4>No publications yet</h4>
            <p>You haven't written any blog articles. Start sharing your ideas with the world today!</p>
            <Link to="/create" className="btn btn-primary">Write Your First Story</Link>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="posts-table">
              <thead>
                <tr>
                  <th>Article Preview</th>
                  <th>Published Date</th>
                  <th>Tags</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {posts.map((post) => (
                  <tr key={post._id} className="table-row">
                    <td>
                      <div className="table-post-cell">
                        {post.coverImage ? (
                          <img src={post.coverImage} alt={post.title} className="table-post-image" />
                        ) : (
                          <div className="table-post-gradient" style={{ background: getDynamicGradient(post.title) }}></div>
                        )}
                        <div className="table-post-meta">
                          <Link to={`/posts/${post._id}`} className="table-post-title">
                            <span>{post.title}</span>
                          </Link>
                        </div>
                      </div>
                    </td>
                    <td className="table-date-cell">
                      {new Date(post.createdAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                      })}
                    </td>
                    <td>
                      <div className="table-tags">
                        {post.tags && post.tags.slice(0, 2).map(tag => (
                          <span key={tag} className="table-tag">#{tag}</span>
                        ))}
                        {post.tags && post.tags.length > 2 && (
                          <span className="table-tag-more">+{post.tags.length - 2}</span>
                        )}
                      </div>
                    </td>
                    <td>
                      <div className="table-actions">
                        <Link 
                          to={`/posts/${post._id}`} 
                          className="action-btn-view" 
                          title="View Article"
                        >
                          <ArrowUpRight size={18} />
                        </Link>
                        <Link 
                          to={`/posts/${post._id}/edit`} 
                          className="action-btn-edit" 
                          title="Edit Article"
                        >
                          <Edit size={16} />
                        </Link>
                        <button 
                          onClick={() => handleDelete(post._id)} 
                          className="action-btn-delete" 
                          title="Delete Article"
                          disabled={isDeleting === post._id}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

export default Dashboard;
