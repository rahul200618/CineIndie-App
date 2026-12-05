import React, { useState, useEffect } from 'react';
import { useAuth, useToast } from '../App';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, User, Eye, EyeOff, AlertCircle, ArrowRight, CheckCircle2 } from 'lucide-react';

const formatFirebaseAuthError = (err: any): string => {
  const code = err?.code || '';
  switch (code) {
    case 'auth/email-already-in-use':
      return 'This email is already registered. Please switch to Sign In or reset your password.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/weak-password':
      return 'Password should be at least 6 characters long.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Invalid email or password. If you signed up with Google, click "Continue with Google" below.';
    case 'auth/operation-not-allowed':
      return 'Email/Password sign-in is not enabled yet in Firebase Console. Go to Firebase Console → Authentication → Sign-in method → Enable "Email/Password", or use "Continue with Google" below.';
    case 'auth/unauthorized-domain':
      return 'This domain is not authorized in your Firebase project. Add this URL under Firebase Console → Authentication → Settings → Authorized domains.';
    case 'auth/popup-blocked':
      return 'Sign-in popup was blocked by your browser. Please allow popups for this site and try again.';
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'Google sign-in popup was closed before completing authentication.';
    default:
      return err?.message || 'Authentication failed. Please check your credentials and try again.';
  }
};

const Login: React.FC = () => {
  const { user, login, loginWithEmail, signupWithEmail, resetPassword } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [mode, setMode] = useState<'signin' | 'signup' | 'reset'>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [resetSent, setResetSent] = useState(false);

  useEffect(() => {
    if (user) {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  const handleGoogleLogin = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      await login(false);
      showToast('Signed in with Google successfully!', 'success');
      navigate('/dashboard');
    } catch (err: any) {
      console.error("Google login failed:", err);
      const msg = formatFirebaseAuthError(err);
      setErrorMsg(msg);
      showToast(msg, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setErrorMsg(null);

    if (mode === 'reset') {
      if (!email.trim()) {
        setErrorMsg('Please enter your email address to receive a password reset link.');
        return;
      }
      setIsSubmitting(true);
      try {
        await resetPassword(email);
        setResetSent(true);
        showToast('Password reset link sent to your email!', 'success');
      } catch (err: any) {
        const msg = formatFirebaseAuthError(err);
        setErrorMsg(msg);
        showToast(msg, 'error');
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    if (mode === 'signup') {
      if (!name.trim()) {
        setErrorMsg('Please enter your full name.');
        return;
      }
      if (password.length < 6) {
        setErrorMsg('Password must be at least 6 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setErrorMsg('Passwords do not match.');
        return;
      }
    }

    setIsSubmitting(true);
    try {
      if (mode === 'signup') {
        await signupWithEmail(name, email, password);
        showToast('Account created! Welcome to CineIndie.', 'success');
      } else {
        await loginWithEmail(email, password);
        showToast('Welcome back to CineIndie!', 'success');
      }
      navigate('/dashboard');
    } catch (err: any) {
      console.error("Email auth failed:", err);
      const msg = formatFirebaseAuthError(err);
      setErrorMsg(msg);
      showToast(msg, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-[88vh] flex items-center justify-center bg-cinema-950 px-4 py-12">
      <div className="w-full max-w-md bg-cinema-900 border border-cinema-800 p-8 sm:p-10 shadow-2xl rounded-sm text-white">
        <div className="text-center mb-8">
          <span className="text-[10px] font-mono uppercase tracking-[0.25em] text-cinema-accent block mb-2">
            CineIndie Arthouse Ecosystem
          </span>
          <h1 className="text-3xl font-serif text-white mb-2">
            {mode === 'signin'
              ? 'Welcome Back'
              : mode === 'signup'
              ? 'Create Your Account'
              : 'Reset Password'}
          </h1>
          <p className="text-cinema-muted text-xs">
            {mode === 'signin'
              ? 'Sign in with your Gmail / Email and password or Google account'
              : mode === 'signup'
              ? 'Join the independent cinema community'
              : 'Enter your registered email to receive a password reset link'}
          </p>
        </div>

        {/* Mode Switcher Tabs */}
        {mode !== 'reset' && (
          <div className="grid grid-cols-2 bg-cinema-950 p-1 border border-cinema-800 mb-6">
            <button
              type="button"
              onClick={() => {
                setMode('signin');
                setErrorMsg(null);
              }}
              className={`py-2.5 text-xs font-bold uppercase tracking-widest transition-colors ${
                mode === 'signin' ? 'bg-cinema-accent text-cinema-950' : 'text-cinema-muted hover:text-white'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setErrorMsg(null);
              }}
              className={`py-2.5 text-xs font-bold uppercase tracking-widest transition-colors ${
                mode === 'signup' ? 'bg-cinema-accent text-cinema-950' : 'text-cinema-muted hover:text-white'
              }`}
            >
              Sign Up
            </button>
          </div>
        )}

        {errorMsg && (
          <div className="mb-6 p-4 bg-red-950/60 border border-red-800/80 text-red-200 text-xs leading-relaxed flex items-start gap-2.5 rounded-sm">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {mode === 'reset' && resetSent && (
          <div className="mb-6 p-4 bg-emerald-950/60 border border-emerald-800/80 text-emerald-200 text-xs leading-relaxed flex items-start gap-2.5 rounded-sm">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <span>Password reset email sent! Check your inbox and spam folder, then return to Sign In.</span>
          </div>
        )}

        {/* Email / Gmail & Password Form */}
        <form onSubmit={handleEmailAuth} className="space-y-4">
          {mode === 'signup' && (
            <div>
              <label className="block text-[10px] uppercase tracking-widest text-cinema-muted mb-1.5">
                Full Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-cinema-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your Name"
                  className="w-full bg-cinema-950 border border-cinema-800 pl-10 pr-4 py-3 text-sm text-white outline-none focus:border-cinema-accent transition-colors"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-[10px] uppercase tracking-widest text-cinema-muted mb-1.5">
              Gmail / Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-cinema-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@gmail.com"
                className="w-full bg-cinema-950 border border-cinema-800 pl-10 pr-4 py-3 text-sm text-white outline-none focus:border-cinema-accent transition-colors"
              />
            </div>
          </div>

          {mode !== 'reset' && (
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="block text-[10px] uppercase tracking-widest text-cinema-muted">
                  Password
                </label>
                {mode === 'signin' && (
                  <button
                    type="button"
                    onClick={() => {
                      setMode('reset');
                      setErrorMsg(null);
                      setResetSent(false);
                    }}
                    className="text-[10px] uppercase tracking-wider text-cinema-accent hover:underline"
                  >
                    Forgot Password?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-cinema-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-cinema-950 border border-cinema-800 pl-10 pr-10 py-3 text-sm text-white outline-none focus:border-cinema-accent transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-cinema-muted hover:text-white"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          )}

          {mode === 'signup' && (
            <div>
              <label className="block text-[10px] uppercase tracking-widest text-cinema-muted mb-1.5">
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-cinema-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-cinema-950 border border-cinema-800 pl-10 pr-4 py-3 text-sm text-white outline-none focus:border-cinema-accent transition-colors"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-cinema-accent text-cinema-950 py-3.5 text-xs font-bold uppercase tracking-widest hover:bg-white transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <span>
              {isSubmitting
                ? 'Processing...'
                : mode === 'signin'
                ? 'Sign In with Email'
                : mode === 'signup'
                ? 'Create Account'
                : 'Send Reset Link'}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>

          {mode === 'reset' && (
            <button
              type="button"
              onClick={() => {
                setMode('signin');
                setErrorMsg(null);
              }}
              className="w-full py-2 text-xs text-cinema-muted hover:text-white uppercase tracking-widest"
            >
              Back to Sign In
            </button>
          )}
        </form>

        {/* Divider */}
        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-cinema-800"></div>
          </div>
          <div className="relative flex justify-center text-[10px] uppercase tracking-widest">
            <span className="bg-cinema-900 px-3 text-cinema-muted">Or One-Click Google OAuth</span>
          </div>
        </div>

        {/* Google Popup Sign-In / Sign-Up */}
        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={isSubmitting}
          className="w-full bg-white text-black hover:bg-gray-100 py-3.5 flex items-center justify-center space-x-3 transition-colors rounded-sm text-xs font-bold uppercase tracking-widest shadow-sm disabled:opacity-50"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24">
            <path
              fill="currentColor"
              d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .533 5.333.533 12S5.867 24 12.48 24c3.44 0 6.013-1.133 8.107-3.293 2.133-2.133 2.8-5.133 2.8-7.56 0-.747-.053-1.467-.16-2.227h-10.747z"
            />
          </svg>
          <span>{mode === 'signup' ? 'Sign Up with Google' : 'Continue with Google'}</span>
        </button>

        <p className="text-center text-cinema-muted text-xs mt-8 bg-cinema-950 p-4 border border-cinema-800 italic">
          &ldquo;Cinema is a mirror that can focus on each of us individually.&rdquo;
        </p>
      </div>
    </div>
  );
};

export default Login;
