import React, { useState, useRef, useEffect } from 'react';
import { Send, Mic, Bot, User, X, MessageCircle, Volume2, VolumeX, StopCircle } from 'lucide-react';
import axios from 'axios';

const ChatWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { text: "Welcome to AI Virtual Assistant! 👋 I'm here to help you with any questions — colleges, admissions, courses, fees, or anything else!", isBot: true }
  ]);
  const [input, setInput] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const abortControllerRef = useRef(null);
  const inputRef = useRef(null);

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const recognition = SpeechRecognition ? new SpeechRecognition() : null;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  const speak = (text) => {
    if (!voiceEnabled || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    window.speechSynthesis.speak(utterance);
  };

  const stopSpeech = () => {
    if (window.speechSynthesis) window.speechSynthesis.cancel();
  };

  const handleSend = async (textOverride) => {
    const textToSend = typeof textOverride === 'string' ? textOverride : input;
    if (!textToSend.trim()) return;

    const newMessages = [...messages, { text: textToSend, isBot: false }];
    setMessages(newMessages);
    setInput('');
    setIsLoading(true);

    try {
      abortControllerRef.current = new AbortController();
      const res = await axios.post('http://localhost:8000/api/chat', { message: textToSend }, {
        signal: abortControllerRef.current.signal
      });
      const botResponse = res.data.response;
      setMessages([...newMessages, { text: botResponse, isBot: true }]);
      speak(botResponse);
    } catch (error) {
      if (error.name === 'AbortError') return;
      const errResponse = "I'm having trouble connecting. Please ensure the backend is running.";
      setMessages([...newMessages, { text: errResponse, isBot: true }]);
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

  return (
    <>
      {/* Floating Button */}
      <button
        id="chat-toggle-btn"
        className={`chat-fab ${isOpen ? 'open' : ''}`}
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Toggle AI Chat"
      >
        {isOpen ? <X size={24} /> : <MessageCircle size={24} />}
        {!isOpen && <span className="chat-fab-badge">AI</span>}
      </button>

      {/* Chat Panel */}
      <div className={`chat-widget ${isOpen ? 'open' : ''}`}>
        {/* Header */}
        <div className="cw-header">
          <div className="cw-header-left">
            <div className="cw-bot-avatar"><Bot size={20} /></div>
            <div>
              <h3 className="cw-header-title">AI Virtual Assistant</h3>
              <span className="cw-header-status">● Online</span>
            </div>
          </div>
          <div className="cw-header-actions">
            <button className="cw-icon-btn" onClick={stopSpeech} title="Stop speech">
              <StopCircle size={16} />
            </button>
            <button className="cw-icon-btn" onClick={() => setVoiceEnabled(!voiceEnabled)} title={voiceEnabled ? 'Mute' : 'Unmute'}>
              {voiceEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
            </button>
            <button className="cw-icon-btn" onClick={() => setIsOpen(false)} title="Close">
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Messages */}
        <div className="cw-messages">
          {messages.map((msg, idx) => (
            <div key={idx} className={`cw-message ${msg.isBot ? 'bot' : 'user'}`}>
              <div className={`cw-msg-avatar ${msg.isBot ? 'bot' : 'user'}`}>
                {msg.isBot ? <Bot size={14} /> : <User size={14} />}
              </div>
              <div className="cw-msg-bubble">{msg.text}</div>
            </div>
          ))}
          {isLoading && (
            <div className="cw-message bot">
              <div className="cw-msg-avatar bot"><Bot size={14} /></div>
              <div className="cw-msg-bubble cw-typing">
                <span></span><span></span><span></span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="cw-input-area">
          <input
            ref={inputRef}
            type="text"
            className="cw-input"
            placeholder="Ask me anything..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            disabled={isLoading}
          />
          <button
            className={`cw-input-btn mic ${isRecording ? 'recording' : ''}`}
            onClick={handleMicClick}
            disabled={isLoading}
          >
            <Mic size={16} />
          </button>
          {isLoading ? (
            <button className="cw-input-btn stop" onClick={handleStopResponse}>
              <StopCircle size={16} />
            </button>
          ) : (
            <button className="cw-input-btn send" onClick={handleSend}>
              <Send size={16} />
            </button>
          )}
        </div>
      </div>
    </>
  );
};

export default ChatWidget;
