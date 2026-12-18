import React, { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { LanguageSelector } from './LanguageSelector';
import './DomainHeadPortal.css';
import { LabInstructorsView } from './LabInstructorsView';

interface DomainHeadPortalProps {
  onLogout: () => void;
}

interface DomainItem {
  id: string;
  label: string;
  subItems?: readonly string[];
  renderIcon: () => React.ReactNode;
}

const DOMAIN_ITEMS: DomainItem[] = [
  {
    id: 'library',
    label: 'Library',
    renderIcon: () => (
      <svg viewBox="0 0 96 96" aria-hidden="true">
        <rect x="4" y="4" width="88" height="88" rx="16" fill="#18a4e0" />
        <rect x="20" y="56" width="56" height="6" rx="2" fill="#0d47a1" />
        <rect x="25" y="27" width="11" height="29" rx="1.5" fill="#ffd54f" />
        <rect x="27" y="32" width="7" height="3" fill="#f57f17" />
        <rect x="37" y="23" width="11" height="33" rx="1.5" fill="#ef5350" />
        <rect x="39" y="29" width="7" height="3" fill="#ffcdd2" />
        <rect x="49" y="30" width="10" height="26" rx="1.5" fill="#66bb6a" />
        <rect x="51" y="36" width="6" height="3" fill="#e8f5e9" />
        <rect
          x="61"
          y="26"
          width="9"
          height="30"
          rx="1.5"
          transform="rotate(-8 65 56)"
          fill="#ffffff"
        />
        <rect x="26" y="67" width="44" height="7" rx="2" fill="#e3f2fd" />
      </svg>
    ),
  },
  {
    id: 'maintenance',
    label: 'Maintenance',
    subItems: ['Plumbers', 'Electrician', 'Gardeners'],
    renderIcon: () => (
      <svg viewBox="0 0 96 96" aria-hidden="true">
        <rect x="4" y="4" width="88" height="88" rx="16" fill="#1982b8" />
        <circle cx="62" cy="60" r="14" fill="#ffd54f" />
        <circle cx="62" cy="60" r="6" fill="#1982b8" />
        <path
          d="M62 42v5M62 73v5M44 60h5M75 60h5M49 47l3.5 3.5M71.5 69.5L75 73M75 47l-3.5 3.5M52.5 69.5L49 73"
          stroke="#ffd54f"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path
          d="M27 68L52 43a11 11 0 0 1 13-15l-7 7 5 5 7-7a11 11 0 0 1-15 13L30 71a3.5 3.5 0 0 1-5-5l2-2z"
          fill="#ffffff"
        />
      </svg>
    ),
  },
  {
    id: 'security',
    label: 'Security',
    subItems: ['Watchman', 'Safari'],
    renderIcon: () => (
      <svg viewBox="0 0 96 96" aria-hidden="true">
        <rect x="4" y="4" width="88" height="88" rx="16" fill="#312e81" />
        <path
          d="M48 18L72 28v19c0 16-10.5 27.5-24 32-13.5-4.5-24-16-24-32V28l24-10z"
          fill="#ffffff"
        />
        <path
          d="M48 24L66 31.5V47c0 12.5-8 21.5-18 25.5-10-4-18-13-18-25.5V31.5L48 24z"
          fill="#3b82f6"
        />
        <path
          d="M39 48.5l6.5 6.5L58 41.5"
          fill="none"
          stroke="#ffffff"
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    id: 'lab-instructor',
    label: 'Lab Instructor',
    renderIcon: () => (
      <svg viewBox="0 0 96 96" aria-hidden="true">
        <rect x="4" y="4" width="88" height="88" rx="16" fill="#29b6f6" />
        <path
          d="M40 22h16v5h-3v13l15 26a4 4 0 0 1-3.5 6H31.5a4 4 0 0 1-3.5-6l15-26V27h-3v-5z"
          fill="#ffffff"
        />
        <path
          d="M36 56h24l7 12a2 2 0 0 1-1.7 3H30.7a2 2 0 0 1-1.7-3l7-12z"
          fill="#ef5350"
        />
        <circle cx="44" cy="63" r="2.5" fill="#ffffff" />
        <circle cx="53" cy="60" r="2" fill="#ffffff" />
        <circle cx="50" cy="67" r="1.8" fill="#ffffff" />
        <rect x="38" y="20" width="20" height="5" rx="2" fill="#0277bd" />
      </svg>
    ),
  },
  {
    id: 'transport',
    label: 'Transport',
    renderIcon: () => (
      <svg viewBox="0 0 96 96" aria-hidden="true">
        <rect x="4" y="4" width="88" height="88" rx="16" fill="#f7b500" />
        <rect x="22" y="25" width="52" height="39" rx="7" fill="#ffffff" />
        <rect x="27" y="31" width="42" height="17" rx="3" fill="#1e3a5f" />
        <rect x="34" y="27" width="28" height="3" rx="1.5" fill="#f57c00" />
        <circle cx="31" cy="56" r="4" fill="#ffd54f" />
        <circle cx="65" cy="56" r="4" fill="#ffd54f" />
        <rect x="40" y="54" width="16" height="4" rx="1.5" fill="#90a4ae" />
        <rect x="26" y="64" width="8" height="7" rx="2" fill="#1f2937" />
        <rect x="62" y="64" width="8" height="7" rx="2" fill="#1f2937" />
      </svg>
    ),
  },
  {
    id: 'medical',
    label: 'Medical',
    renderIcon: () => (
      <svg viewBox="0 0 96 96" aria-hidden="true">
        <rect x="4" y="4" width="88" height="88" rx="16" fill="#e57373" />
        <rect x="23" y="31" width="50" height="38" rx="6" fill="#ffffff" />
        <path
          d="M38 31v-5a3 3 0 0 1 3-3h14a3 3 0 0 1 3 3v5"
          fill="none"
          stroke="#b71c1c"
          strokeWidth="4"
        />
        <rect x="44" y="40" width="8" height="20" rx="1.5" fill="#d32f2f" />
        <rect x="38" y="46" width="20" height="8" rx="1.5" fill="#d32f2f" />
      </svg>
    ),
  },
  {
    id: 'ped',
    label: 'PED',
    renderIcon: () => (
      <svg viewBox="0 0 96 96" aria-hidden="true">
        <rect x="4" y="4" width="88" height="88" rx="16" fill="#43a047" />
        <path
          d="M32 24h32v14c0 10-7 17-16 17s-16-7-16-17V24z"
          fill="#ffd54f"
        />
        <path
          d="M32 28h-8c0 9 3.5 14 8 15M64 28h8c0 9-3.5 14-8 15"
          fill="none"
          stroke="#ffd54f"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <rect x="45" y="54" width="6" height="11" fill="#ffd54f" />
        <rect x="35" y="65" width="26" height="6" rx="2" fill="#ffffff" />
      </svg>
    ),
  },
  {
    id: 'cleaners',
    label: 'Cleaners',
    subItems: ['House Keeping', 'Gardeners'],
    renderIcon: () => (
      <svg viewBox="0 0 96 96" aria-hidden="true">
        <rect x="4" y="4" width="88" height="88" rx="16" fill="#2b5570" />
        <line
          x1="56"
          y1="20"
          x2="40"
          y2="48"
          stroke="#ffd54f"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path d="M31 46l17 10-12 19-20-11 15-18z" fill="#f8fafc" />
        <path d="M29 45l19 11-2 4-19-11 2-4z" fill="#ef5350" />
        <path
          d="M66 36l2 5 5 2-5 2-2 5-2-5-5-2 5-2 2-5zM70 58l1.5 3.5 3.5 1.5-3.5 1.5-1.5 3.5-1.5-3.5-3.5-1.5 3.5-1.5 1.5-3.5z"
          fill="#80deea"
        />
      </svg>
    ),
  },
  {
    id: 'hostel',
    label: 'Hostel',
    subItems: ['Mess Manager', 'Warden', 'Boys Hostel', 'Girls Hostel'],
    renderIcon: () => (
      <svg viewBox="0 0 96 96" aria-hidden="true">
        <rect x="4" y="4" width="88" height="88" rx="16" fill="#7e57c2" />
        <rect x="22" y="23" width="52" height="49" rx="4" fill="#ffffff" />
        <rect x="29" y="30" width="10" height="8" rx="1.5" fill="#7e57c2" />
        <rect x="43" y="30" width="10" height="8" rx="1.5" fill="#7e57c2" />
        <rect x="57" y="30" width="10" height="8" rx="1.5" fill="#7e57c2" />
        <rect x="29" y="43" width="10" height="8" rx="1.5" fill="#7e57c2" />
        <rect x="43" y="43" width="10" height="8" rx="1.5" fill="#7e57c2" />
        <rect x="57" y="43" width="10" height="8" rx="1.5" fill="#7e57c2" />
        <rect x="41" y="57" width="14" height="15" rx="2" fill="#ffd54f" />
        <rect x="18" y="70" width="60" height="4" rx="2" fill="#4527a0" />
      </svg>
    ),
  },
];

export const DomainHeadPortal: React.FC<DomainHeadPortalProps> = ({
  onLogout,
}) => {
  const [selectedItem, setSelectedItem] = useState<{
    title: string;
    renderIcon: () => React.ReactNode;
  } | null>(null);
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
  const openDropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!openDropdownId) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        openDropdownRef.current &&
        !openDropdownRef.current.contains(event.target as Node)
      ) {
        setOpenDropdownId(null);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpenDropdownId(null);
    };

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [openDropdownId]);

  const { t } = useLanguage();

  const toggleDropdown = (id: string) => {
    setOpenDropdownId((current) => (current === id ? null : id));
  };

  const renderSubItemIcon = (sub: string) => {
    const key = sub.toLowerCase();
    if (key.includes('electric')) {
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="dh-sub-icon" aria-hidden="true">
          <path d="M13 2L4.5 13.5h6.5L10 22l9.5-11.5H13V2z" />
        </svg>
      );
    }
    if (key.includes('plumber')) {
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="dh-sub-icon" aria-hidden="true">
          <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
        </svg>
      );
    }
    if (key.includes('garden')) {
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="dh-sub-icon" aria-hidden="true">
          <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
          <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
        </svg>
      );
    }
    if (key.includes('watchman')) {
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="dh-sub-icon" aria-hidden="true">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        </svg>
      );
    }
    if (key.includes('warden')) {
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="dh-sub-icon" aria-hidden="true">
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
          <circle cx="12" cy="7" r="4" />
        </svg>
      );
    }
    if (key.includes('safari')) {
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="dh-sub-icon" aria-hidden="true">
          <circle cx="12" cy="12" r="10" />
          <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
        </svg>
      );
    }
    if (key.includes('mess')) {
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="dh-sub-icon" aria-hidden="true">
          <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" />
          <path d="M7 2v20" />
          <path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7" />
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="dh-sub-icon" aria-hidden="true">
        <path d="M3 21h18" />
        <path d="M5 21V7l8-4v18" />
        <path d="M19 21V11l-6-4" />
      </svg>
    );
  };

  if (selectedItem?.title === 'Lab Instructor') {
    return (
      <LabInstructorsView
        onBack={() => setSelectedItem(null)}
        onLogout={onLogout}
      />
    );
  }

  return (
    <div className="dh-page">
      <header className="dh-header">
        <div className="dh-header-left">
          <img
            src="/images/vec-domain-logo.png"
            alt="Velammal Engineering College"
            className="dh-logo"
          />
          <h1 className="dh-portal-title">{t('DOMAIN HEAD')}</h1>
        </div>

        <div className="dh-header-actions">
          <LanguageSelector />
          <button type="button" className="dh-logout-btn" onClick={onLogout}>
            {t('Logout')}
          </button>
        </div>
      </header>

      <main className="dh-main">
        {selectedItem ? (
          <section className="dh-detail">
            <button
              type="button"
              className="dh-back-btn"
              onClick={() => setSelectedItem(null)}
            >
              &larr; {t('Back')}
            </button>
            <div className="dh-detail-card">
              <div className="dh-icon-wrap">{selectedItem.renderIcon()}</div>
              <h2 className="dh-detail-title">{selectedItem.title}</h2>
              <p className="dh-detail-empty">
                {t('No details added yet. Share the details to display here.')}
              </p>
            </div>
          </section>
        ) : (
          <div className="dh-grid" role="list">
            {DOMAIN_ITEMS.map((item) => {
              if (item.subItems) {
                const isOpen = openDropdownId === item.id;
                return (
                  <div
                    key={item.id}
                    ref={isOpen ? openDropdownRef : null}
                    role="listitem"
                    className={`dh-tile dh-tile-dropdown ${
                      isOpen ? 'is-open' : ''
                    }`}
                  >
                    <button
                      type="button"
                      className="dh-icon-trigger"
                      onClick={() => toggleDropdown(item.id)}
                      aria-label={`Toggle ${item.label} options`}
                    >
                      <span className="dh-icon-wrap">{item.renderIcon()}</span>
                    </button>

                    <div className="dh-dropdown-anchor">
                      <button
                        type="button"
                        className="dh-select-box"
                        onClick={() => toggleDropdown(item.id)}
                        aria-expanded={isOpen}
                        aria-haspopup="listbox"
                      >
                        <span>{t(item.label)}</span>
                        <svg
                          className={`dh-select-arrow ${
                            isOpen ? 'is-open' : ''
                          }`}
                          viewBox="0 0 20 20"
                          fill="currentColor"
                          aria-hidden="true"
                        >
                          <path
                            fillRule="evenodd"
                            d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
                            clipRule="evenodd"
                          />
                        </svg>
                      </button>

                      {isOpen && (
                        <div
                          className="dh-dropdown-menu"
                          role="listbox"
                          aria-label={`${item.label} categories`}
                        >
                          {item.subItems.map((sub) => (
                            <button
                              key={sub}
                              type="button"
                              role="option"
                              aria-selected={false}
                              className="dh-dropdown-option"
                              onClick={() => {
                                setOpenDropdownId(null);
                                setSelectedItem({
                                  title: `${item.label} - ${sub}`,
                                  renderIcon: item.renderIcon,
                                });
                              }}
                            >
                              {renderSubItemIcon(sub)}
                              <span>{t(sub)}</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              }

              return (
                <button
                  key={item.id}
                  type="button"
                  role="listitem"
                  className="dh-tile"
                  onClick={() =>
                    setSelectedItem({
                      title: item.label,
                      renderIcon: item.renderIcon,
                    })
                  }
                >
                  <span className="dh-icon-wrap">{item.renderIcon()}</span>
                  <span className="dh-label">{t(item.label)}</span>
                </button>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};
