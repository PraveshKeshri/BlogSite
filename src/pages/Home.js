import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import PostCard from '../components/PostCard';
import api from '../utils/api';
import './Home.css';

export default function Home() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [pagination, setPagination] = useState({});
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [activeTag, setActiveTag] = useState('');

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams({ page, limit: 9 });
      if (search) params.set('search', search);
      if (activeTag) params.set('tag', activeTag);
      const { data } = await api.get(`/posts?${params}`);
      setPosts(data.posts);
      setPagination(data.pagination);
    } catch {
      setError('Failed to load posts. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [page, search, activeTag]);

  useEffect(() => { fetchPosts(); }, [fetchPosts]);

  const handleSearch = (e) => {
    e.preventDefault();
    setSearch(searchInput);
    setPage(1);
    setActiveTag('');
  };

  const handleTagClick = (tag) => {
    setActiveTag(tag === activeTag ? '' : tag);
    setSearch('');
    setSearchInput('');
    setPage(1);
  };

  const popularTags = ['technology', 'programming', 'design', 'life', 'travel', 'food', 'science'];

  return (
    <main className="page">
      <div className="container">
        {/* Hero */}
        <section className="home-hero">
          <h1 className="hero-title">
            Stories worth<br /><em>reading.</em>
          </h1>
          <p className="hero-subtitle">
            Discover thoughtful writing from curious minds. Share your own perspective with the world.
          </p>
          <form onSubmit={handleSearch} className="search-form">
            <input
              type="text"
              className="form-input search-input"
              placeholder="Search stories..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
            <button type="submit" className="btn btn-primary">Search</button>
          </form>
        </section>

        {/* Tags */}
        <div className="tags-row">
          {popularTags.map((tag) => (
            <button
              key={tag}
              className={`tag ${activeTag === tag ? 'tag-active' : ''}`}
              onClick={() => handleTagClick(tag)}
            >
              {tag}
            </button>
          ))}
          {activeTag && (
            <button className="btn btn-ghost btn-sm" onClick={() => { setActiveTag(''); setPage(1); }}>
              ✕ Clear
            </button>
          )}
        </div>

        {/* Filter label */}
        {(search || activeTag) && (
          <p className="filter-label">
            {search ? `Results for "${search}"` : `Tag: #${activeTag}`}
            {pagination.total !== undefined && ` · ${pagination.total} post${pagination.total !== 1 ? 's' : ''}`}
          </p>
        )}

        {/* Posts Grid */}
        {loading ? (
          <div className="loading-center"><div className="spinner" /></div>
        ) : error ? (
          <div className="alert alert-error">{error}</div>
        ) : posts.length === 0 ? (
          <div className="empty-state">
            <p>No posts found.</p>
            <Link to="/create" className="btn btn-primary">Write the first post</Link>
          </div>
        ) : (
          <>
            <div className="posts-grid">
              {posts.map((post) => (
                <PostCard key={post._id} post={post} />
              ))}
            </div>

            {/* Pagination */}
            {pagination.pages > 1 && (
              <div className="pagination">
                <button
                  className="btn btn-outline btn-sm"
                  onClick={() => setPage((p) => p - 1)}
                  disabled={page === 1}
                >
                  ← Previous
                </button>
                <span className="pagination-info">
                  Page {page} of {pagination.pages}
                </span>
                <button
                  className="btn btn-outline btn-sm"
                  onClick={() => setPage((p) => p + 1)}
                  disabled={page === pagination.pages}
                >
                  Next →
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}
