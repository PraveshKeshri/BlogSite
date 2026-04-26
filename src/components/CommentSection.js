import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import './CommentSection.css';

function formatDate(d) {
  return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export default function CommentSection({ postId }) {
  const { user } = useAuth();
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editContent, setEditContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchComments = async () => {
      try {
        const { data } = await api.get(`/comments/post/${postId}`);
        setComments(data.comments);
      } catch {
        setError('Failed to load comments.');
      } finally {
        setLoading(false);
      }
    };
    fetchComments();
  }, [postId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    setSubmitting(true);
    setError('');
    try {
      const { data } = await api.post(`/comments/post/${postId}`, { content: newComment });
      setComments((prev) => [...prev, data.comment]);
      setNewComment('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add comment.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = async (commentId) => {
    if (!editContent.trim()) return;
    try {
      const { data } = await api.put(`/comments/${commentId}`, { content: editContent });
      setComments((prev) => prev.map((c) => (c._id === commentId ? data.comment : c)));
      setEditingId(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update comment.');
    }
  };

  const handleDelete = async (commentId) => {
    if (!window.confirm('Delete this comment?')) return;
    try {
      await api.delete(`/comments/${commentId}`);
      setComments((prev) => prev.filter((c) => c._id !== commentId));
    } catch {
      setError('Failed to delete comment.');
    }
  };

  const startEdit = (comment) => {
    setEditingId(comment._id);
    setEditContent(comment.content);
  };

  return (
    <section className="comments-section">
      <h3 className="comments-title">
        {comments.length} Comment{comments.length !== 1 ? 's' : ''}
      </h3>

      {error && <div className="alert alert-error">{error}</div>}

      {user ? (
        <form onSubmit={handleSubmit} className="comment-form">
          <div className="form-group">
            <textarea
              className="form-input"
              placeholder="Share your thoughts..."
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              rows={3}
            />
          </div>
          <button type="submit" className="btn btn-primary btn-sm" disabled={submitting || !newComment.trim()}>
            {submitting ? 'Posting...' : 'Post Comment'}
          </button>
        </form>
      ) : (
        <div className="comment-login-prompt">
          <Link to="/login" className="btn btn-outline btn-sm">Log in to comment</Link>
        </div>
      )}

      <hr className="divider" />

      {loading ? (
        <div className="spinner" />
      ) : comments.length === 0 ? (
        <p className="no-comments">No comments yet. Be the first to share your thoughts!</p>
      ) : (
        <ul className="comment-list">
          {comments.map((comment) => (
            <li key={comment._id} className="comment-item">
              <div className="comment-avatar">
                {comment.author?.username?.[0]?.toUpperCase() || 'A'}
              </div>
              <div className="comment-body">
                <div className="comment-header">
                  <span className="comment-author">{comment.author?.username}</span>
                  <span className="comment-date">{formatDate(comment.createdAt)}</span>
                </div>

                {editingId === comment._id ? (
                  <div className="comment-edit-form">
                    <textarea
                      className="form-input"
                      value={editContent}
                      onChange={(e) => setEditContent(e.target.value)}
                      rows={2}
                    />
                    <div className="comment-edit-actions">
                      <button className="btn btn-primary btn-sm" onClick={() => handleEdit(comment._id)}>Save</button>
                      <button className="btn btn-ghost btn-sm" onClick={() => setEditingId(null)}>Cancel</button>
                    </div>
                  </div>
                ) : (
                  <>
                    <p className="comment-content">{comment.content}</p>
                    {user && user._id === comment.author?._id && (
                      <div className="comment-actions">
                        <button className="btn btn-ghost btn-sm" onClick={() => startEdit(comment)}>Edit</button>
                        <button className="btn btn-ghost btn-sm comment-delete" onClick={() => handleDelete(comment._id)}>Delete</button>
                      </div>
                    )}
                  </>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
