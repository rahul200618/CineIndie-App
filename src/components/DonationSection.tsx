import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Heart, Globe, Coffee } from 'lucide-react';
import DonationModal from './DonationModal';

const DonationSection = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <section className="bg-cinema-900 py-20 overflow-hidden">
      <div className="max-w-screen-xl mx-auto px-6 md:px-12">
        <div className="flex flex-col md:flex-row items-center gap-16">
          <motion.div 
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="flex-1"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-red-500/10 text-red-400 rounded-full text-xs font-bold uppercase tracking-widest mb-6">
              <Heart className="w-3 h-3" />
              Support Cinema
            </div>
            <h2 className="text-4xl font-display font-bold text-cinema-text mb-6">
              Keep the indie spirit alive.
            </h2>
            <p className="text-cinema-muted text-lg leading-relaxed mb-8">
              CineIndie is a non-profit initiative dedicated to preserving the voice of independent creators. Your contributions directly fund bandwidth, curation, and grants for first-time filmmakers.
            </p>
            
            <div className="grid grid-cols-2 gap-8 mb-10">
              <div>
                <Globe className="w-8 h-8 text-cinema-accent mb-4" />
                <h4 className="font-bold text-cinema-text mb-2">Global Impact</h4>
                <p className="text-cinema-muted text-sm">Supporting creators from 40+ countries.</p>
              </div>
              <div>
                <Coffee className="w-8 h-8 text-cinema-accent mb-4" />
                <h4 className="font-bold text-cinema-text mb-2">Sustain Curation</h4>
                <p className="text-cinema-muted text-sm">Help us keep the platform ad-free.</p>
              </div>
            </div>
            
            <button 
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="bg-red-500 text-white px-10 py-4 font-bold uppercase tracking-widest text-sm hover:bg-red-600 transition-colors shadow-lg shadow-red-500/20 relative z-20"
            >
              Donate Now
            </button>
          </motion.div>
          
          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="flex-1 relative"
          >
            <div className="relative z-10 aspect-square max-w-sm mx-auto">
              <img 
                src="https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&q=80" 
                alt="Cinema community" 
                className="w-full h-full object-cover rounded-2xl grayscale hover:grayscale-0 transition-all duration-700 shadow-2xl"
               referrerPolicy="no-referrer" />
            </div>
            
            {/* Decorative blobs */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-cinema-accent/10 blur-[100px] rounded-full -z-10" />
            <div className="absolute -top-10 -left-10 w-32 h-32 bg-red-500/10 blur-[60px] rounded-full -z-10" />
          </motion.div>
        </div>
      </div>
      
      {isModalOpen && (
        <DonationModal onClose={() => setIsModalOpen(false)} />
      )}
    </section>
  );
};

export default DonationSection;
