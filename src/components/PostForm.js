import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import './PostForm.css';

export default function PostForm({ initialData = {}, isEdit = false }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: initialData.title || '',
    content: initialData.content || '',
    coverImage: initialData.coverImage || '',
    tags: initialData.tags?.join(', ') || '',
    published: initialData.published !== undefined ? initialData.published : true,
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    const payload = {
      title: form.title.trim(),
      content: form.content.trim(),
      coverImage: form.coverImage.trim(),
      tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
      published: form.published,
    };

    try {
      let data;
      if (isEdit) {
        const res = await api.put(`/posts/${initialData._id}`, payload);
        data = res.data;
      } else {
        const res = await api.post('/posts', payload);
        data = res.data;
      }
      navigate(`/posts/${data.post._id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save post. Please try again.');
      setSubmitting(false);
    }
  };

  return (
    <main className="page">
      <div className="container post-form-container">
        <h1 className="post-form-title">
          {isEdit ? 'Edit Post' : 'Write a New Post'}
        </h1>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit} className="post-form">
          <div className="form-group">
            <label className="form-label">Title *</label>
            <input
              className="form-input post-title-input"
              type="text"
              name="title"
              placeholder="An attention-grabbing title..."
              value={form.title}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Cover Image URL</label>
            <input
              className="form-input"
              type="url"
              name="coverImage"
              placeholder="https://example.com/image.jpg"
              value={form.coverImage}
              onChange={handleChange}
            />
            {form.coverImage && (
              <img src={form.coverImage} alt="Preview" className="cover-preview" onError={(e) => e.target.style.display='none'} />
            )}
          </div>

          <div className="form-group">
            <label className="form-label">Content *</label>
            <textarea
              className="form-input post-content-input"
              name="content"
              placeholder="Write your story here... Use blank lines to separate paragraphs."
              value={form.content}
              onChange={handleChange}
              required
              rows={16}
            />
            <span className="char-count">{form.content.length} characters</span>
          </div>

          <div className="form-group">
            <label className="form-label">Tags</label>
            <input
              className="form-input"
              type="text"
              name="tags"
              placeholder="technology, programming, design (comma separated)"
              value={form.tags}
              onChange={handleChange}
            />
          </div>

          <div className="form-check">
            <input
              type="checkbox"
              id="published"
              name="published"
              checked={form.published}
              onChange={handleChange}
              className="check-input"
            />
            <label htmlFor="published" className="check-label">Publish immediately</label>
          </div>

          <div className="post-form-actions">
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => navigate(-1)}
              disabled={submitting}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Saving...' : isEdit ? 'Save Changes' : 'Publish Post'}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
