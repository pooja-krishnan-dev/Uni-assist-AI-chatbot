import React, { useState, useEffect, useCallback } from 'react';
import { ArrowUp } from 'lucide-react';
import { useLocation } from 'react-router-dom';

const ScrollToTop = () => {
  const [visible, setVisible] = useState(false);
  const location = useLocation();

  const getScrollContainer = useCallback(() => {
    // On chat page, use the messages container
    if (location.pathname === '/chat') {
      return document.querySelector('.messages');
    }
    return document.querySelector('.main-page-content');
  }, [location.pathname]);

  // Reset scroll position on route change (except chat)
  useEffect(() => {
    if (location.pathname !== '/chat') {
      const container = document.querySelector('.main-page-content');
      if (container) {
        container.scrollTo({ top: 0 });
      }
    }
    setVisible(false);
  }, [location.pathname]);

  useEffect(() => {
    // Small delay to let DOM render
    const timer = setTimeout(() => {
      const container = getScrollContainer();
      if (!container) return;

      const handleScroll = () => {
        setVisible(container.scrollTop > 200);
      };

      handleScroll(); // check initial
      container.addEventListener('scroll', handleScroll);

      // Cleanup
      return () => container.removeEventListener('scroll', handleScroll);
    }, 100);

    return () => clearTimeout(timer);
  }, [location.pathname, getScrollContainer]);

  const scrollToTop = () => {
    const container = getScrollContainer();
    if (container) {
      container.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <button
      className={`scroll-to-top-btn ${visible ? 'visible' : ''}`}
      onClick={scrollToTop}
      aria-label="Scroll to top"
      title="Scroll to top"
      id="scroll-to-top"
    >
      <ArrowUp size={20} />
    </button>
  );
};

export default ScrollToTop;
