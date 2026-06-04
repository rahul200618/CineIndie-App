import React from 'react';
import { motion } from 'motion/react';
import { Eye, Target, Users, Heart } from 'lucide-react';

const Vision = () => {
  return (
    <div className="min-h-screen bg-cinema-950 pt-20 pb-32">
      {/* Hero Section */}
      <section className="relative h-[60vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-b from-cinema-950/20 via-cinema-950/60 to-cinema-950 z-10" />
          <img 
            src="https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&q=80" 
            alt="Cinema background" 
            className="w-full h-full object-cover opacity-30"
           referrerPolicy="no-referrer" />
        </div>
        
        <div className="relative z-20 text-center max-w-4xl px-6">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-5xl md:text-7xl font-display font-bold text-cinema-text mb-6 tracking-tighter"
          >
            Our Vision
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-xl md:text-2xl text-cinema-muted font-serif italic"
          >
            "Redefining the independent cinema experience for a global audience."
          </motion.p>
        </div>
      </section>

      {/* Mission Content */}
      <section className="max-w-screen-xl mx-auto px-6 md:px-12 grid grid-cols-1 md:grid-cols-2 gap-20 items-center">
        <motion.div
           initial={{ opacity: 0, x: -30 }}
           whileInView={{ opacity: 1, x: 0 }}
           viewport={{ once: true }}
        >
          <h2 className="text-3xl font-display font-bold text-cinema-text mb-8 border-l-4 border-cinema-accent pl-6">
            Supporting Independent Creators
          </h2>
          <div className="space-y-6 text-cinema-muted leading-relaxed">
            <p>
              CineIndie was born out of a simple realization: the most powerful stories often go unheard because they don't fit the traditional blockbuster mold. We believe that cinema is an art form first, and a business second.
            </p>
            <p>
              Our ecosystem is designed to bridge the gap between talented independent filmmakers and the audiences who crave authentic, meaningful storytelling. We don't just stream films; we build communities.
            </p>
            <p>
              By providing a platform for distribution, networking, and skill-building, we empower directors to maintain their creative integrity while reaching a sustainable global audience.
            </p>
          </div>
        </motion.div>
        
        <div className="grid grid-cols-2 gap-4">
          <img src="https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&q=80" alt="Film making" className="w-full h-64 object-cover rounded-sm grayscale hover:grayscale-0 transition-all duration-700"  referrerPolicy="no-referrer" />
          <img src="https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&q=80" alt="Cinema seating" className="w-full h-64 object-cover rounded-sm mt-8 grayscale hover:grayscale-0 transition-all duration-700"  referrerPolicy="no-referrer" />
          <img src="https://images.unsplash.com/photo-1478720568477-152d9b164e26?auto=format&fit=crop&q=80" alt="Editing" className="w-full h-64 object-cover rounded-sm grayscale hover:grayscale-0 transition-all duration-700"  referrerPolicy="no-referrer" />
          <img src="https://images.unsplash.com/photo-1542204172-3c1f11c56ef4?auto=format&fit=crop&q=80" alt="Crowd" className="w-full h-64 object-cover rounded-sm mt-8 grayscale hover:grayscale-0 transition-all duration-700"  referrerPolicy="no-referrer" />
        </div>
      </section>

      {/* Core Values */}
      <section className="bg-cinema-900 mt-32 py-24">
        <div className="max-w-screen-xl mx-auto px-6 md:px-12 text-center">
          <h2 className="text-sm uppercase tracking-[0.3em] text-cinema-accent font-bold mb-16">Core Values</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
            {[
              { icon: <Eye className="w-8 h-8" />, title: "Curation", desc: "We favor quality over quantity, hand-picking every film in our library." },
              { icon: <Target className="w-8 h-8" />, title: "Independence", desc: "Protecting the singular voice of the creator against commercial pressure." },
              { icon: <Users className="w-8 h-8" />, title: "Community", desc: "Fostering dialogue between filmmakers and film lovers." },
              { icon: <Heart className="w-8 h-8" />, title: "Integrity", desc: "Transparent revenue sharing and ethical distribution practices." }
            ].map((value, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                viewport={{ once: true }}
                className="flex flex-col items-center"
              >
                <div className="bg-cinema-800 p-4 rounded-full text-cinema-text mb-6">
                  {value.icon}
                </div>
                <h3 className="text-xl font-bold text-cinema-text mb-4 uppercase tracking-widest text-xs">{value.title}</h3>
                <p className="text-cinema-muted text-sm leading-relaxed">{value.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="max-w-4xl mx-auto px-6 mt-32 text-center">
        <h2 className="text-4xl font-display text-cinema-text mb-8">Join the Movement</h2>
        <p className="text-cinema-muted mb-12 text-lg">
          Whether you're a filmmaker with a story to tell or a viewer looking for something real, there's a place for you in the CineIndie ecosystem.
        </p>
        <div className="flex flex-col sm:flex-row justify-center gap-6">
          <button className="bg-cinema-text text-cinema-950 px-8 py-4 font-bold uppercase tracking-widest text-sm hover:bg-white transition-colors">
            Our Manifesto
          </button>
          <button className="border border-cinema-700 text-cinema-text px-8 py-4 font-bold uppercase tracking-widest text-sm hover:bg-cinema-800 transition-colors">
            Contact Us
          </button>
        </div>
      </section>
    </div>
  );
};

export default Vision;
