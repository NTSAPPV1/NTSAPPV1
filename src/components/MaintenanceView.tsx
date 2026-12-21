import React from 'react';
import { CategoryCardsView, type CategoryCardItem } from './CategoryCardsView';

interface MaintenanceViewProps {
  onBack: () => void;
  onLogout: () => void;
}

const MAINTENANCE_ITEMS: CategoryCardItem[] = [
  {
    id: 'plumbers',
    code: 'Plumbers',
    name: 'Water Supply & Pipe Repairs',
    accent: '#0284c7',
    gradientStart: '#38bdf8',
    gradientEnd: '#0369a1',
    cardBg: '#f2f9fe',
    cardBorder: '#cde7fa',
    renderIcon: () => (
      <svg viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
      </svg>
    ),
  },
  {
    id: 'electrician',
    code: 'Electrician',
    name: 'Electrical Systems & Wiring',
    accent: '#d97706',
    gradientStart: '#fbbf24',
    gradientEnd: '#d97706',
    cardBg: '#fffaf0',
    cardBorder: '#fde6b8',
    renderIcon: () => (
      <svg viewBox="0 0 24 24" fill="#ffffff">
        <path d="M13 2L4.5 13.5h6.5L10 22l9.5-11.5H13V2z" />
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

export const MaintenanceView: React.FC<MaintenanceViewProps> = ({
  onBack,
  onLogout,
}) => {
  return (
    <CategoryCardsView
      title="MAINTENANCE"
      items={MAINTENANCE_ITEMS}
      onBack={onBack}
      onLogout={onLogout}
    />
  );
};
