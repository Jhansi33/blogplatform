import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, User, ArrowRight } from 'lucide-react';
import './BlogCard.css';

const BlogCard = ({ post }) => {
  const { _id, title, content, coverImage, tags, author, createdAt } = post;

  // Format date
  const formattedDate = new Date(createdAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  // Truncate content to create a post snippet
  const snippet = content.length > 130 
    ? content.substring(0, 130).trim() + '...' 
    : content;

  // Generate a premium unique gradient based on the post title if no cover image
  const getDynamicGradient = (str) => {
    let hash = 0;
    const fallback = str || 'default';
    for (let i = 0; i < fallback.length; i++) {
      hash = fallback.charCodeAt(i) + ((hash << 5) - hash);
    }
    const hue1 = Math.abs(hash % 360);
    const hue2 = (hue1 + 100) % 360;
    return `linear-gradient(135deg, hsl(${hue1}, 75%, 45%) 0%, hsl(${hue2}, 85%, 55%) 100%)`;
  };

  return (
    <article className="blog-card glass-panel animate-fade-in">
      <Link to={`/posts/${_id}`} className="card-image-link">
        {coverImage ? (
          <div className="card-image-container">
            <img src={coverImage} alt={title} className="card-image" loading="lazy" />
          </div>
        ) : (
          <div className="card-gradient-cover" style={{ background: getDynamicGradient(title) }}>
            <span className="gradient-cover-title">{title}</span>
          </div>
        )}
      </Link>

      <div className="card-body">
        {/* Tags */}
        {tags && tags.length > 0 && (
          <div className="card-tags">
            {tags.map((tag, index) => (
              <span key={index} className="card-tag">#{tag}</span>
            ))}
          </div>
        )}

        {/* Title */}
        <Link to={`/posts/${_id}`}>
          <h3 className="card-title">{title}</h3>
        </Link>

        {/* Snippet */}
        <p className="card-snippet">{snippet}</p>

        {/* Meta / Footer */}
        <div className="card-meta">
          <div className="card-author">
            <img src={author?.avatar} alt={author?.username} className="author-avatar" />
            <span className="author-name">{author?.username}</span>
          </div>
          <div className="card-date">
            <Calendar size={14} />
            <span>{formattedDate}</span>
          </div>
        </div>

        {/* Action Button */}
        <Link to={`/posts/${_id}`} className="card-readmore-btn">
          <span>Read Article</span>
          <ArrowRight size={16} className="readmore-icon" />
        </Link>
      </div>
    </article>
  );
};

export default BlogCard;
