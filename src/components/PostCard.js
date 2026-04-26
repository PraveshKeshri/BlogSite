import React from 'react';
import { Link } from 'react-router-dom';
import './PostCard.css';

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function readingTime(content = '') {
  const words = content.split(/\s+/).length;
  return Math.max(1, Math.ceil(words / 200));
}

export default function PostCard({ post }) {
  const { _id, title, excerpt, content, author, tags, likeCount, createdAt, coverImage } = post;

  return (
    <article className="post-card card">
      {coverImage && (
        <Link to={`/posts/${_id}`} className="post-card-img-wrap">
          <img src={coverImage} alt={title} className="post-card-img" loading="lazy" />
        </Link>
      )}
      <div className="post-card-body">
        {tags && tags.length > 0 && (
          <div className="post-card-tags">
            {tags.slice(0, 3).map((tag) => (
              <span key={tag} className="tag">{tag}</span>
            ))}
          </div>
        )}
        <Link to={`/posts/${_id}`}>
          <h2 className="post-card-title">{title}</h2>
        </Link>
        <p className="post-card-excerpt">{excerpt || content?.substring(0, 160) + '...'}</p>
        <div className="post-card-meta">
          <div className="post-card-author">
            <div className="avatar-sm">{author?.username?.[0]?.toUpperCase() || 'A'}</div>
            <div>
              <span className="author-name">{author?.username || 'Anonymous'}</span>
              <span className="post-date">{formatDate(createdAt)}</span>
            </div>
          </div>
          <div className="post-card-stats">
            <span className="stat">♥ {likeCount || 0}</span>
            <span className="stat">{readingTime(content)} min read</span>
          </div>
        </div>
      </div>
    </article>
  );
}
