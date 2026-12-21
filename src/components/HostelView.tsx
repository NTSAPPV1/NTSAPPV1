import React from 'react';
import { CategoryCardsView, type CategoryCardItem } from './CategoryCardsView';

interface HostelViewProps {
  onBack: () => void;
  onLogout: () => void;
}

const HOSTEL_ITEMS: CategoryCardItem[] = [
  {
    id: 'mess-manager',
    code: 'Mess Manager',
    name: 'Dining Hall & Meal Operations',
    accent: '#d97706',
    gradientStart: '#fbbf24',
    gradientEnd: '#d97706',
    cardBg: '#fffaf0',
    cardBorder: '#fde6b8',
    renderIcon: () => (
      <svg viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 3v6a3 3 0 0 0 6 0V3" />
        <path d="M7 3v18" />
        <path d="M19 15V3a4 4 0 0 0-4 4v5a2 2 0 0 0 2 2h2zm0 0v6" />
      </svg>
    ),
  },
  {
    id: 'warden',
    code: 'Warden',
    name: 'Hostel Supervision & Care',
    accent: '#6d28d9',
    gradientStart: '#a78bfa',
    gradientEnd: '#6d28d9',
    cardBg: '#f6f3fe',
    cardBorder: '#e2d7fb',
    renderIcon: () => (
      <svg viewBox="0 0 24 24" fill="#ffffff">
        <circle cx="12" cy="8" r="4" />
        <path d="M4.5 20a7.5 7.5 0 0 1 15 0v.5h-15V20z" />
      </svg>
    ),
  },
  {
    id: 'boys-hostel',
    code: 'Boys Hostel',
    name: "Men's Residence & Facilities",
    accent: '#1d4ed8',
    gradientStart: '#60a5fa',
    gradientEnd: '#1d4ed8',
    cardBg: '#f2f7ff',
    cardBorder: '#cfe0fc',
    renderIcon: () => (
      <svg viewBox="0 0 24 24" fill="#ffffff">
        <rect x="4" y="4" width="16" height="16" rx="2" />
        <rect x="7" y="7" width="3" height="2.5" rx="0.5" fill="#1d4ed8" />
        <rect x="14" y="7" width="3" height="2.5" rx="0.5" fill="#1d4ed8" />
        <rect x="7" y="11.5" width="3" height="2.5" rx="0.5" fill="#1d4ed8" />
        <rect x="14" y="11.5" width="3" height="2.5" rx="0.5" fill="#1d4ed8" />
        <rect x="10.2" y="15.5" width="3.6" height="4.5" rx="0.5" fill="#1d4ed8" />
      </svg>
    ),
  },
  {
    id: 'girls-hostel',
    code: 'Girls Hostel',
    name: "Women's Residence & Facilities",
    accent: '#be185d',
    gradientStart: '#f472b6',
    gradientEnd: '#be185d',
    cardBg: '#fdf2f7',
    cardBorder: '#f8cfe1',
    renderIcon: () => (
      <svg viewBox="0 0 24 24" fill="#ffffff">
        <rect x="4" y="4" width="16" height="16" rx="2" />
        <rect x="7" y="7" width="3" height="2.5" rx="0.5" fill="#be185d" />
        <rect x="14" y="7" width="3" height="2.5" rx="0.5" fill="#be185d" />
        <rect x="7" y="11.5" width="3" height="2.5" rx="0.5" fill="#be185d" />
        <rect x="14" y="11.5" width="3" height="2.5" rx="0.5" fill="#be185d" />
        <rect x="10.2" y="15.5" width="3.6" height="4.5" rx="0.5" fill="#be185d" />
      </svg>
    ),
  },
];

export const HostelView: React.FC<HostelViewProps> = ({
  onBack,
  onLogout,
}) => {
  return (
    <CategoryCardsView
      title="HOSTEL"
      items={HOSTEL_ITEMS}
      onBack={onBack}
      onLogout={onLogout}
    />
  );
};
