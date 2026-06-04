import React from 'react';
import { GraduationCap, Users, Video, Mail } from 'lucide-react';

const University: React.FC = () => {
  return (
    <div className="min-h-screen bg-cinema-950 pb-20">
      <div className="pt-32 pb-16 px-6 max-w-4xl mx-auto text-center">
         <span className="inline-block px-3 py-1 bg-cinema-900 border border-cinema-800 text-cinema-accent rounded-full text-xs uppercase tracking-widest mb-6">FTIE Student Portal</span>
         <h1 className="text-5xl md:text-6xl font-display text-cinema-text mb-8">Cinema for the Next Generation</h1>
         <p className="text-xl text-cinema-muted leading-relaxed max-w-2xl mx-auto">
           Bridging the gap between academic theory and the independent film industry. We partner with universities to bring curated cinema to campuses.
         </p>
      </div>

      <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-8 mb-20">
        <div className="bg-cinema-900 p-8 border border-cinema-800 rounded-sm">
            <GraduationCap className="w-10 h-10 text-cinema-accent mb-6" />
            <h3 className="text-xl font-serif text-white mb-3">Campus Screenings</h3>
            <p className="text-cinema-muted text-sm leading-relaxed">
              Host official CineIndie screenings at your university. We provide the film catalogue, marketing materials, and discussion guides for film clubs.
            </p>
        </div>
        <div className="bg-cinema-900 p-8 border border-cinema-800 rounded-sm">
            <Users className="w-10 h-10 text-cinema-accent mb-6" />
            <h3 className="text-xl font-serif text-white mb-3">Student Ambassador</h3>
            <p className="text-cinema-muted text-sm leading-relaxed">
              Become a CineIndie representative on your campus. Gain experience in film curation, event management, and community building.
            </p>
        </div>
        <div className="bg-cinema-900 p-8 border border-cinema-800 rounded-sm">
            <Video className="w-10 h-10 text-cinema-accent mb-6" />
            <h3 className="text-xl font-serif text-white mb-3">FTIE Submissions</h3>
            <p className="text-cinema-muted text-sm leading-relaxed">
              Exclusive submission windows for Film Technology and Innovation Education students. Get your work seen by industry professionals.
            </p>
        </div>
      </div>

      <div className="bg-white py-20 px-6">
        <div className="max-w-4xl mx-auto text-center">
           <h2 className="text-3xl font-serif text-black mb-8">Partner with Us</h2>
           <form className="max-w-lg mx-auto space-y-4 text-left">
              <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">University / Organization Name</label>
                  <input className="w-full bg-gray-50 border border-gray-200 p-3 rounded-sm focus:border-cinema-accent outline-none" placeholder="e.g. National Film Institute" />
              </div>
              <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Contact Email</label>
                  <input className="w-full bg-gray-50 border border-gray-200 p-3 rounded-sm focus:border-cinema-accent outline-none" placeholder="contact@university.edu" />
              </div>
              <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Message</label>
                  <textarea className="w-full bg-gray-50 border border-gray-200 p-3 rounded-sm focus:border-cinema-accent outline-none h-32" placeholder="Tell us about your film club or department..." />
              </div>
              <button className="w-full bg-black text-white font-bold py-4 hover:bg-gray-800 transition-colors">
                  Submit Request
              </button>
           </form>
        </div>
      </div>
    </div>
  );
};

export default University;