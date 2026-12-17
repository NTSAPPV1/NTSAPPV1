import React, { useEffect, useState } from 'react';
import './StaffLogin.css';

interface StaffLoginProps {
  open: boolean;
  onClose: () => void;
  onLoginSuccess: (role: StaffRole) => void;
}

const STAFF_ROLES = [
  'Principal',
  'Domain Head',
  'NTS · Non-Teaching Staff',
] as const;
export type StaffRole = (typeof STAFF_ROLES)[number];

export const StaffLogin: React.FC<StaffLoginProps> = ({
  open,
  onClose,
  onLoginSuccess,
}) => {
  const [role, setRole] = useState<StaffRole>('Domain Head');
  const [staffId, setStaffId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) {
      setStaffId('');
      setPassword('');
      setError('');
      setShowPassword(false);
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleRoleChange = (selectedRole: StaffRole) => {
    setRole(selectedRole);
    setError('');
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (role === 'Domain Head') {
      if (staffId.trim() === '123' && password === 'nts') {
        setError('');
        setStaffId('');
        setPassword('');
        onLoginSuccess(role);
        return;
      }
      setError('Invalid Staff ID or Password for Domain Head.');
      return;
    }
    setError('Invalid Staff ID or Password for the selected role.');
  };

  return (
    <div
      className="vec-staff-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="vec-staff-title"
    >
      <video
        className="vec-staff-bg"
        src="/videos/campus-hero.mp4"
        autoPlay
        loop
        muted
        playsInline
      />
      <div className="vec-staff-scrim" aria-hidden="true" />

      <button
        type="button"
        className="vec-staff-close"
        onClick={onClose}
        aria-label="Close login"
      >
        &times;
      </button>

      <div className="vec-staff-panel">
        <div className="vec-staff-card">
          <h2 id="vec-staff-title" className="vec-staff-title">
            Login
          </h2>
          <p className="vec-staff-subtitle">
            Choose your role and use your staff credentials.
          </p>

          <form className="vec-staff-form" onSubmit={handleSubmit}>
            <span className="vec-staff-label">Your role</span>
            <div className="vec-staff-roles" role="radiogroup" aria-label="Your role">
              {STAFF_ROLES.map((item) => (
                <label
                  key={item}
                  className={`vec-staff-role ${role === item ? 'is-selected' : ''}`}
                >
                  <input
                    type="radio"
                    name="staff-role"
                    value={item}
                    checked={role === item}
                    onChange={() => handleRoleChange(item)}
                  />
                  <span className="vec-staff-radio" aria-hidden="true" />
                  <span className="vec-staff-role-text">{item}</span>
                </label>
              ))}
            </div>

            <label className="vec-staff-field">
              <span>Staff ID</span>
              <input
                type="text"
                required
                placeholder="Enter your staff ID"
                value={staffId}
                onChange={(e) => {
                  setStaffId(e.target.value);
                  if (error) setError('');
                }}
              />
            </label>

            <label className="vec-staff-field">
              <span>Password</span>
              <span className="vec-staff-password">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError('');
                  }}
                />
                <button
                  type="button"
                  className="vec-staff-eye"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                </button>
              </span>
            </label>

            {error && (
              <p className="vec-staff-error" role="alert">
                {error}
              </p>
            )}

            <button type="submit" className="vec-staff-submit">
              <span>Login</span>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            </button>
          </form>
        </div>

        <p className="vec-staff-help">
          Need help? Contact the college help desk.
          <a href="tel:04426590758" className="vec-staff-phone">
            044 26590758
          </a>
        </p>
      </div>
    </div>
  );
};
