import React, { useState } from 'react';
import { GraduationCap, Users, Video } from 'lucide-react';
import { cineApi } from '../services/api';
import { useToast } from '../App';

const University: React.FC = () => {
  const { showToast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await cineApi.partners.submit(formData);
      showToast("Partnership request received. We'll be in touch!", "success");
      setFormData({ name: '', email: '', message: '' });
    } catch (err) {
      console.error("Submission failed:", err);
      showToast("Something went wrong. Please try again.", "error");
    } finally {
      setIsSubmitting(false);
    }
  };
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
           <form className="max-w-lg mx-auto space-y-4 text-left" onSubmit={handleSubmit}>
              <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">University / Organization Name</label>
                  <input 
                    className="w-full bg-gray-50 border border-gray-200 p-3 rounded-sm focus:border-cinema-accent outline-none" 
                    placeholder="e.g. National Film Institute" 
                    required
                    value={formData.name}
                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                  />
              </div>
              <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Contact Email</label>
                  <input 
                    type="email"
                    className="w-full bg-gray-50 border border-gray-200 p-3 rounded-sm focus:border-cinema-accent outline-none" 
                    placeholder="contact@university.edu" 
                    required
                    value={formData.email}
                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                  />
              </div>
              <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Message</label>
                  <textarea 
                    className="w-full bg-gray-50 border border-gray-200 p-3 rounded-sm focus:border-cinema-accent outline-none h-32" 
                    placeholder="Tell us about your film club or department..." 
                    required
                    value={formData.message}
                    onChange={e => setFormData({ ...formData, message: e.target.value })}
                  />
              </div>
              <button 
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-black text-white font-bold py-4 hover:bg-gray-800 transition-colors disabled:opacity-50"
              >
                  {isSubmitting ? 'Sending...' : 'Submit Request'}
              </button>
           </form>
        </div>
      </div>
    </div>
  );
};

export default University;