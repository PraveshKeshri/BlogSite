import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import CommentSection from '../components/CommentSection';
import api from '../utils/api';
import './SinglePost.css';

function formatDate(d) {
  return new Date(d).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
}

export default function SinglePost() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [liking, setLiking] = useState(false);

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const { data } = await api.get(`/posts/${id}`);
        setPost(data.post);
        setLiked(data.post.liked);
        setLikeCount(data.post.likeCount);
      } catch (err) {
        setError(err.response?.status === 404 ? 'Post not found.' : 'Failed to load post.');
      } finally {
        setLoading(false);
      }
    };
    fetchPost();
  }, [id]);

  const handleLike = async () => {
    if (!user) return navigate('/login');
    if (liking) return;
    setLiking(true);
    try {
      const { data } = await api.post(`/posts/${id}/like`);
      setLiked(data.liked);
      setLikeCount(data.likeCount);
    } catch {
      // silent fail
    } finally {
      setLiking(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this post? This cannot be undone.')) return;
    try {
      await api.delete(`/posts/${id}`);
      navigate('/');
    } catch {
      setError('Failed to delete post.');
    }
  };

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;
  if (error) return <div className="page"><div className="container"><div className="alert alert-error">{error}</div></div></div>;

  const isAuthor = user && post?.author?._id === user._id;

  return (
    <main className="page">
      <div className="container single-post-container">
        <article className="single-post">
          {/* Back link */}
          <Link to="/" className="back-link">← Back to posts</Link>

          {/* Tags */}
          {post.tags?.length > 0 && (
            <div className="single-post-tags">
              {post.tags.map((t) => <span key={t} className="tag">{t}</span>)}
            </div>
          )}

          {/* Title */}
          <h1 className="single-post-title">{post.title}</h1>

          {/* Meta row */}
          <div className="single-post-meta">
            <div className="post-author-info">
              <div className="avatar-md">{post.author?.username?.[0]?.toUpperCase()}</div>
              <div>
                <span className="author-name">{post.author?.username}</span>
                <span className="post-date">{formatDate(post.createdAt)}</span>
              </div>
            </div>
            <div className="post-actions">
              <button
                className={`like-btn ${liked ? 'liked' : ''}`}
                onClick={handleLike}
                disabled={liking}
                title={user ? (liked ? 'Unlike' : 'Like') : 'Log in to like'}
              >
                {liked ? '♥' : '♡'} {likeCount}
              </button>
              {isAuthor && (
                <>
                  <Link to={`/edit/${post._id}`} className="btn btn-outline btn-sm">Edit</Link>
                  <button className="btn btn-danger btn-sm" onClick={handleDelete}>Delete</button>
                </>
              )}
            </div>
          </div>

          {/* Cover image */}
          {post.coverImage && (
            <img src={post.coverImage} alt={post.title} className="single-post-cover" />
          )}

          {/* Content */}
          <div className="single-post-content">
            {post.content.split('\n').map((paragraph, i) =>
              paragraph.trim() ? <p key={i}>{paragraph}</p> : <br key={i} />
            )}
          </div>
        </article>

        {/* Comments */}
        <div className="single-post-comments">
          <CommentSection postId={id} />
        </div>
      </div>
    </main>
  );
}
