import React from 'react';
import { Link } from 'react-router-dom';
import { Film } from 'lucide-react';

const NotFound: React.FC = () => {
  return (
    <div className="h-[80vh] flex flex-col items-center justify-center text-center px-6">
      <div className="w-24 h-24 bg-cinema-900 rounded-full flex items-center justify-center mb-8 text-cinema-accent">
        <Film className="w-12 h-12" />
      </div>
      <h1 className="text-6xl font-display text-white mb-4">404</h1>
      <p className="text-2xl font-serif text-cinema-text mb-2">Scene Missing</p>
      <p className="text-cinema-muted max-w-md mb-8">
        The reel you are looking for has been cut from the final edit or never existed.
      </p>
      <Link 
        to="/" 
        className="px-8 py-3 bg-cinema-text text-cinema-950 font-bold rounded-sm hover:bg-white transition-colors"
      >
        Back to Cinema
      </Link>
    </div>
  );
};

export default NotFound;