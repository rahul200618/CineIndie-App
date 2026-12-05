import React, { useState, useEffect, createContext, useContext } from 'react';
import { HashRouter, Routes, Route, Navigate, useLocation, Link } from 'react-router-dom';
import { IUser, UserRole, AuthState } from './types';
import { auth, db, isOfflineError, notifyOfflineMode, isBrowserOffline } from './services/firebase';
import {
  onAuthStateChanged,
  signOut,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  sendPasswordResetEmail
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { Film, Ticket, User, Menu, X, Shield, LogIn, Search, WifiOff } from 'lucide-react';

// Pages
import Home from './pages/Home';
import FilmDetail from './pages/FilmDetail';
import Screenings from './pages/Screenings';
import Submission from './pages/Submission';
import Login from './pages/Login';
import Directors from './pages/Directors';
import Vision from './pages/Vision';
import Collections from './pages/Collections';
import Workshops from './pages/Workshops';
import University from './pages/University';
import Player from './pages/Player';
import NotFound from './pages/NotFound';
import Privacy from './pages/Privacy';
import Terms from './pages/Terms';

const AdminDashboard = React.lazy(() => import('./pages/AdminDashboard'));
const DirectorProfile = React.lazy(() => import('./pages/DirectorProfile'));
const UserDashboard = React.lazy(() => import('./pages/UserDashboard'));
const Browse = React.lazy(() => import('./pages/Browse'));
const FilmmakerDashboard = React.lazy(() => import('./pages/FilmmakerDashboard'));
const TicketScanner = React.lazy(() => import('./pages/TicketScanner'));
const PublicProfile = React.lazy(() => import('./pages/PublicProfile'));

// Components
import DonationSection from './components/DonationSection';
import SearchModal from './components/SearchModal';
import Toast, { ToastMessage, ToastType } from './components/Toast';
import GeminiBot from './components/GeminiBot';
import NewsletterForm from './components/NewsletterForm';
import CookieBanner from './components/CookieBanner';

// --- Toast Context ---
interface ToastContextType {
  showToast: (message: string, type: ToastType) => void;
}

const ToastContext = createContext<ToastContextType | null>(null);

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) throw new Error("useToast must be used within ToastProvider");
  return context;
};

// --- Auth Context ---
interface AuthStateContext extends AuthState {
  accessToken: string | null;
  isOffline: boolean;
  login: (requestCalendarScope?: boolean) => Promise<void>;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  signupWithEmail: (name: string, email: string, password: string) => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
}

const AuthContext = createContext<AuthStateContext | null>(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};

// Cache the access token in memory.
let cachedAccessToken: string | null = null;

export const getAccessToken = async (): Promise<string | null> => {
  return cachedAccessToken;
};

const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isOffline, setIsOffline] = useState<boolean>(() => isBrowserOffline());
  const { showToast } = useToast();

  useEffect(() => {
    if (isBrowserOffline()) {
      setIsOffline(true);
      showToast('Offline Mode: You are currently offline. Showing cached content.', 'offline');
    }

    const handleOffline = () => {
      setIsOffline(true);
      showToast('Offline Mode: Connection lost. Using local cached data.', 'offline');
    };

    const handleOnline = () => {
      setIsOffline(false);
      showToast('Connection restored. Back online.', 'info');
    };

    const handleCustomOffline = (event: Event) => {
      setIsOffline(true);
      const customEvent = event as CustomEvent<{ message?: string }>;
      showToast(
        customEvent.detail?.message || 'Offline Mode: Using local cached data.',
        'offline'
      );
    };

    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);
    window.addEventListener('cineindie:offline', handleCustomOffline);

    return () => {
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('cineindie:offline', handleCustomOffline);
    };
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser: any) => {
      if (firebaseUser) {
        if (isBrowserOffline()) {
          setIsOffline(true);
          notifyOfflineMode('Offline Mode: Signed in with cached session.');
          setUser({
            _id: firebaseUser.uid,
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            name: firebaseUser.displayName || (firebaseUser.email ? firebaseUser.email.split('@')[0] : 'User'),
            role: (firebaseUser.email === 'rahul.a@atriauniversity.edu.in' || firebaseUser.email === 'rahuldheeraj.anil@gmail.com') ? UserRole.ADMIN : UserRole.USER,
            watchlist: []
          });
          setAccessToken(cachedAccessToken);
          setLoading(false);
          return;
        }

        // Fetch user data from firestore for profile/watchlist
        try {
          const userDocRef = doc(db, 'users', firebaseUser.uid);
          const userDoc = await getDoc(userDocRef);
          
          if (!userDoc.exists()) {
             // Create the user profile
             const { setDoc } = await import('firebase/firestore');
             await setDoc(userDocRef, {
                uid: firebaseUser.uid,
                email: firebaseUser.email,
                name: firebaseUser.displayName || (firebaseUser.email ? firebaseUser.email.split('@')[0] : 'User'),
                role: (firebaseUser.email === 'rahul.a@atriauniversity.edu.in' || firebaseUser.email === 'rahuldheeraj.anil@gmail.com') ? UserRole.ADMIN : UserRole.USER,
                watchlist: [],
                createdAt: new Date()
             });
             // Trigger welcome email
             import('./services/api').then(({ cineApi }) => {
                 if (firebaseUser.email) {
                    cineApi.emails.sendWelcome(firebaseUser.email, firebaseUser.displayName || undefined);
                 }
             });
          }

          const firestoreData = userDoc.exists() ? userDoc.data() : { watchlist: [] };

          const appUser = {
            _id: firebaseUser.uid,
            uid: firebaseUser.uid, 
            email: firebaseUser.email,
            name: firebaseUser.displayName || firestoreData.name || (firebaseUser.email ? firebaseUser.email.split('@')[0] : 'User'),
            role: (firebaseUser.email === 'rahul.a@atriauniversity.edu.in' || firebaseUser.email === 'rahuldheeraj.anil@gmail.com') ? UserRole.ADMIN : UserRole.USER,
            ...firestoreData,
          };
          // Re-enforce admin role if email matches, regardless of Firestore data
          if (firebaseUser.email === 'rahul.a@atriauniversity.edu.in' || firebaseUser.email === 'rahuldheeraj.anil@gmail.com') {
            appUser.role = UserRole.ADMIN;
          }
          setUser(appUser);
          
          // Only use the cached token if available
          setAccessToken(cachedAccessToken);
        } catch (err) {
          if (isOfflineError(err)) {
            setIsOffline(true);
            notifyOfflineMode('Offline Mode: Using cached profile data.');
          } else {
            console.error("Error fetching user profile:", err);
          }
          // Fallback to basic auth data
          setUser({
            _id: firebaseUser.uid,
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            name: firebaseUser.displayName || (firebaseUser.email ? firebaseUser.email.split('@')[0] : 'User'),
            role: (firebaseUser.email === 'rahul.a@atriauniversity.edu.in' || firebaseUser.email === 'rahuldheeraj.anil@gmail.com') ? UserRole.ADMIN : UserRole.USER,
            watchlist: []
          });
        }
      } else {
        setUser(null);
        setAccessToken(null);
        cachedAccessToken = null;
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const login = async (requestCalendarScope: boolean = false) => {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    if (requestCalendarScope) {
      provider.addScope('https://www.googleapis.com/auth/calendar.events');
    }
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (credential?.accessToken) {
      cachedAccessToken = credential.accessToken;
      setAccessToken(cachedAccessToken);
    }
  };

  const loginWithEmail = async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email.trim(), password);
  };

  const signupWithEmail = async (name: string, email: string, password: string) => {
    const trimmedEmail = email.trim();
    const trimmedName = name.trim() || trimmedEmail.split('@')[0];
    const cred = await createUserWithEmailAndPassword(auth, trimmedEmail, password);
    await updateProfile(cred.user, { displayName: trimmedName });

    try {
      const { setDoc } = await import('firebase/firestore');
      await setDoc(
        doc(db, 'users', cred.user.uid),
        {
          uid: cred.user.uid,
          email: trimmedEmail,
          name: trimmedName,
          role:
            trimmedEmail === 'rahul.a@atriauniversity.edu.in' ||
            trimmedEmail === 'rahuldheeraj.anil@gmail.com'
              ? UserRole.ADMIN
              : UserRole.USER,
          watchlist: [],
          createdAt: new Date()
        },
        { merge: true }
      );
    } catch (e) {
      if (isOfflineError(e)) {
        setIsOffline(true);
        notifyOfflineMode('Offline Mode: Profile will sync when back online.');
      } else {
        console.error("Failed to create Firestore user profile during signup:", e);
      }
    }

    setUser((prev: any) =>
      prev
        ? { ...prev, name: trimmedName }
        : {
            _id: cred.user.uid,
            uid: cred.user.uid,
            email: trimmedEmail,
            name: trimmedName,
            role:
              trimmedEmail === 'rahul.a@atriauniversity.edu.in' ||
              trimmedEmail === 'rahuldheeraj.anil@gmail.com'
                ? UserRole.ADMIN
                : UserRole.USER,
            watchlist: []
          }
    );
  };

  const resetPassword = async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim());
  };

  const logout = async () => {
    await signOut(auth);
    cachedAccessToken = null;
    setAccessToken(null);
  };

  const refreshUser = async () => {
    if (auth.currentUser) {
      if (isBrowserOffline()) {
        setIsOffline(true);
        notifyOfflineMode();
        return;
      }
      try {
        const userDoc = await getDoc(doc(db, 'users', auth.currentUser.uid));
        if (userDoc.exists()) {
          setUser((prev: any) => ({
            ...prev,
            ...userDoc.data()
          }));
        }
      } catch (err) {
        if (isOfflineError(err)) {
          setIsOffline(true);
          notifyOfflineMode();
        } else {
          console.error("Error refreshing user:", err);
        }
      }
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isOffline,
        login,
        loginWithEmail,
        signupWithEmail,
        resetPassword,
        logout,
        refreshUser,
        accessToken
      }}
    >
      {!loading && children}
    </AuthContext.Provider>
  );
};

// Layout Components
const Navbar = () => {
  const { user, logout, isOffline } = useAuth();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  
  // Close menu on route change
  useEffect(() => setIsMenuOpen(false), [location]);

  // Don't show Navbar on Player page
  if (location.pathname.startsWith('/watch/')) return null;

  return (
    <>
      <nav className="fixed top-0 w-full z-50 bg-cinema-950/80 backdrop-blur-md border-b border-cinema-800 transition-all duration-300">
        <div className="max-w-screen-2xl mx-auto px-6 md:px-12">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center gap-12">
              <Link to="/" className="text-3xl font-display font-bold text-cinema-text tracking-widest hover:text-white transition-colors">
                CineIndie
              </Link>
              
              {/* Desktop Menu */}
              <div className="hidden md:flex items-center space-x-8">
                <Link to="/" className="text-xs uppercase tracking-widest text-cinema-muted hover:text-cinema-accent transition-colors">Films</Link>
                <Link to="/browse" className="text-xs uppercase tracking-widest text-cinema-accent hover:text-white transition-colors">Browse</Link>
                <Link to="/collections" className="text-xs uppercase tracking-widest text-cinema-muted hover:text-cinema-accent transition-colors">Collections</Link>
                <Link to="/directors" className="text-xs uppercase tracking-widest text-cinema-muted hover:text-cinema-accent transition-colors">Directors</Link>
                <Link to="/screenings" className="text-xs uppercase tracking-widest text-cinema-muted hover:text-cinema-accent transition-colors">Screenings</Link>
              </div>
            </div>

            <div className="flex items-center space-x-6">
              {isOffline && (
                <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-amber-500/30 bg-amber-500/10 text-amber-300 text-[10px] uppercase tracking-widest font-semibold">
                  <WifiOff className="w-3 h-3" />
                  Offline Mode
                </span>
              )}
              <button onClick={() => setIsSearchOpen(true)} className="text-cinema-muted hover:text-white">
                <Search className="w-5 h-5" />
              </button>

              <div className="hidden md:flex items-center space-x-6">
                <Link to="/submit" className="text-xs uppercase tracking-widest bg-cinema-text text-cinema-950 px-4 py-2 font-semibold hover:bg-white transition-colors">Submit Film</Link>
                
                {user ? (
                  <div className="flex items-center space-x-4 ml-4">
                    {user.role === UserRole.ADMIN && (
                       <Link to="/admin" className="text-xs border border-cinema-700 bg-cinema-800 px-3 py-1 rounded text-cinema-text hover:bg-cinema-700">Admin</Link>
                    )}
                    {(user.role === UserRole.ADMIN || user.role === UserRole.FILMMAKER) && (
                       <Link to="/creator" className="text-xs border border-cinema-accent text-cinema-accent px-3 py-1 rounded hover:bg-cinema-accent hover:text-black transition-colors">Studio</Link>
                    )}
                    <Link to="/dashboard" className="text-sm text-cinema-text font-serif italic hidden lg:inline hover:text-cinema-accent">Hello, {user.name}</Link>
                    <button onClick={logout} className="text-xs text-cinema-muted hover:text-red-400">Logout</button>
                  </div>
                ) : (
                  <Link to="/login" className="flex items-center text-xs uppercase tracking-widest text-cinema-muted hover:text-white">
                    Sign In
                  </Link>
                )}
              </div>

               {/* Mobile Menu Button */}
              <div className="md:hidden flex items-center">
                <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="text-cinema-text">
                  {isMenuOpen ? <X /> : <Menu />}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden bg-cinema-950 border-b border-cinema-800 absolute w-full z-50">
            <div className="px-4 pt-4 pb-8 space-y-4 flex flex-col items-center">
              <Link to="/" className="text-lg font-serif text-cinema-text">Films</Link>
              <Link to="/browse" className="text-lg font-serif text-cinema-accent">Browse</Link>
              <Link to="/collections" className="text-lg font-serif text-cinema-text">Collections</Link>
              <Link to="/directors" className="text-lg font-serif text-cinema-text">Directors</Link>
              <Link to="/screenings" className="text-lg font-serif text-cinema-text">Events</Link>
              <Link to="/submit" className="text-lg font-serif text-cinema-text">Submit a Film</Link>
              {user ? (
                <>
                   {user.role === UserRole.ADMIN && <Link to="/admin" className="text-cinema-accent">Admin Dashboard</Link>}
                   {(user.role === UserRole.ADMIN || user.role === UserRole.FILMMAKER) && <Link to="/creator" className="text-cinema-accent">Creator Studio</Link>}
                   <Link to="/dashboard" className="text-cinema-text">My Profile</Link>
                   <button onClick={logout} className="text-cinema-muted">Logout</button>
                </>
              ) : (
                <Link to="/login" className="text-cinema-text">Login</Link>
              )}
            </div>
          </div>
        )}
      </nav>
      {isSearchOpen && <SearchModal onClose={() => setIsSearchOpen(false)} />}
    </>
  );
};

const Footer = () => {
  const location = useLocation();
  // Don't show footer on Player page
  if (location.pathname.startsWith('/watch/')) return null;

  return (
    <footer className="bg-cinema-950 border-t border-cinema-800 py-16">
      <div className="max-w-screen-2xl mx-auto px-6 md:px-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          <div>
            <h2 className="text-2xl font-display text-cinema-text mb-6">CineIndie</h2>
            <p className="text-cinema-muted text-sm leading-relaxed max-w-xs">
              Curated independent films from around the world. Watch, support, and celebrate independent cinema.
            </p>
          </div>
          <div>
            <h3 className="font-bold text-cinema-text mb-6 uppercase tracking-widest text-xs">Platform</h3>
            <ul className="space-y-3 text-sm text-cinema-muted">
              <li><Link to="/" className="hover:text-cinema-accent">Browse Films</Link></li>
              <li><Link to="/workshops" className="hover:text-cinema-accent">Workshops</Link></li>
              <li><Link to="/screenings" className="hover:text-cinema-accent">Screenings</Link></li>
              <li><Link to="/collections" className="hover:text-cinema-accent">Collections</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="font-bold text-cinema-text mb-6 uppercase tracking-widest text-xs">Support</h3>
            <ul className="space-y-3 text-sm text-cinema-muted">
              <li><Link to="/vision" className="hover:text-cinema-accent">About Us</Link></li>
              <li><Link to="/university" className="hover:text-cinema-accent">Student Portal</Link></li>
              <li><Link to="/submit" className="hover:text-cinema-accent">Submit Film</Link></li>
              <li><a href="#" className="hover:text-cinema-accent">Contact</a></li>
            </ul>
          </div>
          <div>
             <h3 className="font-bold text-cinema-text mb-6 uppercase tracking-widest text-xs">Stay Connected</h3>
             <p className="text-cinema-muted text-sm mb-4">Join our newsletter for weekly curation.</p>
             <NewsletterForm />
          </div>
        </div>
        
        <div className="border-t border-cinema-800 mt-16 pt-8 flex flex-col md:flex-row justify-between items-center text-xs text-cinema-700">
          <p>© 2026 CineIndie Cinema Ecosystem. All rights reserved.</p>
          <div className="flex space-x-6 mt-4 md:mt-0 items-center">
            <Link to="/privacy" className="hover:text-cinema-text">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-cinema-text">Terms of Service</Link>
            <a href="#" className="hover:text-cinema-text">Twitter</a>
            <a href="#" className="hover:text-cinema-text">Instagram</a>
            <a href="#" className="hover:text-cinema-text">Letterboxd</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

// Protected Route Wrapper
const ProtectedRoute = ({ children, adminOnly = false }: { children?: React.ReactNode, adminOnly?: boolean }) => {
  const { user, isAuthenticated } = useAuth();
  
  if (!isAuthenticated) return <Navigate to="/login" />;
  if (adminOnly && user?.role !== UserRole.ADMIN) return <Navigate to="/" />;
  
  return <>{children}</>;
};

const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

const App = () => {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = (message: string, type: ToastType) => {
    setToasts((prev) => {
      // Prevent duplicate Offline Mode toasts from stacking
      if (type === 'offline' || message.toLowerCase().includes('offline mode')) {
        const existingOffline = prev.some(
          (t) => t.type === 'offline' || t.message.toLowerCase().includes('offline mode')
        );
        if (existingOffline) return prev;
      }
      const id = Math.random().toString(36).substring(2, 11);
      return [...prev, { id, message, type }];
    });
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      <AuthProvider>
        <HashRouter>
          <ScrollToTop />
          <div className="min-h-screen bg-cinema-950 text-cinema-text flex flex-col">
            <Navbar />
            <main className="flex-grow pt-20 has-[[href^='/watch/']]:pt-0">
              <React.Suspense fallback={<div className="h-screen flex items-center justify-center text-cinema-accent animate-pulse font-serif tracking-widest uppercase">Loading Scope...</div>}>
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/film/:id" element={<FilmDetail />} />
                  <Route path="/watch/:id" element={<Player />} />
                  <Route path="/director/:id" element={<DirectorProfile />} />
                  <Route path="/directors" element={<Directors />} />
                  <Route path="/vision" element={<Vision />} />
                  <Route path="/screenings" element={<Screenings />} />
                  <Route path="/collections" element={<Collections />} />
                  <Route path="/workshops" element={<Workshops />} />
                  <Route path="/university" element={<University />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/browse" element={<Browse />} />
                  
                  <Route path="/dashboard" element={
                    <ProtectedRoute>
                      <UserDashboard />
                    </ProtectedRoute>
                  } />

                  <Route path="/submit" element={
                    <ProtectedRoute>
                      <Submission />
                    </ProtectedRoute>
                  } />
                  
                  <Route path="/admin" element={
                    <ProtectedRoute adminOnly>
                      <AdminDashboard />
                    </ProtectedRoute>
                  } />

                  <Route path="/admin/scanner" element={
                    <ProtectedRoute adminOnly>
                      <TicketScanner />
                    </ProtectedRoute>
                  } />

                  <Route path="/u/:id" element={<PublicProfile />} />

                  <Route path="/creator" element={
                    <ProtectedRoute>
                      <FilmmakerDashboard />
                    </ProtectedRoute>
                  } />

                  <Route path="/privacy" element={<Privacy />} />
                  <Route path="/terms" element={<Terms />} />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </React.Suspense>
            </main>
            
            {/* Global Donation Section before Footer */}
            <Routes>
              <Route path="/watch/:id" element={null} />
              <Route path="*" element={<DonationSection />} />
            </Routes>
            <Footer />

            {/* Toast Container */}
            <div className="fixed bottom-4 right-4 z-[200] flex flex-col gap-2">
              {toasts.map((toast) => (
                <Toast key={toast.id} toast={toast} onClose={removeToast} />
              ))}
            </div>

            <CookieBanner />
            <GeminiBot />
          </div>
        </HashRouter>
      </AuthProvider>
    </ToastContext.Provider>
  );
};

export default App;