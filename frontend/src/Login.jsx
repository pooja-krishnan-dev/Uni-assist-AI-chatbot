import React, { useState } from 'react';
import axios from 'axios';
import { GraduationCap, Mail, Lock, User, ArrowRight, Sparkles, Eye, EyeOff } from 'lucide-react';
import './Login.css';

const Login = ({ onLogin }) => {
  const [isRegister, setIsRegister] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isRegister) {
        if (!formData.name || !formData.email || !formData.password) {
          setError('Please fill in all fields.');
          setLoading(false);
          return;
        }
        if (formData.password.length < 6) {
          setError('Password must be at least 6 characters.');
          setLoading(false);
          return;
        }
        const res = await axios.post('http://localhost:8000/api/auth/register', {
          name: formData.name,
          email: formData.email,
          password: formData.password,
        });
        onLogin(res.data.token, res.data.user);
      } else {
        if (!formData.email || !formData.password) {
          setError('Please fill in all fields.');
          setLoading(false);
          return;
        }
        const res = await axios.post('http://localhost:8000/api/auth/login', {
          email: formData.email,
          password: formData.password,
        });
        onLogin(res.data.token, res.data.user);
      }
    } catch (err) {
      setError(err.response?.data?.detail || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      {/* Animated background orbs */}
      <div className="login-bg-orb orb-1"></div>
      <div className="login-bg-orb orb-2"></div>
      <div className="login-bg-orb orb-3"></div>

      <div className="login-card">
        <div className="login-brand">
          <div className="login-logo">
            <GraduationCap size={32} />
          </div>
          <h1>CollegeHub India</h1>
          <p className="login-subtitle">
            <Sparkles size={14} />
            {isRegister ? 'Create your account' : 'Welcome back'}
          </p>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          {isRegister && (
            <div className="login-field animate-field" style={{ animationDelay: '0.1s' }}>
              <div className="field-icon">
                <User size={18} />
              </div>
              <input
                id="register-name"
                type="text"
                placeholder="Full Name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
          )}

          <div className="login-field animate-field" style={{ animationDelay: '0.2s' }}>
            <div className="field-icon">
              <Mail size={18} />
            </div>
            <input
              id="login-email"
              type="email"
              placeholder="Email Address"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
          </div>

          <div className="login-field animate-field" style={{ animationDelay: '0.3s' }}>
            <div className="field-icon">
              <Lock size={18} />
            </div>
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            />
            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword(!showPassword)}
              aria-label="Toggle password visibility"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          {error && (
            <div className="login-error">
              <span>{error}</span>
            </div>
          )}

          <button
            id="login-submit"
            type="submit"
            className={`login-btn ${loading ? 'loading' : ''}`}
            disabled={loading}
          >
            {loading ? (
              <div className="login-spinner"></div>
            ) : (
              <>
                {isRegister ? 'Create Account' : 'Sign In'}
                <ArrowRight size={18} />
              </>
            )}
          </button>
        </form>

        <div className="login-divider">
          <span>or</span>
        </div>

        <button
          id="toggle-auth-mode"
          className="login-toggle"
          onClick={() => {
            setIsRegister(!isRegister);
            setError('');
            setFormData({ name: '', email: '', password: '' });
          }}
        >
          {isRegister
            ? 'Already have an account? Sign In'
            : "Don't have an account? Sign Up"}
        </button>
      </div>
    </div>
  );
};

export default Login;
