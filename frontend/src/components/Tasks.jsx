import React, { useState, useEffect } from 'react';
import { Plus, Trash2, CheckCircle, Circle, Loader2, ClipboardList, Info } from 'lucide-react';
import { getApiBaseUrl } from './Auth';

export default function Tasks({ token }) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const API_BASE = getApiBaseUrl();

  const fetchTasks = async () => {
    try {
      const response = await fetch(`${API_BASE}/tasks/`);
      if (!response.ok) throw new Error('Failed to fetch tasks');
      const data = await response.json();
      setTasks(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    setSubmitting(true);
    setError('');

    try {
      const response = await fetch(`${API_BASE}/tasks/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title,
          description: description.trim() || null,
          completed: false,
        }),
      });

      if (!response.ok) throw new Error('Failed to create task');
      const newTask = await response.json();
      setTasks([newTask, ...tasks]);
      setTitle('');
      setDescription('');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggle = async (task) => {
    try {
      const response = await fetch(`${API_BASE}/tasks/${task.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: task.title,
          description: task.description,
          completed: !task.completed,
        }),
      });

      if (!response.ok) throw new Error('Failed to update task');
      const updatedTask = await response.json();
      setTasks(tasks.map((t) => (t.id === task.id ? updatedTask : t)));
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (taskId) => {
    try {
      const response = await fetch(`${API_BASE}/tasks/${taskId}`, {
        method: 'DELETE',
      });

      if (!response.ok) throw new Error('Failed to delete task');
      setTasks(tasks.filter((t) => t.id !== taskId));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '30px', maxWidth: '900px', margin: '0 auto' }}>
      
      {/* Create Task Form */}
      <div className="glass-panel animate-fade-in" style={{ padding: '24px' }}>
        <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <ClipboardList size={20} style={{ color: 'var(--accent-purple)' }} /> Create New Task
        </h3>
        <form onSubmit={handleCreate} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', alignItems: 'end' }}>
          <div style={{ gridColumn: 'span 2' }}>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px', color: 'var(--text-secondary)' }}>Task Title</label>
            <input 
              type="text" 
              required
              className="glass-input" 
              placeholder="What needs to be done?"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
          <div style={{ gridColumn: 'span 2' }}>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px', color: 'var(--text-secondary)' }}>Description (Optional)</label>
            <input 
              type="text" 
              className="glass-input" 
              placeholder="Add more details..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <div style={{ gridColumn: 'span 2', textAlign: 'right', marginTop: '4px' }}>
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? (
                <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} />
              ) : (
                <>
                  <Plus size={16} /> Add Task
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Task List */}
      <div className="glass-panel animate-fade-in" style={{ padding: '24px', minHeight: '300px' }}>
        <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '20px' }}>Your Tasks</h3>

        {error && (
          <div style={{ background: 'rgba(239, 68, 68, 0.15)', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: '8px', padding: '12px', marginBottom: '20px', color: '#fca5a5', fontSize: '13px' }}>
            {error}
          </div>
        )}

        {loading ? (
          <div style={{ display: 'flex', height: '200px', alignItems: 'center', justifyContent: 'center' }}>
            <Loader2 size={32} style={{ color: 'var(--accent-purple)', animation: 'spin 1s linear infinite' }} />
          </div>
        ) : tasks.length === 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', height: '200px', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)', gap: '12px' }}>
            <ClipboardList size={48} style={{ opacity: 0.3 }} />
            <p style={{ fontSize: '15px' }}>No tasks found. Create one above to get started!</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {tasks.map((task) => (
              <div 
                key={task.id} 
                className="glass-panel" 
                style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'space-between', 
                  padding: '16px 20px', 
                  background: task.completed ? 'rgba(255, 255, 255, 0.01)' : 'var(--glass-bg)',
                  borderColor: task.completed ? 'rgba(255, 255, 255, 0.03)' : 'var(--glass-border)'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px', flex: 1, marginRight: '16px' }}>
                  <button 
                    onClick={() => handleToggle(task)}
                    style={{ background: 'none', border: 'none', color: task.completed ? 'var(--accent-green)' : 'var(--text-secondary)', cursor: 'pointer', marginTop: '2px', outline: 'none' }}
                  >
                    {task.completed ? <CheckCircle size={20} /> : <Circle size={20} />}
                  </button>
                  <div style={{ flex: 1 }}>
                    <h4 style={{ 
                      fontSize: '15px', 
                      fontWeight: '500', 
                      textDecoration: task.completed ? 'line-through' : 'none', 
                      color: task.completed ? 'var(--text-secondary)' : 'var(--text-primary)',
                      transition: 'all 0.2s ease'
                    }}>
                      {task.title}
                    </h4>
                    {task.description && (
                      <p style={{ 
                        fontSize: '13px', 
                        color: 'var(--text-secondary)', 
                        marginTop: '4px',
                        textDecoration: task.completed ? 'line-through' : 'none'
                      }}>
                        {task.description}
                      </p>
                    )}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <span style={{ 
                    fontSize: '11px', 
                    fontWeight: '600', 
                    padding: '4px 8px', 
                    borderRadius: '12px',
                    background: task.completed ? 'rgba(16, 185, 129, 0.15)' : 'rgba(59, 130, 246, 0.15)',
                    color: task.completed ? '#6ee7b7' : '#93c5fd'
                  }}>
                    {task.completed ? 'Completed' : 'Pending'}
                  </span>
                  <button 
                    onClick={() => handleDelete(task.id)}
                    style={{ background: 'none', border: 'none', color: 'rgba(239, 68, 68, 0.6)', cursor: 'pointer', padding: '4px', transition: 'color 0.2s ease', outline: 'none' }}
                    onMouseEnter={(e) => e.currentTarget.style.color = 'var(--accent-red)'}
                    onMouseLeave={(e) => e.currentTarget.style.color = 'rgba(239, 68, 68, 0.6)'}
                  >
                    <Trash2 size={18} />
                  </button>
                </div>

              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
