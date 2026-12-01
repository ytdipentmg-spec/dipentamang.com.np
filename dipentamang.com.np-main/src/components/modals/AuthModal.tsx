import React, { useState, useEffect } from 'react';
import { X, AlertCircle, Eye, EyeOff, ShieldCheck, Lock, CheckCircle2 } from 'lucide-react';
import { loginUser, loginUserAsync, registerUser, updateUser, setCurrentUser } from '../../services/storage.ts';
import { validateSignupForm } from '../../utils/signupValidation.ts';

interface AuthModalProps {
  isOpen: boolean;
  initialMode?: 'signin' | 'signup';
  onClose: () => void;
  onSuccess: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  initialMode = 'signin',
  onClose,
  onSuccess
}) => {
  const [mode, setMode] = useState<'signin' | 'signup'>(initialMode);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Admin password lock prompt state
  const [showAdminPrompt, setShowAdminPrompt] = useState(false);
  const [adminPasswordInput, setAdminPasswordInput] = useState('');
  const [adminPasswordError, setAdminPasswordError] = useState('');
  const [showAdminPassword, setShowAdminPassword] = useState(false);

  // Form states
  const [emailOrPhone, setEmailOrPhone] = useState('');
  const [fullName, setFullName] = useState('');
  const [dob, setDob] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [profilePhoto, setProfilePhoto] = useState<string>('');
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; phone?: string; confirmPassword?: string }>({});

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  if (!isOpen) return null;

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => setProfilePhoto(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      const res = await loginUserAsync(emailOrPhone, password);
      if (res.success) {
        onSuccess();
        onClose();
      } else {
        setErrorMsg(res.message || 'Login failed. Please check your credentials or create an account.');
      }
    } catch {
      const res = loginUser(emailOrPhone, password);
      if (res.success) {
        onSuccess();
        onClose();
      } else {
        setErrorMsg(res.message || 'Login failed. Please check your credentials.');
      }
    }
  };

  const handleAdminUnlockLogin = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setAdminPasswordError('');
    if (adminPasswordInput.trim() === 'Upgrade2B1') {
      try {
        localStorage.setItem('upskill_admin_unlocked', 'true');
      } catch (err) {
        console.warn('Could not save unlock state:', err);
      }
      const res = loginUser('dipentmg4676@gmail.com', 'Upgrade2B1');
      if (res.success) {
        onSuccess();
        onClose();
      } else {
        setAdminPasswordError(res.message || 'Admin login failed.');
      }
    } else {
      setAdminPasswordError('Invalid admin verification password. Access denied.');
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setFieldErrors({});

    // 1. Client-side React validation hook (disposable domain and 10-digit phone)
    const validation = validateSignupForm({ email, phone });
    if (!validation.isValid) {
      setFieldErrors(validation.errors);
      setErrorMsg(validation.errors.email || validation.errors.phone || 'Please resolve the highlighted errors.');
      return;
    }

    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setFieldErrors({ confirmPassword: 'Passwords do not match. Please enter the same password.' });
      setErrorMsg('Password and Confirm Password do not match. Please enter the same password.');
      return;
    }

    // 2. Server-side validation & live registration via Express /api/auth/signup
    let serverUser: any = null;
    try {
      const apiRes = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: fullName,
          email,
          phone,
          password,
          dob: dob || '2000-01-01',
          profilePhoto
        })
      });

      const apiData = await apiRes.json();
      if (!apiRes.ok || !apiData.success) {
        if (apiData.field) {
          setFieldErrors({ [apiData.field]: apiData.message });
        }
        setErrorMsg(apiData.message || 'Registration failed.');
        return;
      }
      if (apiData.user) {
        serverUser = apiData.user;
      }
    } catch {
      // Continue to local client storage if network or offline
    }

    // 3. Register user in persistent local store
    const res = registerUser({
      name: fullName,
      dob,
      phone,
      email,
      password,
      profilePhoto: profilePhoto || undefined
    });

    if (res.success || serverUser) {
      if (serverUser) {
        updateUser(serverUser, 'System');
        setCurrentUser(serverUser);
      }
      onSuccess();
      onClose();
    } else {
      setErrorMsg(res.message || 'Registration failed.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/75 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-200">
      <div className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 my-8 overflow-hidden">
        {/* Header Bar (No close button on login page) */}
        <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-700 to-indigo-600 flex items-center justify-center text-white font-extrabold text-sm">
              UP
            </div>
            <span className="font-extrabold text-base text-slate-900 dark:text-white">
              UPSKILL <span className="text-amber-500">PRO</span> ★
            </span>
          </div>
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-400">
            <Lock className="w-3.5 h-3.5" />
            <span>Sign In Required</span>
          </span>
        </div>

        {/* Content matching Page 1 & 2 of Template */}
        <div className="p-6 sm:p-7 space-y-5">
          <div className="text-center space-y-1">
            <h2 className="text-2xl font-black text-slate-900 dark:text-white">
              {mode === 'signin' ? 'Sign In' : 'Create Account'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {mode === 'signin'
                ? 'Sign in to continue your Cambridge Upskill Practice'
                : 'Sign up to start your Cambridge Upskill practice journey (18+ only)'}
            </p>
          </div>

          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs font-semibold flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {mode === 'signin' ? (
            /* Sign In Form (Page 1) */
            <form onSubmit={handleSignIn} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  Email or Phone
                </label>
                <input
                  type="text"
                  required
                  value={emailOrPhone}
                  onChange={(e) => setEmailOrPhone(e.target.value)}
                  placeholder="Enter your email or phone (e.g. daya.rai@example.com)"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-blue-500 focus:outline-hidden pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md shadow-blue-500/25 transition-all flex items-center justify-center gap-2"
              >
                <span>Login</span>
                <span className="text-base">→</span>
              </button>

              <div className="relative my-4 text-center">
                <span className="bg-white dark:bg-slate-900 px-3 text-xs text-slate-400">or</span>
                <div className="absolute inset-x-0 top-1/2 -z-10 border-t border-slate-200 dark:border-slate-800" />
              </div>

              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setErrorMsg('');
                  setFieldErrors({});
                  setPassword('');
                  setConfirmPassword('');
                }}
                className="w-full py-2.5 rounded-xl border-2 border-blue-600 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/30 font-bold text-sm transition-all cursor-pointer"
              >
                Create a New Account
              </button>

              <div className="pt-2">
                {showAdminPrompt ? (
                  <div className="p-4 rounded-2xl bg-amber-50/90 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-700/60 space-y-3 animate-in fade-in zoom-in-95 text-left">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-xl bg-amber-500/20 text-amber-700 dark:text-amber-300 flex items-center justify-center font-bold">
                          <Lock className="w-4 h-4" />
                        </div>
                        <div>
                          <h4 className="text-xs font-black text-slate-900 dark:text-white">Admin Panel Verification</h4>
                          <p className="text-[10px] text-slate-500">Authorized: <strong className="text-slate-800 dark:text-slate-200">Dipen Tamang</strong></p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => { setShowAdminPrompt(false); setAdminPasswordInput(''); setAdminPasswordError(''); }}
                        className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-xs p-1 cursor-pointer"
                        title="Cancel"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    {adminPasswordError && (
                      <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900/60 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>{adminPasswordError}</span>
                      </div>
                    )}

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                        Admin Verification Password
                      </label>
                      <div className="relative">
                        <input
                          type={showAdminPassword ? 'text' : 'password'}
                          value={adminPasswordInput}
                          onChange={(e) => { setAdminPasswordInput(e.target.value); setAdminPasswordError(''); }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleAdminUnlockLogin();
                            }
                          }}
                          placeholder="Enter admin password"
                          className="w-full px-3.5 py-2 pr-10 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-amber-500 font-mono"
                          autoFocus
                        />
                        <button
                          type="button"
                          onClick={() => setShowAdminPassword(!showAdminPassword)}
                          className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 cursor-pointer"
                        >
                          {showAdminPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => handleAdminUnlockLogin()}
                        className="flex-1 py-2 px-3 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-xs cursor-pointer"
                      >
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>Verify & Login</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => { setShowAdminPrompt(false); setAdminPasswordInput(''); setAdminPasswordError(''); }}
                        className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-bold text-xs hover:bg-slate-100 dark:hover:bg-slate-800 transition-all cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setShowAdminPrompt(true);
                      setAdminPasswordInput('');
                      setAdminPasswordError('');
                    }}
                    className="w-full py-2.5 px-3 rounded-xl bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/40 dark:hover:bg-amber-900/50 border border-amber-300 dark:border-amber-700/60 text-amber-800 dark:text-amber-300 font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-xs cursor-pointer"
                    title="Quick Admin Verification Login (Locked with Admin Password)"
                  >
                    <Lock className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                    <span>Quick Admin Login Account: Dipen Tamang</span>
                  </button>
                )}
              </div>
            </form>
          ) : (
            /* Create Account Form (Page 2) */
            <form onSubmit={handleSignUp} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                  Date of Birth * (Must be 18+)
                </label>
                <input
                  type="date"
                  required
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                  className="w-full px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                  Phone Number * (10 Digits)
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    if (fieldErrors.phone) setFieldErrors(prev => ({ ...prev, phone: undefined }));
                  }}
                  placeholder="98XXXXXXXX"
                  maxLength={10}
                  className={`w-full px-4 py-2 rounded-xl border ${fieldErrors.phone ? 'border-rose-500 ring-1 ring-rose-500' : 'border-slate-300 dark:border-slate-700'} bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-blue-500`}
                />
                {fieldErrors.phone && (
                  <p className="text-xs text-rose-500 font-semibold mt-1">{fieldErrors.phone}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (fieldErrors.email) setFieldErrors(prev => ({ ...prev, email: undefined }));
                  }}
                  placeholder="name@example.com"
                  className={`w-full px-4 py-2 rounded-xl border ${fieldErrors.email ? 'border-rose-500 ring-1 ring-rose-500' : 'border-slate-300 dark:border-slate-700'} bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-blue-500`}
                />
                {fieldErrors.email && (
                  <p className="text-xs text-rose-500 font-semibold mt-1">{fieldErrors.email}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                  Profile Photo (Optional)
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="w-full text-xs text-slate-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-slate-100 file:text-slate-700 hover:file:bg-slate-200"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                  Password * (Min 6 characters)
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (fieldErrors.confirmPassword) setFieldErrors(prev => ({ ...prev, confirmPassword: undefined }));
                    }}
                    placeholder="Min 6 characters"
                    className="w-full px-4 py-2 pr-10 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                  Confirm Password * (Re-enter same password)
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      if (fieldErrors.confirmPassword) setFieldErrors(prev => ({ ...prev, confirmPassword: undefined }));
                    }}
                    placeholder="Re-enter your password"
                    className={`w-full px-4 py-2 pr-10 rounded-xl border ${
                      (password.length > 0 && confirmPassword.length >= password.length && password !== confirmPassword) || fieldErrors.confirmPassword
                        ? 'border-rose-500 ring-1 ring-rose-500'
                        : password.length > 0 && confirmPassword.length === password.length && password === confirmPassword
                        ? 'border-emerald-500 ring-1 ring-emerald-500'
                        : 'border-slate-300 dark:border-slate-700'
                    } bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-blue-500`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                    aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {password.length > 0 && confirmPassword.length === password.length && password === confirmPassword ? (
                  <p className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold mt-1 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Same password entered</span>
                  </p>
                ) : ((password.length > 0 && confirmPassword.length >= password.length && password !== confirmPassword) || fieldErrors.confirmPassword) ? (
                  <p className="text-xs text-rose-500 font-semibold mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>{fieldErrors.confirmPassword || 'Passwords do not match. Please enter the same password.'}</span>
                  </p>
                ) : null}
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md shadow-blue-500/25 transition-all flex items-center justify-center gap-2 mt-2"
              >
                <span>Create Account</span>
                <span className="text-base">→</span>
              </button>

              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setMode('signin');
                    setErrorMsg('');
                    setFieldErrors({});
                    setPassword('');
                    setConfirmPassword('');
                  }}
                  className="text-xs text-blue-600 dark:text-blue-400 font-semibold hover:underline"
                >
                  Already have an account? Sign In →
                </button>
              </div>
            </form>
          )}

          <p className="text-[11px] text-center text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800">
            © 2026 Dipen Tamang • All rights reserved
          </p>
        </div>
      </div>
    </div>
  );
};
