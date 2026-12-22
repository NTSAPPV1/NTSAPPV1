import React, { useEffect, useState } from 'react';
import './StaffLogin.css';

interface StaffLoginProps {
  open: boolean;
  onClose: () => void;
  onLoginSuccess: (role: StaffRole) => void;
  rolePasswords: Partial<Record<StaffRole, string>>;
  onPasswordUpdate: (role: StaffRole, newPassword: string) => void;
}


const STAFF_ROLES = [
  'Principal',
  'Domain Head',
  'NTS - Non Teaching Staff',
] as const;
export type StaffRole = (typeof STAFF_ROLES)[number];

/** Renders the icon corresponding to each staff role button. */
const RoleIcon: React.FC<{ role: StaffRole }> = ({ role }) => {
  if (role === 'Principal') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="9" r="5.5" />
        <path d="M12 6.2l.85 1.72 1.9.28-1.37 1.34.32 1.89L12 10.54l-1.7.89.32-1.89-1.37-1.34 1.9-.28L12 6.2z" fill="currentColor" stroke="none" />
        <path d="M8.5 13.5L7 21l5-2.4L17 21l-1.5-7.5" />
      </svg>
    );
  }
  if (role === 'Domain Head') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor">
        <rect x="9.5" y="3" width="5" height="4.5" rx="1" />
        <rect x="2.5" y="16" width="5" height="4.5" rx="1" />
        <rect x="9.5" y="16" width="5" height="4.5" rx="1" />
        <rect x="16.5" y="16" width="5" height="4.5" rx="1" />
        <path d="M12 7.5v4M5 11.5h14M5 11.5v4.5M12 11.5v4.5M19 11.5v4.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" fill="none" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="currentColor">
      <circle cx="12" cy="8" r="3" />
      <path d="M6.8 18.5c0-2.6 2.3-4.5 5.2-4.5s5.2 1.9 5.2 4.5v.5H6.8v-.5z" />
      <circle cx="5.8" cy="10" r="2.2" />
      <path d="M2 18.5c0-1.9 1.6-3.3 3.8-3.3.6 0 1.2.1 1.7.3-.8.9-1.3 2-1.3 3.3v.2H2v-.5z" />
      <circle cx="18.2" cy="10" r="2.2" />
      <path d="M22 18.5c0-1.9-1.6-3.3-3.8-3.3-.6 0-1.2.1-1.7.3.8.9 1.3 2 1.3 3.3v.2H22v-.5z" />
    </svg>
  );
};

type AuthStep = 'role' | 'login' | 'email-verification' | 'change-password';

interface PasswordFieldProps {
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete?: string;
}

/** Password input with an inline visibility toggle button. */
const PasswordField: React.FC<PasswordFieldProps> = ({
  label,
  placeholder,
  value,
  onChange,
  autoComplete = 'new-password',
}) => {
  const [visible, setVisible] = useState(false);

  return (
    <label className="vec-staff-field">
      <span>{label}</span>
      <span className="vec-staff-password">
        <input
          type={visible ? 'text' : 'password'}
          required
          placeholder={placeholder}
          autoComplete={autoComplete}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
        <button
          type="button"
          className="vec-staff-eye"
          onClick={() => setVisible((prev) => !prev)}
          aria-label={visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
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
  );
};

const STEP_HEADING_IDS: Record<AuthStep, string> = {
  role: 'vec-staff-role-title',
  login: 'vec-staff-login-title',
  'email-verification': 'vec-staff-verify-title',
  'change-password': 'vec-staff-change-title',
};

/** Decorative pink corner waves shared across all auth cards. */
const CardCornerWaves: React.FC = () => (
  <>
    <svg
      className="vec-staff-role-wave vec-staff-role-wave--tl"
      viewBox="0 0 220 150"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M0 0H185C130 22 72 52 28 118C14 139 4 146 0 150V0Z"
        fill="url(#card-wave-tl-1)"
      />
      <path
        d="M0 0H125C86 24 44 62 0 112V0Z"
        fill="url(#card-wave-tl-2)"
      />
      <defs>
        <linearGradient id="card-wave-tl-1" x1="0" y1="0" x2="180" y2="140" gradientUnits="userSpaceOnUse">
          <stop stopColor="#f472b6" stopOpacity="0.48" />
          <stop offset="1" stopColor="#fbcfe8" stopOpacity="0.18" />
        </linearGradient>
        <linearGradient id="card-wave-tl-2" x1="0" y1="0" x2="120" y2="100" gradientUnits="userSpaceOnUse">
          <stop stopColor="#ec4899" stopOpacity="0.55" />
          <stop offset="1" stopColor="#f9a8d4" stopOpacity="0.15" />
        </linearGradient>
      </defs>
    </svg>

    <svg
      className="vec-staff-role-wave vec-staff-role-wave--br"
      viewBox="0 0 220 150"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M220 150H35C90 128 148 98 192 32C206 11 216 4 220 0V150Z"
        fill="url(#card-wave-br-1)"
      />
      <path
        d="M220 150H95C134 126 176 88 220 38V150Z"
        fill="url(#card-wave-br-2)"
      />
      <defs>
        <linearGradient id="card-wave-br-1" x1="220" y1="150" x2="40" y2="10" gradientUnits="userSpaceOnUse">
          <stop stopColor="#f472b6" stopOpacity="0.48" />
          <stop offset="1" stopColor="#fbcfe8" stopOpacity="0.18" />
        </linearGradient>
        <linearGradient id="card-wave-br-2" x1="220" y1="150" x2="100" y2="50" gradientUnits="userSpaceOnUse">
          <stop stopColor="#ec4899" stopOpacity="0.55" />
          <stop offset="1" stopColor="#f9a8d4" stopOpacity="0.15" />
        </linearGradient>
      </defs>
    </svg>
  </>
);

export const StaffLogin: React.FC<StaffLoginProps> = ({
  open,
  onClose,
  onLoginSuccess,
  rolePasswords,
  onPasswordUpdate,
}) => {
  const [step, setStep] = useState<AuthStep>('role');
  const [selectedRole, setSelectedRole] = useState<StaffRole | null>(null);

  const [staffId, setStaffId] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const clearInputs = () => {
    setStaffId('');
    setPassword('');
    setEmail('');
    setOtp('');
    setNewPassword('');
    setConfirmPassword('');
    setError('');
    setNotice('');
  };

  const handleBack = () => {
    setError('');
    setNotice('');
    if (step === 'change-password') {
      setNewPassword('');
      setConfirmPassword('');
      setStep('email-verification');
    } else if (step === 'email-verification') {
      setEmail('');
      setOtp('');
      setStep('login');
    } else if (step === 'login') {
      setSelectedRole(null);
      clearInputs();
      setStep('role');
    }
  };

  useEffect(() => {
    if (!open) {
      setSelectedRole(null);
      setStep('role');
      clearInputs();
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      if (step === 'role') {
        onClose();
      } else {
        handleBack();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose, step]);

  if (!open) return null;

  const handleSelectRole = (role: StaffRole) => {
    setSelectedRole(role);
    clearInputs();
    setStep('login');
  };

  const handleLoginSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedRole) return;

    if (!staffId.trim() || !password.trim()) {
      setError('Staff ID and Password are mandatory.');
      return;
    }

    const expectedPassword = rolePasswords[selectedRole];
    if (
      expectedPassword !== undefined &&
      staffId.trim() === '123' &&
      password === expectedPassword
    ) {
      clearInputs();
      onLoginSuccess(selectedRole);
      return;
    }

    setError(`Invalid Staff ID or Password for ${selectedRole}.`);
  };

  const sendOtp = async () => {
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setError('Please enter a valid email ID.');
      return;
    }

    const res = await fetch('/api/send-otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    }).catch(() => null);
    setError(res?.ok ? 'OTP sent. Valid for 2 minutes.' : 'Could not send OTP.');
  };

  const handleVerifySubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedOtp = otp.trim();

    if (!trimmedEmail || !trimmedOtp) {
      setError('Email ID and OTP are mandatory.');
      return;
    }

    const res = await fetch('/api/verify-otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: trimmedEmail, otp: trimmedOtp }),
    }).catch(() => null);

    if (!res?.ok) {
      setError('Invalid email or OTP.');
      return;
    }

    setError('');
    setNewPassword('');
    setConfirmPassword('');
    setStep('change-password');
  };

  const handleChangePasswordSubmit = (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
    if (!selectedRole) return;

    if (!newPassword.trim()) {
      setError('Please enter a new password.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('New Password and Confirm Password do not match.');
      return;
    }

    onPasswordUpdate(selectedRole, newPassword);
    setError('');
    setPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setNotice('Password updated successfully. Please log in.');
    setStep('login');
  };

  return (
    <div
      className="vec-staff-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby={STEP_HEADING_IDS[step]}
    >
      <video
        className="vec-staff-bg"
        src="https://ibfoippsnxwhrtmlopvi.supabase.co/storage/v1/object/public/Title_Video/Landing_page_draft(1).mp4"
        autoPlay
        loop
        muted
        playsInline
      />
      <div className="vec-staff-scrim" aria-hidden="true" />

      {step !== 'role' && (
        <button
          type="button"
          className="vec-staff-back"
          onClick={handleBack}
          aria-label="Go back"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <line x1="19" y1="12" x2="5" y2="12" />
            <polyline points="12 19 5 12 12 5" />
          </svg>
        </button>
      )}

      <button
        type="button"
        className="vec-staff-close"
        onClick={onClose}
        aria-label="Close login"
      >
        &times;
      </button>

      <div className="vec-staff-panel">
        {step === 'role' && (
          <div className="vec-staff-card vec-staff-role-card">
            <CardCornerWaves />

            <div className="vec-staff-role-header">
              <div className="vec-staff-role-badge" aria-hidden="true">
                <div className="vec-staff-role-badge-inner">
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <circle cx="10.2" cy="8.5" r="3" />
                    <path d="M4.5 18.2c0-2.6 2.5-4.4 5.7-4.4s5.7 1.8 5.7 4.4v.8H4.5v-.8z" />
                    <circle cx="16.5" cy="9.5" r="2.2" />
                    <path d="M16.2 13.7c2.2.2 3.8 1.6 3.8 3.7v.8h-2.9c-.2-1.8-1-3.3-2.3-4.3.5-.1.9-.2 1.4-.2z" />
                  </svg>
                </div>
              </div>

              <h2 id="vec-staff-role-title" className="vec-staff-role-title">
                Role
              </h2>
              <p className="vec-staff-role-subtitle">
                Please select your role to continue
              </p>

              <div className="vec-staff-role-divider" aria-hidden="true">
                <span className="vec-staff-role-divider-line vec-staff-role-divider-line--left" />
                <span className="vec-staff-role-divider-dot-sm" />
                <span className="vec-staff-role-divider-dot-lg" />
                <span className="vec-staff-role-divider-dot-sm" />
                <span className="vec-staff-role-divider-line vec-staff-role-divider-line--right" />
              </div>
            </div>

            <div className="vec-staff-role-buttons" role="group" aria-label="Select Role">
              {STAFF_ROLES.map((item) => (
                <button
                  key={item}
                  type="button"
                  className="vec-staff-role-btn"
                  onClick={() => handleSelectRole(item)}
                >
                  <span className="vec-staff-role-icon-box" aria-hidden="true">
                    <RoleIcon role={item} />
                  </span>
                  <span className="vec-staff-role-label">{item}</span>
                  <svg
                    className="vec-staff-role-chevron"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <polyline points="9 18 15 12 9 6" />
                  </svg>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 'login' && selectedRole && (
          <div className="vec-staff-card vec-staff-login-card">
            <CardCornerWaves />
            <h2 id="vec-staff-login-title" className="vec-staff-title">
              Login
            </h2>

            <form
              className="vec-staff-form"
              onSubmit={handleLoginSubmit}
              noValidate
              aria-label={`${selectedRole} login`}
            >
              <label className="vec-staff-field">
                <span>Staff ID</span>
                <input
                  type="text"
                  required
                  autoFocus
                  placeholder="Enter your staff ID"
                  value={staffId}
                  onChange={(e) => {
                    setStaffId(e.target.value);
                    if (error) setError('');
                  }}
                />
              </label>

              <PasswordField
                label="Password"
                placeholder="Enter your password"
                autoComplete="current-password"
                value={password}
                onChange={(value) => {
                  setPassword(value);
                  if (error) setError('');
                }}
              />

              {notice && (
                <p className="vec-staff-success" role="status">
                  {notice}
                </p>
              )}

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

              {selectedRole !== 'NTS - Non Teaching Staff' && (
                <div className="vec-staff-forgot-row">
                  <button
                    type="button"
                    className="vec-staff-forgot-btn"
                    onClick={() => {
                      if (!staffId.trim()) {
                        setNotice('');
                        setError('Staff ID is mandatory.');
                        return;
                      }
                      setError('');
                      setNotice('');
                      setEmail('');
                      setOtp('');
                      setStep('email-verification');
                    }}
                  >
                    Forgot password?
                  </button>
                </div>
              )}
            </form>
          </div>
        )}

        {step === 'email-verification' && (
          <div className="vec-staff-card vec-staff-login-card">
            <CardCornerWaves />
            <h2 id="vec-staff-verify-title" className="vec-staff-title">
              Email verification
            </h2>

            <form
              className="vec-staff-form"
              onSubmit={handleVerifySubmit}
              noValidate
              aria-label="Email verification"
            >
              <label className="vec-staff-field">
                <span>Email</span>
                <input
                  type="email"
                  required
                  autoFocus
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError('');
                  }}
                />
              </label>

              <button type="button" className="vec-staff-submit" onClick={sendOtp}>
                <span>Send OTP</span>
              </button>

              <label className="vec-staff-field">
                <span>OTP</span>
                <input
                  type="text"
                  inputMode="numeric"
                  required
                  maxLength={6}
                  placeholder="Enter 6-digit OTP"
                  value={otp}
                  onChange={(e) => {
                    setOtp(e.target.value.replace(/\D/g, '').slice(0, 6));
                    if (error) setError('');
                  }}
                />
              </label>

              {error && (
                <p className="vec-staff-error" role="alert">
                  {error}
                </p>
              )}

              <button type="submit" className="vec-staff-submit">
                <span>Verification</span>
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
        )}

        {step === 'change-password' && (
          <div className="vec-staff-card vec-staff-login-card">
            <CardCornerWaves />
            <h2 id="vec-staff-change-title" className="vec-staff-title">
              Change Password
            </h2>

            <form
              className="vec-staff-form"
              onSubmit={handleChangePasswordSubmit}
              aria-label="Change Password"
            >
              <PasswordField
                label="New Password"
                placeholder="Enter new password"
                value={newPassword}
                onChange={(value) => {
                  setNewPassword(value);
                  if (error) setError('');
                }}
              />

              <PasswordField
                label="Confirm Password"
                placeholder="Confirm new password"
                value={confirmPassword}
                onChange={(value) => {
                  setConfirmPassword(value);
                  if (error) setError('');
                }}
              />

              {error && (
                <p className="vec-staff-error" role="alert">
                  {error}
                </p>
              )}

              <button type="submit" className="vec-staff-submit">
                <span>Save</span>
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
