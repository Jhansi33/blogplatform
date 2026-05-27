import React from 'react';
import { BookOpen } from 'lucide-react';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="footer glass-panel">
      <div className="footer-content">
        <div className="footer-brand">
          <BookOpen size={18} className="footer-logo-icon" />
          <span className="footer-brand-name">Blog<span>Glow</span></span>
        </div>
        <p className="footer-text">
          &copy; {new Date().getFullYear()} BlogGlow Platform. All rights reserved. Created with passion.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
