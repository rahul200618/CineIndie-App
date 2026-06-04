import React, { useState } from 'react';
import DonationModal from './DonationModal';

const DonationSection: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <>
      <section className="bg-cinema-900 py-16 px-6 border-t border-cinema-800">
        <div className="max-w-7xl mx-auto">
           <h2 className="text-3xl font-serif text-cinema-text mb-4">Support Independent Cinema</h2>
           <p className="text-cinema-muted max-w-2xl text-lg mb-8 leading-relaxed">
             Indie Cinema is powered by independent filmmakers and supporters like you. Your donation helps us bring more exceptional films to audiences worldwide.
           </p>
           <button 
             onClick={() => setIsModalOpen(true)}
             className="bg-cinema-accent text-cinema-950 font-bold px-8 py-3 rounded-sm hover:bg-white transition-colors shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 duration-200"
           >
             Make a Donation
           </button>
        </div>
      </section>

      {isModalOpen && <DonationModal onClose={() => setIsModalOpen(false)} />}
    </>
  );
};

export default DonationSection;