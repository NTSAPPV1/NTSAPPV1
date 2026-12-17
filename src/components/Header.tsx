import React from 'react';
import './Header.css';

interface HeaderProps {
  onOpenLogin: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenLogin }) => {
  return (
    <header className="vec-header">
      <div className="vec-header-inner">
        <a
          href="#top"
          className="vec-header-logos-link"
          aria-label="Velammal Engineering College — Accreditations and Ratings"
        >
          <img
            src="/images/icons.jpg"
            alt="Velammal Engineering College — NAAC Grade A, NBA, TUV India ISO 9001:2015, QS I-GAUGE Diamond, TNEA Code 1120"
            className="vec-header-logos-img"
            width={1024}
            height={179}
          />
        </a>

        <button
          type="button"
          className="vec-login-btn"
          onClick={onOpenLogin}
        >
          <svg
            className="vec-login-icon"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M12 12c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm0 2c-3.33 0-10 1.67-10 5v2h20v-2c0-3.33-6.67-5-10-5z" />
          </svg>
          <span>Login</span>
        </button>
      </div>
    </header>
  );
};
