import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Loader2, Sparkles } from 'lucide-react';
import { getApiBaseUrl } from './Auth';

export default function Chat({ token }) {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Hello! I am your AI assistant. How can I help you manage your tasks today?' }
  ]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const messagesEndRef = useRef(null);

  const API_BASE = getApiBaseUrl();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, sending]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || sending) return;

    const userMessage = input.trim();
    setInput('');
    setMessages((prev) => [...prev, { role: 'user', content: userMessage }]);
    setSending(true);
    setError('');

    try {
      const response = await fetch(`${API_BASE}/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ prompt: userMessage }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.detail || 'Failed to get response from AI');
      }

      setMessages((prev) => [...prev, { role: 'assistant', content: data.response }]);
    } catch (err) {
      setError(err.message);
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: `❌ Error: ${err.message}`, isError: true }
      ]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="glass-panel animate-fade-in" style={{ display: 'flex', flexDirection: 'column', height: '650px', maxWidth: '800px', margin: '0 auto', overflow: 'hidden' }}>
      
      {/* Chat Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyBetween: 'space-between', padding: '20px 24px', borderBottom: '1px solid var(--glass-border)', background: 'rgba(255, 255, 255, 0.02)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ background: 'linear-gradient(135deg, var(--accent-purple) 0%, var(--accent-blue) 100%)', borderRadius: '10px', padding: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Sparkles size={18} style={{ color: 'white' }} />
          </div>
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: '600' }}>Azure GenAI Chat</h3>
            <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Powered by Azure OpenAI Service</p>
          </div>
        </div>
      </div>

      {/* Messages Area */}
      <div style={{ flex: 1, padding: '24px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {messages.map((msg, index) => {
          const isUser = msg.role === 'user';
          return (
            <div 
              key={index} 
              style={{ 
                display: 'flex', 
                gap: '12px', 
                flexDirection: isUser ? 'row-reverse' : 'row',
                alignItems: 'flex-start',
                animation: 'fadeIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards'
              }}
            >
              {/* Avatar */}
              <div style={{ 
                background: isUser ? 'var(--accent-purple)' : 'rgba(255, 255, 255, 0.05)', 
                border: isUser ? 'none' : '1px solid var(--glass-border)',
                borderRadius: '50%', 
                width: '36px', 
                height: '36px', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                flexShrink: 0
              }}>
                {isUser ? <User size={16} style={{ color: 'white' }} /> : <Bot size={16} style={{ color: 'var(--accent-blue)' }} />}
              </div>

              {/* Message Bubble */}
              <div style={{ 
                maxWidth: '75%', 
                background: isUser 
                  ? 'linear-gradient(135deg, rgba(139, 92, 246, 0.3) 0%, rgba(59, 130, 246, 0.3) 100%)' 
                  : 'rgba(255, 255, 255, 0.04)',
                border: '1px solid',
                borderColor: isUser ? 'rgba(139, 92, 246, 0.2)' : 'var(--glass-border)',
                borderRadius: isUser ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                padding: '12px 18px',
                color: msg.isError ? '#fca5a5' : 'var(--text-primary)',
                fontSize: '14px',
                lineHeight: '1.5',
                whiteSpace: 'pre-line'
              }}>
                {msg.content}
              </div>
            </div>
          );
        })}

        {sending && (
          <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
            <div style={{ 
              background: 'rgba(255, 255, 255, 0.05)', 
              border: '1px solid var(--glass-border)',
              borderRadius: '50%', 
              width: '36px', 
              height: '36px', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center'
            }}>
              <Bot size={16} style={{ color: 'var(--accent-blue)' }} />
            </div>
            <div style={{ 
              background: 'rgba(255, 255, 255, 0.04)',
              border: '1px solid var(--glass-border)',
              borderRadius: '16px 16px 16px 4px',
              padding: '12px 18px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              color: 'var(--text-secondary)',
              fontSize: '14px'
            }}>
              <Loader2 size={16} className="animate-pulse-slow" style={{ animation: 'spin 1s linear infinite' }} />
              Thinking...
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <form onSubmit={handleSend} style={{ display: 'flex', gap: '12px', padding: '20px 24px', borderTop: '1px solid var(--glass-border)', background: 'rgba(0, 0, 0, 0.15)' }}>
        <input 
          type="text" 
          className="glass-input" 
          placeholder="Ask me anything..." 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={sending}
          style={{ flex: 1 }}
        />
        <button type="submit" className="btn-primary" disabled={sending || !input.trim()} style={{ width: '48px', height: '44px', padding: '0', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '8px' }}>
          <Send size={18} />
        </button>
      </form>

    </div>
  );
}
