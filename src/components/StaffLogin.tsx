import React, { useEffect, useState } from 'react';
import './StaffLogin.css';

interface StaffLoginProps {
  open: boolean;
  onClose: () => void;
  onLoginSuccess: (role: StaffRole) => void;
  rolePasswords: Partial<Record<StaffRole, string>>;
  onPasswordUpdate: (role: StaffRole, newPassword: string) => void;
}

const DUMMY_VERIFICATION_EMAIL = 'nts123@gmail.com';
const DUMMY_VERIFICATION_OTP = '123456';

const STAFF_ROLES = [
  'Principal',
  'Domain Head',
  'NTS - Non Teaching Staff',
] as const;
export type StaffRole = (typeof STAFF_ROLES)[number];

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

  const handleVerifySubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedOtp = otp.trim();

    if (!trimmedEmail || !trimmedOtp) {
      setError('Please enter your email and 6-digit OTP.');
      return;
    }

    if (
      trimmedEmail !== DUMMY_VERIFICATION_EMAIL ||
      trimmedOtp !== DUMMY_VERIFICATION_OTP
    ) {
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
        src="/videos/campus-hero.mp4"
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
            <h2 id="vec-staff-role-title" className="vec-staff-role-title">
              Role
            </h2>

            <div className="vec-staff-role-buttons" role="group" aria-label="Select Role">
              {STAFF_ROLES.map((item) => (
                <button
                  key={item}
                  type="button"
                  className="vec-staff-role-btn"
                  onClick={() => handleSelectRole(item)}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 'login' && selectedRole && (
          <div className="vec-staff-card vec-staff-login-card">
            <h2 id="vec-staff-login-title" className="vec-staff-title">
              Login
            </h2>

            <form
              className="vec-staff-form"
              onSubmit={handleLoginSubmit}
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
                  autoFocus
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError('');
                  }}
                />
              </label>

              <label className="vec-staff-field">
                <span>OTP</span>
                <input
                  type="text"
                  inputMode="numeric"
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
