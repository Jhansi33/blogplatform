import React, { useState, useEffect } from 'react';
import BlogCard from '../components/BlogCard';
import { Search, Compass, BookOpen, AlertCircle } from 'lucide-react';
import './Home.css';

const Home = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTag, setActiveTag] = useState('');
  const [tags, setTags] = useState([]);

  // Fetch posts with optional filters
  useEffect(() => {
    const fetchPosts = async () => {
      setLoading(true);
      setError('');
      try {
        let url = '/api/posts';
        const params = [];
        if (activeTag) {
          params.push(`tag=${encodeURIComponent(activeTag)}`);
        }
        if (searchQuery) {
          params.push(`search=${encodeURIComponent(searchQuery)}`);
        }
        if (params.length > 0) {
          url += `?${params.join('&')}`;
        }

        const response = await fetch(url);
        const data = await response.json();

        if (data.success) {
          setPosts(data.posts);
          
          // Synthesize unique list of tags across all loaded posts for tag selection
          // ONLY if not already filtering by tag (to preserve full tag cloud list)
          if (!activeTag && !searchQuery) {
            const allTags = data.posts.reduce((acc, curr) => {
              if (curr.tags && Array.isArray(curr.tags)) {
                curr.tags.forEach(tag => {
                  if (!acc.includes(tag)) acc.push(tag);
                });
              }
              return acc;
            }, []);
            setTags(allTags);
          }
        } else {
          setError(data.message || 'Unable to retrieve blog posts');
        }
      } catch (err) {
        console.error('Failed to fetch posts:', err);
        setError('Could not connect to the backend server. Make sure the API is running.');
      } finally {
        setLoading(false);
      }
    };

    // Debounce search slightly to prevent rapid API firing on every keystroke
    const delayDebounceFn = setTimeout(() => {
      fetchPosts();
    }, searchQuery ? 400 : 0);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery, activeTag]);

  const handleTagClick = (tag) => {
    if (activeTag === tag) {
      setActiveTag(''); // Toggle off
    } else {
      setActiveTag(tag);
    }
  };

  const handleClearFilters = () => {
    setActiveTag('');
    setSearchQuery('');
  };

  return (
    <div className="home-page animate-fade-in">
      {/* Hero Welcome Banner */}
      <section className="hero-section glass-panel">
        <div className="hero-grid-bg"></div>
        <div className="hero-content">
          <span className="hero-subtitle">Insight. Innovation. Imagination.</span>
          <h1 className="hero-title">
            Where Great Ideas Find Their <span>Voice</span>
          </h1>
          <p className="hero-description">
            Explore a premium environment of articles, creative guides, and technical walkthroughs written by a community of developers and creators.
          </p>
        </div>
      </section>

      {/* Explorer / Filter Panel */}
      <section className="filter-section glass-panel">
        <div className="search-bar-wrapper">
          <Search className="search-icon" size={20} />
          <input
            type="text"
            placeholder="Search articles by title, keywords, or content..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
          />
          {searchQuery && (
            <button className="clear-search-btn" onClick={() => setSearchQuery('')}>Clear</button>
          )}
        </div>

        {/* Tag pills cloud */}
        {tags.length > 0 && (
          <div className="tags-cloud">
            <span className="tags-cloud-label">
              <Compass size={14} />
              <span>Topics:</span>
            </span>
            <div className="tags-list">
              <button
                className={`tag-pill ${!activeTag ? 'active' : ''}`}
                onClick={() => setActiveTag('')}
              >
                All Stories
              </button>
              {tags.map((tag) => (
                <button
                  key={tag}
                  className={`tag-pill ${activeTag === tag ? 'active' : ''}`}
                  onClick={() => handleTagClick(tag)}
                >
                  #{tag}
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Error Displays */}
      {error && (
        <div className="alert alert-danger home-error-alert">
          <AlertCircle size={20} />
          <span>{error}</span>
        </div>
      )}

      {/* Grid of articles */}
      {loading ? (
        <div className="blogs-loading-state">
          <div className="loading-spinner"></div>
          <p>Curating articles for you...</p>
        </div>
      ) : posts.length === 0 ? (
        <div className="no-blogs-state glass-panel">
          <BookOpen size={48} className="empty-state-icon" />
          <h3>No articles found</h3>
          <p>We couldn't find any articles matching your filters. Try search adjustments or write a new one!</p>
          {(activeTag || searchQuery) && (
            <button onClick={handleClearFilters} className="btn btn-primary empty-state-btn">
              Reset Filters
            </button>
          )}
        </div>
      ) : (
        <div className="blogs-grid">
          {posts.map((post) => (
            <BlogCard key={post._id} post={post} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Home;
