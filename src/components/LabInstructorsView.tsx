import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { LanguageSelector } from './LanguageSelector';
import './LabInstructorsView.css';

interface LabInstructorsViewProps {
  onBack: () => void;
  onLogout: () => void;
}

interface DepartmentItem {
  id: string;
  code: string;
  name: string;
  accent: string;
  gradientStart: string;
  gradientEnd: string;
  cardBg: string;
  cardBorder: string;
  renderIcon: () => React.ReactNode;
}

const DEPARTMENTS: DepartmentItem[] = [
  {
    id: 'ai-ds',
    code: 'AI & DS',
    name: 'Artificial Intelligence & Data Science',
    accent: '#4f5bd5',
    gradientStart: '#8b95f6',
    gradientEnd: '#5a67d8',
    cardBg: '#f6f7fe',
    cardBorder: '#dfe3fa',
    renderIcon: () => (
      <svg viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="4" y="8" width="16" height="11" rx="3" fill="#ffffff" stroke="none" />
        <line x1="12" y1="4" x2="12" y2="8" stroke="#ffffff" strokeWidth="2" />
        <circle cx="12" cy="3.5" r="1.5" fill="#ffffff" stroke="none" />
        <circle cx="9" cy="13" r="1.4" fill="#5a67d8" stroke="none" />
        <circle cx="15" cy="13" r="1.4" fill="#5a67d8" stroke="none" />
        <line x1="9.5" y1="16.5" x2="14.5" y2="16.5" stroke="#5a67d8" strokeWidth="1.6" />
        <line x1="2" y1="13" x2="4" y2="13" stroke="#ffffff" strokeWidth="2" />
        <line x1="20" y1="13" x2="22" y2="13" stroke="#ffffff" strokeWidth="2" />
      </svg>
    ),
  },
  {
    id: 'auto',
    code: 'AUTO',
    name: 'Automotive Engineering',
    accent: '#e53935',
    gradientStart: '#ff7675',
    gradientEnd: '#e53935',
    cardBg: '#fff6f6',
    cardBorder: '#fadbd8',
    renderIcon: () => (
      <svg viewBox="0 0 24 24" fill="none">
        <path
          d="M5 11l1.8-4.5A2 2 0 0 1 8.65 5.2h6.7a2 2 0 0 1 1.85 1.3L19 11v6a1 1 0 0 1-1 1h-1a1 1 0 0 1-1-1v-1H8v1a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-6z"
          fill="#ffffff"
        />
        <circle cx="7.5" cy="13.5" r="1.3" fill="#e53935" />
        <circle cx="16.5" cy="13.5" r="1.3" fill="#e53935" />
        <path d="M7.5 10.5l1.1-3.2h6.8l1.1 3.2H7.5z" fill="#e53935" opacity="0.25" />
      </svg>
    ),
  },
  {
    id: 'civil',
    code: 'CIVIL',
    name: 'Civil Engineering',
    accent: '#795548',
    gradientStart: '#bcaaa4',
    gradientEnd: '#795548',
    cardBg: '#faf7f5',
    cardBorder: '#e8ddd8',
    renderIcon: () => (
      <svg viewBox="0 0 24 24" fill="#ffffff">
        <rect x="4" y="4" width="9" height="16" rx="1" />
        <rect x="14" y="9" width="6" height="11" rx="1" />
        <rect x="6" y="6.5" width="2" height="2" fill="#795548" />
        <rect x="9.5" y="6.5" width="2" height="2" fill="#795548" />
        <rect x="6" y="10" width="2" height="2" fill="#795548" />
        <rect x="9.5" y="10" width="2" height="2" fill="#795548" />
        <rect x="6" y="13.5" width="2" height="2" fill="#795548" />
        <rect x="9.5" y="13.5" width="2" height="2" fill="#795548" />
        <rect x="16" y="11.5" width="2" height="2" fill="#795548" />
        <rect x="16" y="15" width="2" height="2" fill="#795548" />
      </svg>
    ),
  },
  {
    id: 'cse',
    code: 'CSE',
    name: 'Computer Science & Engineering',
    accent: '#1e88e5',
    gradientStart: '#64b5f6',
    gradientEnd: '#1976d2',
    cardBg: '#f3f9ff',
    cardBorder: '#d3e8fc',
    renderIcon: () => (
      <svg viewBox="0 0 24 24" fill="none">
        <rect x="3" y="4.5" width="18" height="12.5" rx="2" fill="#ffffff" />
        <path d="M8 19.5h8" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
        <path d="M12 17v2.5" stroke="#ffffff" strokeWidth="2" />
        <path d="M9 9l-2.2 2L9 13M15 9l2.2 2L15 13M13 8.5l-2 5" stroke="#1976d2" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    id: 'cse-cs',
    code: 'CSE-CS',
    name: 'Cyber Security',
    accent: '#8e24aa',
    gradientStart: '#ba68c8',
    gradientEnd: '#7b1fa2',
    cardBg: '#faf4fc',
    cardBorder: '#ebd6f3',
    renderIcon: () => (
      <svg viewBox="0 0 24 24" fill="none">
        <path d="M12 3L5 6v5.5c0 4.5 3 8.5 7 9.5 4-1 7-5 7-9.5V6l-7-3z" fill="#ffffff" />
        <rect x="9.5" y="11" width="5" height="4.2" rx="1" fill="#7b1fa2" />
        <path d="M10.5 11V9.5a1.5 1.5 0 0 1 3 0V11" stroke="#7b1fa2" strokeWidth="1.4" />
        <circle cx="12" cy="13" r="0.7" fill="#ffffff" />
      </svg>
    ),
  },
  {
    id: 'ei',
    code: 'E&I',
    name: 'Electronics & Instrumentation',
    accent: '#00897b',
    gradientStart: '#4db6ac',
    gradientEnd: '#00796b',
    cardBg: '#f2faf9',
    cardBorder: '#cdebe7',
    renderIcon: () => (
      <svg viewBox="0 0 24 24" fill="none">
        <rect x="3" y="5" width="18" height="14" rx="2" fill="#ffffff" />
        <path d="M5.5 12h3l1.8-4 2.6 8 2-4h3.6" stroke="#00796b" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    id: 'ece',
    code: 'ECE',
    name: 'Electronics & Communication',
    accent: '#3949ab',
    gradientStart: '#7986cb',
    gradientEnd: '#303f9f',
    cardBg: '#f4f6fc',
    cardBorder: '#d6dcf5',
    renderIcon: () => (
      <svg viewBox="0 0 24 24" fill="none">
        <rect x="7" y="7" width="10" height="10" rx="1.5" fill="#ffffff" />
        <rect x="9.5" y="9.5" width="5" height="5" rx="0.8" fill="#303f9f" />
        <path d="M9 4v3M12 4v3M15 4v3M9 17v3M12 17v3M15 17v3M4 9h3M4 12h3M4 15h3M17 9h3M17 12h3M17 15h3" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'eee',
    code: 'EEE',
    name: 'Electrical & Electronics',
    accent: '#f59e0b',
    gradientStart: '#ffd54f',
    gradientEnd: '#f59e0b',
    cardBg: '#fffbf2',
    cardBorder: '#fce8b8',
    renderIcon: () => (
      <svg viewBox="0 0 24 24" fill="#ffffff">
        <path d="M13.5 3L6 13.5h5.5L10.5 21 18 10.5h-5.5L13.5 3z" />
      </svg>
    ),
  },
  {
    id: 'it',
    code: 'IT',
    name: 'Information Technology',
    accent: '#546e7a',
    gradientStart: '#90a4ae',
    gradientEnd: '#455a64',
    cardBg: '#f5f7f8',
    cardBorder: '#d8e0e4',
    renderIcon: () => (
      <svg viewBox="0 0 24 24" fill="none">
        <rect x="4" y="4.5" width="16" height="4" rx="1" fill="#ffffff" />
        <rect x="4" y="10" width="16" height="4" rx="1" fill="#ffffff" />
        <rect x="4" y="15.5" width="16" height="4" rx="1" fill="#ffffff" />
        <circle cx="7" cy="6.5" r="0.9" fill="#455a64" />
        <circle cx="7" cy="12" r="0.9" fill="#455a64" />
        <circle cx="7" cy="17.5" r="0.9" fill="#455a64" />
        <line x1="11" y1="6.5" x2="17" y2="6.5" stroke="#455a64" strokeWidth="1.4" strokeLinecap="round" />
        <line x1="11" y1="12" x2="17" y2="12" stroke="#455a64" strokeWidth="1.4" strokeLinecap="round" />
        <line x1="11" y1="17.5" x2="17" y2="17.5" stroke="#455a64" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'mech',
    code: 'MECH',
    name: 'Mechanical Engineering',
    accent: '#f4511e',
    gradientStart: '#ff8a65',
    gradientEnd: '#e64a19',
    cardBg: '#fff6f3',
    cardBorder: '#fcdcd1',
    renderIcon: () => (
      <svg viewBox="0 0 24 24" fill="#ffffff">
        <path d="M19.14 12.94a7.43 7.43 0 0 0 .05-.94 7.43 7.43 0 0 0-.05-.94l2.03-1.58a.5.5 0 0 0 .12-.64l-1.92-3.32a.5.5 0 0 0-.6-.22l-2.39.96a7.2 7.2 0 0 0-1.63-.94l-.36-2.54a.5.5 0 0 0-.49-.42h-3.84a.5.5 0 0 0-.49.42l-.36 2.54c-.58.23-1.12.54-1.63.94l-2.39-.96a.5.5 0 0 0-.6.22L2.71 8.84a.5.5 0 0 0 .12.64l2.03 1.58a7.43 7.43 0 0 0-.05.94c0 .32.02.63.05.94l-2.03 1.58a.5.5 0 0 0-.12.64l1.92 3.32a.5.5 0 0 0 .6.22l2.39-.96c.5.4 1.05.71 1.63.94l.36 2.54a.5.5 0 0 0 .49.42h3.84a.5.5 0 0 0 .49-.42l.36-2.54c.58-.23 1.12-.54 1.63-.94l2.39.96a.5.5 0 0 0 .6-.22l1.92-3.32a.5.5 0 0 0-.12-.64l-2.03-1.58zM12 15.5A3.5 3.5 0 1 1 12 8.5a3.5 3.5 0 0 1 0 7z" />
      </svg>
    ),
  },
  {
    id: 'chemistry',
    code: 'CHEMISTRY',
    name: 'Department of Chemistry',
    accent: '#2e7d32',
    gradientStart: '#66bb6a',
    gradientEnd: '#2e7d32',
    cardBg: '#f4faf4',
    cardBorder: '#d2ebd3',
    renderIcon: () => (
      <svg viewBox="0 0 24 24" fill="none">
        <line x1="12" y1="6.5" x2="12" y2="12" stroke="#ffffff" strokeWidth="2" />
        <line x1="12" y1="12" x2="7" y2="16.5" stroke="#ffffff" strokeWidth="2" />
        <line x1="12" y1="12" x2="17" y2="16.5" stroke="#ffffff" strokeWidth="2" />
        <circle cx="12" cy="6" r="2.2" fill="#ffffff" />
        <circle cx="12" cy="12" r="2.2" fill="#ffffff" />
        <circle cx="6.5" cy="17" r="2.2" fill="#ffffff" />
        <circle cx="17.5" cy="17" r="2.2" fill="#ffffff" />
      </svg>
    ),
  },
  {
    id: 'physics',
    code: 'PHYSICS',
    name: 'Department of Physics',
    accent: '#6a1b9a',
    gradientStart: '#9575cd',
    gradientEnd: '#5e35b1',
    cardBg: '#f7f4fc',
    cardBorder: '#dfd6f3',
    renderIcon: () => (
      <svg viewBox="0 0 24 24" fill="none">
        <ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(30 12 12)" stroke="#ffffff" strokeWidth="1.6" />
        <ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(-30 12 12)" stroke="#ffffff" strokeWidth="1.6" />
        <ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(90 12 12)" stroke="#ffffff" strokeWidth="1.6" />
        <circle cx="12" cy="12" r="1.8" fill="#ffffff" />
      </svg>
    ),
  },
  {
    id: 'english',
    code: 'ENGLISH',
    name: 'Department of English',
    accent: '#c2185b',
    gradientStart: '#f06292',
    gradientEnd: '#c2185b',
    cardBg: '#fdf4f7',
    cardBorder: '#f6d5e0',
    renderIcon: () => (
      <svg viewBox="0 0 24 24" fill="#ffffff">
        <path d="M12 6.5c-2.2-1.4-5-1.7-7.5-1.1a1 1 0 0 0-.75.97v11.1a1 1 0 0 0 1.24.97c2.3-.56 4.9-.24 7.01 1.06 2.11-1.3 4.71-1.62 7.01-1.06a1 1 0 0 0 1.24-.97V6.37a1 1 0 0 0-.75-.97C17 4.8 14.2 5.1 12 6.5z" />
      </svg>
    ),
  },
];

export const LabInstructorsView: React.FC<LabInstructorsViewProps> = ({
  onBack,
  onLogout,
}) => {
  const { t } = useLanguage();

  return (
    <div className="li-page">
      <header className="li-header">
        <div className="li-header-left">
          <img
            src="/images/vec-domain-logo.png"
            alt="Velammal Engineering College"
            className="li-logo"
          />
          <h1 className="li-portal-title">{t('LAB INSTRUCTORS HEAD (HODs)')}</h1>
        </div>

        <div className="li-header-actions">
          <LanguageSelector />
          <button type="button" className="li-logout-btn" onClick={onLogout}>
            {t('Logout')}
          </button>
        </div>
      </header>

      <main className="li-main">
        <div className="li-container">
          <button type="button" className="li-back-btn" onClick={onBack}>
            &larr; {t('Back')}
          </button>

          <div className="li-grid" role="list">
            {DEPARTMENTS.map((dept) => (
              <button
                key={dept.id}
                type="button"
                role="listitem"
                className="li-card"
                style={
                  {
                    backgroundColor: dept.cardBg,
                    borderColor: dept.cardBorder,
                    '--dept-accent': dept.accent,
                    '--dept-glow': `${dept.accent}40`,
                  } as React.CSSProperties
                }
              >
                <span
                  className="li-icon-box"
                  style={{
                    background: `linear-gradient(135deg, ${dept.gradientStart}, ${dept.gradientEnd})`,
                  }}
                >
                  {dept.renderIcon()}
                </span>

                <span className="li-card-text">
                  <span className="li-card-code">{dept.code}</span>
                  <span className="li-card-name" style={{ color: dept.accent }}>
                    {t(dept.name)}
                  </span>
                </span>

                <span
                  className="li-arrow-circle"
                  style={{
                    color: dept.accent,
                    borderColor: dept.cardBorder,
                  }}
                  aria-hidden="true"
                >
                  &rarr;
                </span>
              </button>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
};
