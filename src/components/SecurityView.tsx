import React from 'react';
import { CategoryCardsView, type CategoryCardItem } from './CategoryCardsView';

interface SecurityViewProps {
  onBack: () => void;
  onLogout: () => void;
}

const SECURITY_ITEMS: CategoryCardItem[] = [
  {
    id: 'watchman',
    code: 'Watchman',
    name: 'Gate & Perimeter Security',
    accent: '#3949ab',
    gradientStart: '#6366f1',
    gradientEnd: '#312e81',
    cardBg: '#f4f5fe',
    cardBorder: '#d8dcf8',
    renderIcon: () => (
      <svg viewBox="0 0 24 24" fill="none">
        <path
          d="M12 2.5L4.5 5.8v5.5c0 4.8 3.2 9.1 7.5 10.2 4.3-1.1 7.5-5.4 7.5-10.2V5.8L12 2.5z"
          fill="#ffffff"
        />
        <path
          d="M9.5 12l1.8 1.8 3.6-3.8"
          stroke="#312e81"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    id: 'safari',
    code: 'Safari',
    name: 'Campus Patrol & Inspection',
    accent: '#0284c7',
    gradientStart: '#38bdf8',
    gradientEnd: '#0369a1',
    cardBg: '#f2f9fe',
    cardBorder: '#cde7fa',
    renderIcon: () => (
      <svg viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="9" fill="#ffffff" />
        <polygon points="16.2 7.8 13.8 13.8 7.8 16.2 10.2 10.2 16.2 7.8" fill="#0369a1" />
        <circle cx="12" cy="12" r="1.1" fill="#ffffff" />
      </svg>
    ),
  },
];

export const SecurityView: React.FC<SecurityViewProps> = ({
  onBack,
  onLogout,
}) => {
  return (
    <CategoryCardsView
      title="SECURITY"
      items={SECURITY_ITEMS}
      onBack={onBack}
      onLogout={onLogout}
    />
  );
};
