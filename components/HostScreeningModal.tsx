import React, { useState } from 'react';
import { X, MapPin, Building, Send } from 'lucide-react';

interface HostScreeningModalProps {
  onClose: () => void;
}

const HostScreeningModal: React.FC<HostScreeningModalProps> = ({ onClose }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    city: '',
    venueType: 'Cafe',
    details: ''
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    // In a real app, send to API
  };

  if (submitted) {
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
         <div className="bg-white text-black p-8 rounded-sm max-w-md w-full text-center">
            <div className="w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <Send className="w-6 h-6" />
            </div>
            <h3 className="text-2xl font-serif mb-2">Request Sent!</h3>
            <p className="text-gray-600 mb-6">Thank you for your interest in hosting. Our team will contact you within 48 hours to discuss logistics.</p>
            <button onClick={onClose} className="bg-black text-white px-8 py-3 w-full font-bold">Close</button>
         </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white text-black w-full max-w-lg rounded-sm overflow-hidden shadow-2xl relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-black z-10">
          <X className="w-5 h-5" />
        </button>
        
        <div className="p-8">
            <h2 className="text-3xl font-serif mb-2">Host a Screening</h2>
            <p className="text-gray-500 mb-6">Bring independent cinema to your community. Tell us about your space.</p>

            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Your Name</label>
                    <input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full border border-gray-300 p-3 rounded-sm focus:outline-none focus:border-black" placeholder="John Doe" />
                </div>
                <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Email</label>
                    <input required type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full border border-gray-300 p-3 rounded-sm focus:outline-none focus:border-black" placeholder="you@example.com" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">City</label>
                        <div className="relative">
                            <MapPin className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                            <input required value={formData.city} onChange={e => setFormData({...formData, city: e.target.value})} className="w-full border border-gray-300 p-3 pl-10 rounded-sm focus:outline-none focus:border-black" placeholder="Mumbai" />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">Venue Type</label>
                        <div className="relative">
                            <Building className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                            <select value={formData.venueType} onChange={e => setFormData({...formData, venueType: e.target.value})} className="w-full border border-gray-300 p-3 pl-10 rounded-sm focus:outline-none focus:border-black bg-white">
                                <option>Cafe</option>
                                <option>Community Hall</option>
                                <option>Rooftop</option>
                                <option>Home Theater</option>
                                <option>University Campus</option>
                                <option>Other</option>
                            </select>
                        </div>
                    </div>
                </div>
                <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Additional Details</label>
                    <textarea value={formData.details} onChange={e => setFormData({...formData, details: e.target.value})} className="w-full border border-gray-300 p-3 rounded-sm focus:outline-none focus:border-black h-24 resize-none" placeholder="Tell us about capacity, equipment, and your vision..." />
                </div>

                <button type="submit" className="w-full bg-cinema-accent text-black font-bold py-3 mt-4 hover:bg-yellow-500 transition-colors">
                    Submit Application
                </button>
            </form>
        </div>
      </div>
    </div>
  );
};

export default HostScreeningModal;