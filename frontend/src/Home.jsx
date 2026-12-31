import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, MapPin, Calendar, Trophy, ArrowRight, Sparkles, GraduationCap, TrendingUp, Users, Star, ChevronDown, MessageSquare } from 'lucide-react';
import colleges from './collegeData';
import './Home.css';

const Home = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('All');
  const [visibleCards, setVisibleCards] = useState(new Set());
  const navigate = useNavigate();

  const types = ['All', 'Engineering & Technology', 'Management', 'Medical', 'Research & Science', 'Liberal Arts & Sciences', 'Multidisciplinary'];

  const filteredColleges = colleges.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.location.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = selectedType === 'All' || c.type === selectedType;
    return matchesSearch && matchesType;
  });

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            setVisibleCards(prev => new Set([...prev, entry.target.dataset.id]));
          }
        });
      },
      { threshold: 0.1 }
    );
    document.querySelectorAll('.college-card').forEach(card => observer.observe(card));
    return () => observer.disconnect();
  }, [filteredColleges]);

  const scrollToColleges = () => {
    document.getElementById('colleges-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-bg-elements">
          <div className="hero-orb orb-a"></div>
          <div className="hero-orb orb-b"></div>
          <div className="hero-orb orb-c"></div>
          <div className="hero-grid-overlay"></div>
        </div>
        <div className="hero-content">
          <div className="hero-badge">
            <Sparkles size={14} className="badge-sparkle" />
            <span>India's Premier College Discovery Platform</span>
          </div>
          <h1 className="hero-title">
            Discover India's <br />
            <span className="hero-gradient-text">Top Colleges</span>
          </h1>
          <p className="hero-subtitle">
            Explore the most prestigious institutions across India — from IITs & IIMs to AIIMS & IISc. 
            Get AI-powered guidance for your academic journey.
          </p>
          <div className="hero-stats">
            <div className="hero-stat">
              <GraduationCap size={20} />
              <div><strong>13+</strong><span>Top Colleges</span></div>
            </div>
            <div className="hero-stat-divider"></div>
            <div className="hero-stat">
              <TrendingUp size={20} />
              <div><strong>₹35L</strong><span>Avg Top Package</span></div>
            </div>
            <div className="hero-stat-divider"></div>
            <div className="hero-stat">
              <Users size={20} />
              <div><strong>10L+</strong><span>Students</span></div>
            </div>
          </div>
          <div className="hero-cta-group">
            <button className="hero-cta-primary" onClick={scrollToColleges}>
              Explore Colleges <ArrowRight size={18} />
            </button>
            <Link to="/chat" className="hero-cta-secondary">
              AI Chat Assistant <Sparkles size={16} />
            </Link>
          </div>
          <button className="scroll-indicator" onClick={scrollToColleges}>
            <ChevronDown size={20} />
          </button>
        </div>
      </section>

      {/* Colleges Section */}
      <section id="colleges-section" className="colleges-section">
        <div className="section-header">
          <h2 className="section-title">
            <Star size={24} className="section-icon" />
            Famous Colleges in India
          </h2>
          <p className="section-subtitle">Handpicked institutions that have shaped India's academic excellence</p>
        </div>

        {/* Filters */}
        <div className="filters-bar">
          <div className="search-wrapper">
            <Search size={18} className="search-icon" />
            <input
              id="college-search"
              type="text"
              placeholder="Search colleges, cities..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>
          <div className="type-filters">
            {types.map(type => (
              <button
                key={type}
                className={`type-chip ${selectedType === type ? 'active' : ''}`}
                onClick={() => setSelectedType(type)}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        {/* College Grid */}
        <div className="college-grid">
          {filteredColleges.map((college, index) => (
            <Link
              to={`/college/${college.id}`}
              key={college.id}
              className={`college-card ${visibleCards.has(String(college.id)) ? 'visible' : ''}`}
              data-id={college.id}
              style={{ animationDelay: `${index * 0.08}s` }}
            >
              <div className="cc-header" style={{ background: college.gradient }}>
                <div className="cc-logo">{college.logo}</div>
                <div className="cc-rank-badge">{typeof college.nirf === 'number' ? `NIRF #${college.nirf}` : `NAAC ${college.nirf}`}</div>
              </div>
              <div className="cc-body">
                <h3 className="cc-name">{college.name}</h3>
                <p className="cc-fullname">{college.fullName}</p>
                <div className="cc-meta">
                  <span className="cc-meta-item">
                    <MapPin size={13} /> {college.location}
                  </span>
                  <span className="cc-meta-item">
                    <Calendar size={13} /> Est. {college.established}
                  </span>
                </div>
                <div className="cc-type-badge" style={{ color: college.color, background: college.color + '15', borderColor: college.color + '30' }}>
                  {college.type}
                </div>
                <p className="cc-desc">{college.description.substring(0, 120)}...</p>
                <div className="cc-footer">
                  <span className="cc-courses-count">{college.courses.length} Programs</span>
                  <button
                    className="cc-ai-chat-btn"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      navigate(`/chat?college=${encodeURIComponent(college.name)}`);
                    }}
                    title={`Ask AI about ${college.name}`}
                  >
                    <MessageSquare size={14} /> Ask AI
                  </button>
                  <span className="cc-view-more">
                    View Details <ArrowRight size={14} />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {filteredColleges.length === 0 && (
          <div className="no-results">
            <Search size={48} />
            <h3>No colleges found</h3>
            <p>Try adjusting your search or filters</p>
          </div>
        )}
      </section>

      {/* Footer */}
      <footer className="site-footer">
        <div className="footer-content">
          <div className="footer-brand">
            <GraduationCap size={24} />
            <span>CollegeHub India</span>
          </div>
          <p className="footer-tagline">Your gateway to India's finest educational institutions</p>
          <div className="footer-links">
            <Link to="/">Home</Link>
            <Link to="/chat">AI Assistant</Link>
            <Link to="/admin">Admin</Link>
          </div>
          <p className="footer-copy">© 2026 CollegeHub India. Built with ❤️ for students.</p>
        </div>
      </footer>
    </div>
  );
};

export default Home;
