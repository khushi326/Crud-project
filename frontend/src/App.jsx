import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './index.css';

function App() {
  const [notes, setNotes] = useState([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    fetchNotes();
  }, []);

  const fetchNotes = async () => {
    try {
      const res = await axios.get('/api/notes');
      setNotes(res.data);
    } catch (err) {
      console.error('Error fetching notes', err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim()) return;

    try {
      if (editingId) {
        // Update
        const res = await axios.put(`/api/notes/${editingId}`, { title, content });
        setNotes(notes.map(n => n._id === editingId ? res.data : n));
        setEditingId(null);
      } else {
        // Create
        const res = await axios.post('/api/notes', { title, content });
        setNotes([res.data, ...notes]);
      }
      setTitle('');
      setContent('');
    } catch (err) {
      console.error('Error saving note', err);
    }
  };

  const handleEdit = (note) => {
    setEditingId(note._id);
    setTitle(note.title || '');
    setContent(note.content);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this note?')) return;
    try {
      await axios.delete(`/api/notes/${id}`);
      setNotes(notes.filter(n => n._id !== id));
    } catch (err) {
      console.error('Error deleting note', err);
    }
  };

  return (
    <div>
      <h1>Mind Notes</h1>
      
      <form className="note-form" onSubmit={handleSubmit}>
        <input 
          type="text" 
          placeholder="Note Title (Optional)" 
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <textarea 
          placeholder="Write your note here..." 
          value={content}
          onChange={(e) => setContent(e.target.value)}
          required
        ></textarea>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button type="submit" className="btn-primary" style={{ flexGrow: 1 }}>
            {editingId ? 'Update Note' : 'Add Note'}
          </button>
          {editingId && (
            <button 
              type="button" 
              className="btn-delete" 
              onClick={() => {
                setEditingId(null);
                setTitle('');
                setContent('');
              }}
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="notes-grid">
        {notes.map(note => (
          <div key={note._id} className="note-card">
            {note.title && <div className="note-title">{note.title}</div>}
            <div className="note-content">{note.content}</div>
            <div className="note-date">
              {new Date(note.createdAt).toLocaleString()}
            </div>
            <div className="note-actions">
              <button className="btn-edit" onClick={() => handleEdit(note)}>Edit</button>
              <button className="btn-delete" onClick={() => handleDelete(note._id)}>Delete</button>
            </div>
          </div>
        ))}
      </div>
      {notes.length === 0 && (
        <p style={{ textAlign: 'center', color: '#94a3b8' }}>
          No notes yet. Create your first note above!
        </p>
      )}
    </div>
  );
}

export default App;
