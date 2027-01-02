import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { LanguageSelector } from './LanguageSelector';
import './LabInstructorsView.css';

export interface CategoryCardItem {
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

interface CategoryCardsViewProps {
  title: string;
  items: readonly CategoryCardItem[];
  onBack: () => void;
  onLogout: () => void;
}

/** Shared domain sub-category grid layout with themed cards and header controls. */
export const CategoryCardsView: React.FC<CategoryCardsViewProps> = ({
  title,
  items,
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
          <h1 className="li-portal-title">{t(title)}</h1>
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
            {items.map((item) => (
              <button
                key={item.id}
                type="button"
                role="listitem"
                className="li-card"
                style={
                  {
                    backgroundColor: item.cardBg,
                    borderColor: item.cardBorder,
                    '--dept-accent': item.accent,
                    '--dept-glow': `${item.accent}40`,
                  } as React.CSSProperties
                }
              >
                <span
                  className="li-icon-box"
                  style={{
                    background: `linear-gradient(135deg, ${item.gradientStart}, ${item.gradientEnd})`,
                  }}
                >
                  {item.renderIcon()}
                </span>

                <span className="li-card-text">
                  <span className="li-card-code">{t(item.code)}</span>
                  <span className="li-card-name" style={{ color: item.accent }}>
                    {t(item.name)}
                  </span>
                </span>

                <span
                  className="li-arrow-circle"
                  style={{
                    color: item.accent,
                    borderColor: item.cardBorder,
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
