import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

const API_BASE_URL = 'http://localhost:5001/api';

function App() {
  const [notes, setNotes] = useState([]);
  const [categories, setCategories] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showForm, setShowForm] = useState(false);
  const [editingNote, setEditingNote] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    category: 'general',
    pinned: false,
    tags: [],
    priority: 'normal'
  });

  useEffect(() => {
    fetchNotes();
    fetchCategories();
  }, [searchTerm, selectedCategory]);

  const fetchNotes = async () => {
    try {
      const params = new URLSearchParams();
      if (searchTerm) params.append('search', searchTerm);
      if (selectedCategory !== 'all') params.append('category', selectedCategory);

      const response = await axios.get(`${API_BASE_URL}/notes?${params}`);
      setNotes(response.data);
    } catch (error) {
      console.error('Error fetching notes:', error);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/categories`);
      setCategories(response.data);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const tagsArray = formData.tags.length > 0 ? formData.tags.split(',').map(tag => tag.trim()) : [];

      const noteData = {
        ...formData,
        tags: tagsArray
      };

      if (editingNote) {
        await axios.put(`${API_BASE_URL}/notes/${editingNote.id}`, noteData);
      } else {
        await axios.post(`${API_BASE_URL}/notes`, noteData);
      }

      setFormData({
        title: '',
        content: '',
        category: 'general',
        pinned: false,
        tags: [],
        priority: 'normal'
      });
      setShowForm(false);
      setEditingNote(null);
      fetchNotes();
      fetchCategories();
    } catch (error) {
      console.error('Error saving note:', error);
    }
  };

  const handleEdit = (note) => {
    setEditingNote(note);
    setFormData({
      title: note.title,
      content: note.content,
      category: note.category,
      pinned: note.pinned,
      tags: note.tags.join(', '),
      priority: note.priority
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this note?')) {
      try {
        await axios.delete(`${API_BASE_URL}/notes/${id}`);
        fetchNotes();
        fetchCategories();
      } catch (error) {
        console.error('Error deleting note:', error);
      }
    }
  };

  const togglePin = async (note) => {
    try {
      await axios.put(`${API_BASE_URL}/notes/${note.id}`, {
        ...note,
        pinned: !note.pinned
      });
      fetchNotes();
    } catch (error) {
      console.error('Error toggling pin:', error);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>📝 Notes App</h1>
        <div className="header-controls">
          <input
            type="text"
            placeholder="Search notes..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="category-select"
          >
            <option value="all">All Categories</option>
            {categories.map(category => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>
          <button
            onClick={() => {
              setShowForm(!showForm);
              setEditingNote(null);
              setFormData({
                title: '',
                content: '',
                category: 'general',
                pinned: false,
                tags: [],
                priority: 'normal'
              });
            }}
            className="add-button"
          >
            {showForm ? 'Cancel' : '+ Add Note'}
          </button>
        </div>
      </header>

      {showForm && (
        <form onSubmit={handleSubmit} className="note-form">
          <div className="form-group">
            <input
              type="text"
              placeholder="Note title"
              value={formData.title}
              onChange={(e) => setFormData({...formData, title: e.target.value})}
              required
            />
          </div>

          <div className="form-group">
            <textarea
              placeholder="Note content"
              value={formData.content}
              onChange={(e) => setFormData({...formData, content: e.target.value})}
              rows="4"
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <select
                value={formData.category}
                onChange={(e) => setFormData({...formData, category: e.target.value})}
              >
                <option value="general">General</option>
                <option value="work">Work</option>
                <option value="personal">Personal</option>
                <option value="ideas">Ideas</option>
                <option value="reminders">Reminders</option>
              </select>
            </div>

            <div className="form-group">
              <select
                value={formData.priority}
                onChange={(e) => setFormData({...formData, priority: e.target.value})}
              >
                <option value="low">Low Priority</option>
                <option value="normal">Normal Priority</option>
                <option value="high">High Priority</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <input
              type="text"
              placeholder="Tags (comma separated)"
              value={formData.tags}
              onChange={(e) => setFormData({...formData, tags: e.target.value})}
            />
          </div>

          <div className="form-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={formData.pinned}
                onChange={(e) => setFormData({...formData, pinned: e.target.checked})}
              />
              Pin this note
            </label>
          </div>

          <button type="submit" className="submit-button">
            {editingNote ? 'Update Note' : 'Save Note'}
          </button>
        </form>
      )}

      <div className="notes-grid">
        {notes.map(note => (
          <div key={note.id} className={`note-card ${note.pinned ? 'pinned' : ''} priority-${note.priority}`}>
            {note.pinned && <div className="pin-indicator">📌</div>}

            <div className="note-header">
              <h3>{note.title}</h3>
              <div className="note-actions">
                <button onClick={() => togglePin(note)} className="action-button">
                  {note.pinned ? '📌' : '📍'}
                </button>
                <button onClick={() => handleEdit(note)} className="action-button">✏️</button>
                <button onClick={() => handleDelete(note.id)} className="action-button delete">🗑️</button>
              </div>
            </div>

            <div className="note-content">
              <p>{note.content}</p>
            </div>

            <div className="note-meta">
              <span className="category">{note.category}</span>
              <span className="date">{formatDate(note.created_date)}</span>
            </div>

            {note.tags && note.tags.length > 0 && (
              <div className="note-tags">
                {note.tags.map((tag, index) => (
                  <span key={index} className="tag">#{tag}</span>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {notes.length === 0 && (
        <div className="empty-state">
          <p>No notes found. Create your first note!</p>
        </div>
      )}
    </div>
  );
}

export default App;
