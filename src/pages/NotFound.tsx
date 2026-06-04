import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Film } from 'lucide-react';

const NotFound = () => {
  return (
    <div className="min-h-screen bg-cinema-950 flex flex-col items-center justify-center px-6 text-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="mb-8"
      >
        <div className="relative inline-block">
          <Film className="w-24 h-24 text-cinema-800" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-cinema-accent font-bold text-4xl">
            404
          </div>
        </div>
      </motion.div>
      
      <h1 className="text-4xl md:text-5xl font-display font-bold text-cinema-text mb-4">
        Scene Not Found
      </h1>
      
      <p className="text-cinema-muted text-lg mb-12 max-w-md mx-auto">
        The page you are looking for has been cut from the final edit or never existed in the script.
      </p>
      
      <Link 
        to="/" 
        className="bg-cinema-text text-cinema-950 px-8 py-4 font-bold uppercase tracking-widest text-sm hover:bg-white transition-colors"
      >
        Return to Home
      </Link>
    </div>
  );
};

export default NotFound;
