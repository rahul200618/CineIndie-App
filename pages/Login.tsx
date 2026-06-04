import React, { useState } from 'react';
import { useAuth } from '../App';
import { useNavigate } from 'react-router-dom';
import { Github } from 'lucide-react';

const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await login(email);
    navigate('/');
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center bg-white">
      <div className="w-full max-w-md p-8">
        <h1 className="text-4xl font-serif text-center text-black mb-2">Welcome Back</h1>
        <p className="text-gray-500 text-center mb-10">Sign in to your account</p>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
            <input 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full bg-gray-50 border border-gray-200 p-3 text-black rounded-sm focus:ring-2 focus:ring-cinema-accent focus:border-transparent outline-none transition-all"
            />
          </div>
          
          <div>
             <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
             <input 
               type="password"
               placeholder="••••••••"
               className="w-full bg-gray-50 border border-gray-200 p-3 text-black rounded-sm focus:ring-2 focus:ring-cinema-accent focus:border-transparent outline-none transition-all"
             />
          </div>

          <button type="submit" className="w-full bg-cinema-accent text-white py-3 font-bold rounded-sm hover:bg-cinema-700 transition-colors">
            Sign In
          </button>
        </form>

        <div className="relative my-8">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-200"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-2 bg-white text-gray-500">or</span>
          </div>
        </div>

        <div className="space-y-3">
          <button className="w-full border border-gray-200 py-3 flex items-center justify-center space-x-2 text-gray-700 hover:bg-gray-50 transition-colors rounded-sm font-medium">
             <svg className="w-5 h-5" viewBox="0 0 24 24"><path fill="currentColor" d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .533 5.333.533 12S5.867 24 12.48 24c3.44 0 6.013-1.133 8.107-3.293 2.133-2.133 2.8-5.133 2.8-7.56 0-.747-.053-1.467-.16-2.227h-10.747z"/></svg>
             <span>Continue with Google</span>
          </button>
        </div>

        <p className="text-center text-gray-500 text-sm mt-8">
          Don't have an account? <span className="text-cinema-accent font-bold cursor-pointer hover:underline">Sign Up</span>
        </p>
      </div>
    </div>
  );
};

export default Login;