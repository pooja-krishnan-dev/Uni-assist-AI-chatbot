import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, MapPin, Calendar, Trophy, ExternalLink, BookOpen, CheckCircle } from 'lucide-react';
import colleges from './collegeData';

const CollegeDetail = () => {
  const { id } = useParams();
  const college = colleges.find(c => c.id === parseInt(id));

  if (!college) {
    return (
      <div className="college-detail-page">
        <div className="cd-container">
          <h2 style={{ textAlign: 'center', padding: '100px 0' }}>College not found</h2>
          <Link to="/" className="cd-back-link"><ArrowLeft size={18} /> Back to Home</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="college-detail-page">
      {/* Hero Banner */}
      <div className="cd-hero" style={{ background: college.gradient }}>
        <div className="cd-hero-overlay" />
        <div className="cd-hero-content">
          <Link to="/" className="cd-back-link">
            <ArrowLeft size={18} /> Back to Colleges
          </Link>
          <div className="cd-hero-logo">{college.logo}</div>
          <h1 className="cd-hero-title">{college.name}</h1>
          <p className="cd-hero-fullname">{college.fullName}</p>
          <div className="cd-hero-tags">
            <span className="cd-tag"><MapPin size={14} /> {college.location}</span>
            <span className="cd-tag"><Calendar size={14} /> Est. {college.established}</span>
            <span className="cd-tag"><Trophy size={14} /> {college.ranking}</span>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="cd-container">
        <div className="cd-grid">
          {/* About */}
          <div className="cd-card cd-about">
            <h2 className="cd-card-title">About</h2>
            <p className="cd-description">{college.description}</p>
            <a href={college.website} target="_blank" rel="noopener noreferrer" className="cd-website-btn">
              Visit Official Website <ExternalLink size={16} />
            </a>
          </div>

          {/* Key Highlights */}
          <div className="cd-card">
            <h2 className="cd-card-title">Key Highlights</h2>
            <ul className="cd-highlights">
              {college.highlights.map((h, i) => (
                <li key={i} className="cd-highlight-item">
                  <CheckCircle size={18} style={{ color: college.color, flexShrink: 0 }} />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Programs Offered */}
          <div className="cd-card">
            <h2 className="cd-card-title"><BookOpen size={20} /> Programs Offered</h2>
            <div className="cd-courses">
              {college.courses.map((c, i) => (
                <span key={i} className="cd-course-chip" style={{ borderColor: college.color + '44', color: college.color }}>
                  {c}
                </span>
              ))}
            </div>
          </div>

          {/* Admission */}
          <div className="cd-card">
            <h2 className="cd-card-title">Admission Process</h2>
            <div className="cd-admission-info">
              <div className="cd-admission-badge" style={{ background: college.gradient }}>
                {college.admission}
              </div>
              <p className="cd-admission-text">
                Admissions are highly competitive. Visit the official website for the latest cutoffs, counseling dates, and application deadlines.
              </p>
            </div>
          </div>
        </div>

        {/* Stats Bar */}
        <div className="cd-stats-bar">
          <div className="cd-stat">
            <span className="cd-stat-label">Type</span>
            <span className="cd-stat-value">{college.type}</span>
          </div>
          <div className="cd-stat">
            <span className="cd-stat-label">Established</span>
            <span className="cd-stat-value">{college.established}</span>
          </div>
          <div className="cd-stat">
            <span className="cd-stat-label">NIRF Rank</span>
            <span className="cd-stat-value">{typeof college.nirf === 'number' ? `#${college.nirf}` : `NAAC ${college.nirf}`}</span>
          </div>
          <div className="cd-stat">
            <span className="cd-stat-label">Location</span>
            <span className="cd-stat-value">{college.location}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CollegeDetail;
