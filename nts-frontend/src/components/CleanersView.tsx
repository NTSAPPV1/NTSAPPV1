import React from 'react';
import { CategoryCardsView, type CategoryCardItem } from './CategoryCardsView';

interface CleanersViewProps {
  onBack: () => void;
  onLogout: () => void;
}

const CLEANERS_ITEMS: CategoryCardItem[] = [
  {
    id: 'house-keeping',
    code: 'House Keeping',
    name: 'Campus Cleanliness & Upkeep',
    accent: '#0f766e',
    gradientStart: '#2dd4bf',
    gradientEnd: '#0f766e',
    cardBg: '#f2fbfa',
    cardBorder: '#c9efe9',
    renderIcon: () => (
      <svg viewBox="0 0 24 24" fill="none">
        <path
          d="M15.5 3.5l5 5-9.5 9.5a2 2 0 0 1-1.4.6H5.5a1.5 1.5 0 0 1-1.5-1.5v-4.1a2 2 0 0 1 .6-1.4L15.5 3.5z"
          fill="#ffffff"
        />
        <path d="M12.5 6.5l5 5" stroke="#0f766e" strokeWidth="1.8" />
        <path
          d="M18.5 15.5l1 2.2 2.2 1-2.2 1-1 2.2-1-2.2-2.2-1 2.2-1 1-2.2z"
          fill="#ffffff"
        />
      </svg>
    ),
  },
  {
    id: 'gardeners',
    code: 'Gardeners',
    name: 'Lawn & Landscape Care',
    accent: '#2e7d32',
    gradientStart: '#66bb6a',
    gradientEnd: '#2e7d32',
    cardBg: '#f4faf4',
    cardBorder: '#d2ebd3',
    renderIcon: () => (
      <svg viewBox="0 0 24 24" fill="none">
        <path
          d="M11 19.5A6.5 6.5 0 0 1 9.8 6.6C15.2 5.6 16.6 5.1 18.5 3c1 1.9 1.9 3.9 1.9 7.5 0 5-4.3 9-9.4 9z"
          fill="#ffffff"
        />
        <path
          d="M4 20.5c0-2.6 1.8-4.7 4.8-5.3 2.1-.4 4.2-1.7 5.2-2.7"
          stroke="#2e7d32"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
];

export const CleanersView: React.FC<CleanersViewProps> = ({
  onBack,
  onLogout,
}) => {
  return (
    <CategoryCardsView
      title="CLEANERS"
      items={CLEANERS_ITEMS}
      onBack={onBack}
      onLogout={onLogout}
    />
  );
};
