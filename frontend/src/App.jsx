import React, { useState, useEffect } from 'react';
import { LayoutDashboard, CheckSquare, MessageSquare, LogOut, User as UserIcon } from 'lucide-react';
import Auth from './components/Auth';
import Tasks from './components/Tasks';
import Chat from './components/Chat';

function App() {
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [username, setUsername] = useState(localStorage.getItem('username') || '');
  const [activeTab, setActiveTab] = useState('tasks'); // 'tasks' or 'chat'

  const handleLoginSuccess = (newToken, newUsername) => {
    setToken(newToken);
    setUsername(newUsername);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    setToken('');
    setUsername('');
  };

  if (!token) {
    return <Auth onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      
      {/* Top Navigation Bar */}
      <header className="glass-panel" style={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'space-between', 
        padding: '16px 32px', 
        borderRadius: '0 0 16px 16px',
        margin: '0 0 30px 0',
        borderTop: 'none',
        background: 'rgba(15, 12, 38, 0.6)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ background: 'rgba(255,255,255,0.05)', borderRadius: '8px', padding: '6px', display: 'flex' }}>
            <LayoutDashboard size={20} style={{ color: 'var(--accent-purple)' }} />
          </div>
          <h1 style={{ fontSize: '18px', fontWeight: '700', letterSpacing: '0.5px' }}>
            Task Workspace
          </h1>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(255, 255, 255, 0.03)', padding: '6px 14px', borderRadius: '20px', border: '1px solid var(--glass-border)' }}>
            <UserIcon size={14} style={{ color: 'var(--text-secondary)' }} />
            <span style={{ fontSize: '13px', fontWeight: '500', color: 'var(--text-primary)' }}>{username}</span>
          </div>
          <button onClick={handleLogout} className="btn-secondary" style={{ padding: '8px 16px', fontSize: '13px' }}>
            <LogOut size={14} /> Logout
          </button>
        </div>
      </header>

      {/* Main Workspace Layout */}
      <div style={{ display: 'flex', flex: 1, padding: '0 32px 32px 32px', gap: '30px', maxWidth: '1400px', width: '100%', margin: '0 auto' }}>
        
        {/* Sidebar */}
        <aside className="glass-panel" style={{ width: '240px', padding: '24px 16px', display: 'flex', flexDirection: 'column', gap: '8px', alignSelf: 'flex-start' }}>
          <button 
            onClick={() => setActiveTab('tasks')}
            className={activeTab === 'tasks' ? 'btn-primary' : 'btn-secondary'}
            style={{ 
              width: '100%', 
              justifyContent: 'flex-start',
              background: activeTab === 'tasks' ? undefined : 'transparent',
              border: activeTab === 'tasks' ? undefined : 'none',
              padding: '12px 16px'
            }}
          >
            <CheckSquare size={18} /> Tasks Dashboard
          </button>
          
          <button 
            onClick={() => setActiveTab('chat')}
            className={activeTab === 'chat' ? 'btn-primary' : 'btn-secondary'}
            style={{ 
              width: '100%', 
              justifyContent: 'flex-start',
              background: activeTab === 'chat' ? undefined : 'transparent',
              border: activeTab === 'chat' ? undefined : 'none',
              padding: '12px 16px'
            }}
          >
            <MessageSquare size={18} /> AI Assistant Chat
          </button>
        </aside>

        {/* Content Panel */}
        <main style={{ flex: 1 }}>
          {activeTab === 'tasks' ? (
            <Tasks token={token} />
          ) : (
            <Chat token={token} />
          )}
        </main>

      </div>
      
    </div>
  );
}

export default App;
