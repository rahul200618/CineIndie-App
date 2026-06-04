import React from 'react';

const Vision: React.FC = () => {
  return (
    <div className="min-h-screen bg-cinema-950 pb-20">
      <div className="pt-32 pb-16 px-6 max-w-4xl mx-auto text-center">
         <h1 className="text-5xl md:text-6xl font-display text-cinema-text mb-8">The Vision</h1>
         <p className="text-xl md:text-2xl font-serif italic text-cinema-muted leading-relaxed">
           "To foster film appreciation, connect with diverse audiences, and build community engagement through digital and physical touchpoints."
         </p>
      </div>

      <div className="max-w-3xl mx-auto px-6 space-y-16">
        <section>
          <h2 className="text-2xl font-display text-cinema-accent mb-6 border-b border-cinema-800 pb-2">Our Manifesto</h2>
          <div className="prose prose-invert prose-lg text-cinema-muted">
            <p className="mb-4">
              <strong className="text-white">Freedom for Filmmakers.</strong> We believe in a non-profit website model where the filmmaker profits.
              Our platform is a collective space—built by us, for all of us.
            </p>
            <p>
              We are dedicated to supporting indie filmmakers by providing a space that is simple, catchy, and free from the constraints of traditional distribution algorithms.
            </p>
          </div>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-cinema-900 p-8 border border-cinema-800">
             <h3 className="text-xl font-serif text-white mb-4">Core Values</h3>
             <ul className="space-y-3 text-cinema-muted list-disc pl-5">
               <li>Platform identity centered on cinema culture.</li>
               <li>Curated, director-first approach.</li>
               <li>Sustainable screening practices.</li>
               <li>Connecting FTIE students and Universities.</li>
             </ul>
          </div>
          <div className="bg-cinema-900 p-8 border border-cinema-800">
             <h3 className="text-xl font-serif text-white mb-4">Community</h3>
             <p className="text-cinema-muted mb-4">
               We believe in the power of shared viewing. From pop-up screenings in cafes to our digital Film Club, we are building a network of cinephiles.
             </p>
             <p className="text-xs uppercase tracking-widest text-cinema-accent">
               Join the conversation
             </p>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Vision;