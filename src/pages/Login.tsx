import React from 'react';
import { useAuth } from '../App';
import { useNavigate } from 'react-router-dom';

const Login: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [isLoggingIn, setIsLoggingIn] = React.useState(false);

  const handleGoogleLogin = async () => {
    if (isLoggingIn) return;
    setIsLoggingIn(true);
    try {
      await login();
      navigate('/');
    } catch (err) {
      console.error("Login failed:", err);
    } finally {
      setIsLoggingIn(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center bg-white">
      <div className="w-full max-w-md p-8">
        <h1 className="text-4xl font-serif text-center text-black mb-2">Welcome Back</h1>
        <p className="text-gray-500 text-center mb-10">Sign in to CineIndie ecosystem</p>

        <div className="space-y-4">
          <button 
            onClick={handleGoogleLogin}
            disabled={isLoggingIn}
            className="w-full border border-gray-200 py-4 flex items-center justify-center space-x-3 text-gray-700 hover:bg-gray-50 transition-colors rounded-sm font-bold shadow-sm disabled:opacity-50"
          >
             {isLoggingIn ? (
               <span className="animate-pulse">Authenticating...</span>
             ) : (
               <>
                 <svg className="w-5 h-5" viewBox="0 0 24 24"><path fill="currentColor" d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .533 5.333.533 12S5.867 24 12.48 24c3.44 0 6.013-1.133 8.107-3.293 2.133-2.133 2.8-5.133 2.8-7.56 0-.747-.053-1.467-.16-2.227h-10.747z"/></svg>
                 <span>Continue with Google</span>
               </>
             )}
          </button>
        </div>

        <p className="text-center text-gray-500 text-sm mt-12 bg-gray-50 p-4 border border-gray-100 italic">
          "Cinema is a mirror that can focus on each of us individually."
        </p>
      </div>
    </div>
  );
};

export default Login;
