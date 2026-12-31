import React, { useState, useRef, useEffect } from 'react';
import { Send, Mic, User, Bot, Volume2, VolumeX, StopCircle, Plus, Trash2, MessageSquare, Clock, ChevronLeft, ChevronRight, ArrowDown } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import axios from 'axios';

const INITIAL_BOT_MSG = { text: "Welcome to AI Virtual Assistant! 👋 I'm here to help you with any questions — whether it's about colleges, admissions, courses, fees, or anything else. Feel free to type or use your voice!", isBot: true };

const Chat = () => {
  // Chat history: array of { id, title, messages[], timestamp }
  const [chatHistory, setChatHistory] = useState(() => {
    const saved = localStorage.getItem('uniassist_chat_history');
    return saved ? JSON.parse(saved) : [];
  });
  const [activeChatId, setActiveChatId] = useState(() => {
    const saved = localStorage.getItem('uniassist_active_chat');
    return saved || null;
  });

  const [messages, setMessages] = useState([INITIAL_BOT_MSG]);
  const [input, setInput] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [showScrollBtn, setShowScrollBtn] = useState(false);
  const messagesEndRef = useRef(null);
  const messagesContainerRef = useRef(null);
  const sidebarListRef = useRef(null);
  const abortControllerRef = useRef(null);

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const recognition = SpeechRecognition ? new SpeechRecognition() : null;

  // Load active chat messages on mount
  useEffect(() => {
    if (activeChatId) {
      const chat = chatHistory.find(c => c.id === activeChatId);
      if (chat) {
        setMessages(chat.messages);
      }
    }
  }, []);

  // Auto-ask about college from URL param
  const [searchParams, setSearchParams] = useSearchParams();
  const collegeQueryHandled = useRef(false);
  useEffect(() => {
    const collegeName = searchParams.get('college');
    if (collegeName && !collegeQueryHandled.current) {
      collegeQueryHandled.current = true;
      // Clear param from URL
      setSearchParams({}, { replace: true });
      // Auto-send a question about this college
      const question = `Tell me about ${collegeName}`;
      setTimeout(() => handleSend(question), 300);
    }
  }, [searchParams]);

  // Save chat history to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('uniassist_chat_history', JSON.stringify(chatHistory));
  }, [chatHistory]);

  useEffect(() => {
    localStorage.setItem('uniassist_active_chat', activeChatId || '');
  }, [activeChatId]);

  // Auto-scroll to bottom on new messages or loading state change
  useEffect(() => {
    const timer = setTimeout(() => {
      const container = messagesContainerRef.current;
      if (container) {
        container.scrollTo({ top: container.scrollHeight, behavior: 'smooth' });
      }
    }, 50);
    return () => clearTimeout(timer);
  }, [messages, isLoading]);

  // Track scroll position in messages container
  useEffect(() => {
    const container = messagesContainerRef.current;
    if (!container) return;
    const handleScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = container;
      setShowScrollBtn(scrollHeight - scrollTop - clientHeight > 150);
    };
    container.addEventListener('scroll', handleScroll);
    return () => container.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Persist current messages to history
  const persistMessages = (msgs, chatId) => {
    setChatHistory(prev => {
      const idx = prev.findIndex(c => c.id === chatId);
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = { ...updated[idx], messages: msgs, timestamp: Date.now() };
        return updated;
      }
      return prev;
    });
  };

  const speak = (text) => {
    if (!voiceEnabled || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    window.speechSynthesis.speak(utterance);
  };

  const stopSpeech = () => {
    if (window.speechSynthesis) window.speechSynthesis.cancel();
  };

  // Derive a short title from the first user message
  const deriveTitle = (userMsg) => {
    const trimmed = userMsg.trim();
    return trimmed.length > 40 ? trimmed.substring(0, 40) + '…' : trimmed;
  };

  const handleNewChat = () => {
    stopSpeech();
    // Save current chat if it has user messages
    if (activeChatId && messages.length > 1) {
      persistMessages(messages, activeChatId);
    }
    const newId = 'chat_' + Date.now();
    const newChat = {
      id: newId,
      title: 'New Chat',
      messages: [INITIAL_BOT_MSG],
      timestamp: Date.now()
    };
    setChatHistory(prev => [newChat, ...prev]);
    setActiveChatId(newId);
    setMessages([INITIAL_BOT_MSG]);
    setInput('');
    setIsLoading(false);
  };

  const handleSelectChat = (chatId) => {
    if (chatId === activeChatId) return;
    stopSpeech();
    // Save current first
    if (activeChatId && messages.length > 1) {
      persistMessages(messages, activeChatId);
    }
    const chat = chatHistory.find(c => c.id === chatId);
    if (chat) {
      setActiveChatId(chatId);
      setMessages(chat.messages);
      setInput('');
      setIsLoading(false);
    }
  };

  const handleDeleteChat = (e, chatId) => {
    e.stopPropagation();
    stopSpeech();
    setChatHistory(prev => prev.filter(c => c.id !== chatId));
    if (chatId === activeChatId) {
      setActiveChatId(null);
      setMessages([INITIAL_BOT_MSG]);
    }
  };

  const handleClearAllHistory = () => {
    stopSpeech();
    setChatHistory([]);
    setActiveChatId(null);
    setMessages([INITIAL_BOT_MSG]);
    setInput('');
    setIsLoading(false);
  };

  const handleSend = async (textOveride) => {
    const textToSend = typeof textOveride === 'string' ? textOveride : input;
    if (!textToSend.trim()) return;

    // Auto-create a chat session if none active
    let currentChatId = activeChatId;
    if (!currentChatId) {
      const newId = 'chat_' + Date.now();
      const newChat = {
        id: newId,
        title: deriveTitle(textToSend),
        messages: [INITIAL_BOT_MSG],
        timestamp: Date.now()
      };
      setChatHistory(prev => [newChat, ...prev]);
      setActiveChatId(newId);
      currentChatId = newId;
    }

    const newMessages = [...messages, { text: textToSend, isBot: false }];
    setMessages(newMessages);
    setInput('');
    setIsLoading(true);

    // Update title if it was "New Chat"
    setChatHistory(prev => {
      const idx = prev.findIndex(c => c.id === currentChatId);
      if (idx >= 0 && prev[idx].title === 'New Chat') {
        const updated = [...prev];
        updated[idx] = { ...updated[idx], title: deriveTitle(textToSend) };
        return updated;
      }
      return prev;
    });

    try {
      abortControllerRef.current = new AbortController();
      const res = await axios.post('http://localhost:8000/api/chat', { message: textToSend }, {
        signal: abortControllerRef.current.signal
      });
      const botResponse = res.data.response;
      const updatedMessages = [...newMessages, { text: botResponse, isBot: true }];
      setMessages(updatedMessages);
      persistMessages(updatedMessages, currentChatId);
      speak(botResponse);
    } catch (error) {
      if (error.name === 'AbortError' || error.name === 'CanceledError') return;
      const errResponse = "I'm having trouble connecting to the server. Please ensure the backend is running.";
      const updatedMessages = [...newMessages, { text: errResponse, isBot: true }];
      setMessages(updatedMessages);
      persistMessages(updatedMessages, currentChatId);
      speak(errResponse);
    } finally {
      setIsLoading(false);
    }
  };

  const handleStopResponse = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      setIsLoading(false);
      stopSpeech();
    }
  };

  const handleMicClick = () => {
    if (!recognition) {
      alert("Speech recognition is not supported in this browser.");
      return;
    }
    if (isRecording) {
      recognition.stop();
      setIsRecording(false);
    } else {
      recognition.start();
      setIsRecording(true);
      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setInput(transcript);
        handleSend(transcript);
        setIsRecording(false);
      };
      recognition.onerror = () => setIsRecording(false);
      recognition.onend = () => setIsRecording(false);
    }
  };

  const formatTime = (timestamp) => {
    const d = new Date(timestamp);
    const now = new Date();
    const diffDays = Math.floor((now - d) / (1000 * 60 * 60 * 24));
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays}d ago`;
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  };

  return (
    <div className="chat-page">
      <div className="chat-page-header">
        <button
          className="sidebar-toggle-btn"
          onClick={() => setSidebarOpen(!sidebarOpen)}
          title={sidebarOpen ? "Hide sidebar" : "Show sidebar"}
        >
          {sidebarOpen ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
        </button>
        <h2>💬 AI Virtual Assistant</h2>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: '10px' }}>
          <button className="action-btn" onClick={stopSpeech} title="Stop Speech Output">
            <StopCircle size={20} />
          </button>
          <button className="action-btn" onClick={() => setVoiceEnabled(!voiceEnabled)} title={voiceEnabled ? "Mute" : "Unmute"}>
            {voiceEnabled ? <Volume2 size={20} /> : <VolumeX size={20} />}
          </button>
        </div>
      </div>

      <div className="chat-body-layout">
        {/* Sidebar */}
        <div className={`chat-sidebar ${sidebarOpen ? 'open' : ''}`}>
          <div className="chat-sidebar-header">
            <button className="new-chat-btn" onClick={handleNewChat} id="new-chat-button">
              <Plus size={18} />
              <span>New Chat</span>
            </button>
          </div>

          <div className="chat-sidebar-list-wrapper">
            <div className="chat-sidebar-list" ref={sidebarListRef}>
            {chatHistory.length === 0 && (
              <div className="chat-sidebar-empty">
                <MessageSquare size={28} strokeWidth={1.5} />
                <p>No conversations yet</p>
                <span>Start a new chat to begin</span>
              </div>
            )}
            {chatHistory.map(chat => (
              <div
                key={chat.id}
                className={`chat-history-item ${chat.id === activeChatId ? 'active' : ''}`}
                onClick={() => handleSelectChat(chat.id)}
              >
                <div className="chat-history-item-icon">
                  <MessageSquare size={16} />
                </div>
                <div className="chat-history-item-content">
                  <span className="chat-history-item-title">{chat.title}</span>
                  <span className="chat-history-item-time">
                    <Clock size={11} />
                    {formatTime(chat.timestamp)}
                  </span>
                </div>
                <button
                  className="chat-history-delete-btn"
                  onClick={(e) => handleDeleteChat(e, chat.id)}
                  title="Delete this chat"
                  id={`delete-chat-${chat.id}`}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
            </div>
            {chatHistory.length > 0 && (
              <div className="sidebar-scroll-nav">
                <button
                  className="sidebar-scroll-nav-btn"
                  onClick={() => sidebarListRef.current?.scrollTo({ top: 0, behavior: 'smooth' })}
                  title="Scroll to top"
                >
                  <ArrowDown size={14} style={{ transform: 'rotate(180deg)' }} />
                </button>
                <button
                  className="sidebar-scroll-nav-btn"
                  onClick={() => sidebarListRef.current?.scrollTo({ top: sidebarListRef.current.scrollHeight, behavior: 'smooth' })}
                  title="Scroll to bottom"
                >
                  <ArrowDown size={14} />
                </button>
              </div>
            )}
          </div>

          {chatHistory.length > 0 && (
            <div className="chat-sidebar-footer">
              <button className="clear-all-btn" onClick={handleClearAllHistory} id="clear-all-history-button">
                <Trash2 size={15} />
                <span>Clear all history</span>
              </button>
            </div>
          )}
        </div>

        {/* Main Chat Area */}
        <div className="chat-main-area">
          <div className="chat-container">
            <div className="messages-wrapper">
              <div className="messages" ref={messagesContainerRef}>
                {messages.map((msg, idx) => (
                  <div key={idx} className={`message ${msg.isBot ? 'bot' : 'user'}`}>
                    <div className={`avatar ${msg.isBot ? 'bot' : 'user'}`}>
                      {msg.isBot ? <Bot size={20} /> : <User size={20} />}
                    </div>
                    <div className="bubble">{msg.text}</div>
                  </div>
                ))}
                {isLoading && (
                  <div className="message bot">
                    <div className="avatar bot"><Bot size={20} /></div>
                    <div className="bubble typing-indicator">
                      <span></span><span></span><span></span>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
              <button
                className={`chat-scroll-bottom-btn ${showScrollBtn ? 'visible' : ''}`}
                onClick={scrollToBottom}
                title="Scroll to bottom"
                id="chat-scroll-bottom"
              >
                <ArrowDown size={18} />
              </button>
            </div>
            <div className="input-area">
              <input
                type="text" className="input-box"
                placeholder="Type your question..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                disabled={isLoading}
              />
              <button className={`action-btn ${isRecording ? 'recording' : ''}`} onClick={handleMicClick} disabled={isLoading}>
                <Mic size={20} />
              </button>
              {isLoading ? (
                <button className="action-btn danger" onClick={handleStopResponse} title="Stop Response">
                  <StopCircle size={20} />
                </button>
              ) : (
                <button className="action-btn primary" onClick={handleSend}>
                  <Send size={20} />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Chat;
