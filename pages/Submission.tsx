import React, { useState } from 'react';
import { api } from '../services/mockDb';
import { useNavigate } from 'react-router-dom';

const Submission: React.FC = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    director: '',
    vimeoId: '',
    posterUrl: '',
    synopsis: '',
    genre: '',
    year: new Date().getFullYear(),
    duration: 0,
    country: '',
    language: '',
    crew: '',
    email: ''
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.films.submit({
      ...formData,
      genre: formData.genre.split(',').map(s => s.trim()),
      thumbnailUrl: formData.posterUrl || `https://picsum.photos/800/450?random=${Math.random()}`
    });
    alert("Film submitted for review!");
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20 pt-10">
      <div className="max-w-3xl mx-auto px-6">
        <h1 className="text-4xl font-serif text-black mb-4">Submit Your Film</h1>
        <p className="text-gray-600 mb-12 max-w-xl">
           Share your independent film with our global audience. We accept documentaries, narratives, animations, and experimental works from filmmakers worldwide.
        </p>

        <form onSubmit={handleSubmit} className="space-y-8">
           
           {/* Section 1: Film Details */}
           <div className="bg-white p-8 border border-gray-200 rounded-sm">
              <h2 className="text-xl font-serif text-black mb-6">Film Details</h2>
              
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Film Title *</label>
                  <input name="title" value={formData.title} onChange={handleChange} placeholder="Enter film title" className="w-full bg-gray-50 border border-gray-200 p-3 rounded-sm focus:outline-none focus:ring-2 focus:ring-cinema-accent" required />
                </div>
                
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Year</label>
                    <input type="number" name="year" value={formData.year} onChange={handleChange} className="w-full bg-gray-50 border border-gray-200 p-3 rounded-sm focus:outline-none focus:ring-2 focus:ring-cinema-accent" required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Duration (minutes)</label>
                    <input type="number" name="duration" value={formData.duration} onChange={handleChange} className="w-full bg-gray-50 border border-gray-200 p-3 rounded-sm focus:outline-none focus:ring-2 focus:ring-cinema-accent" required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Country</label>
                    <input name="country" value={formData.country} onChange={handleChange} placeholder="e.g., India" className="w-full bg-gray-50 border border-gray-200 p-3 rounded-sm focus:outline-none focus:ring-2 focus:ring-cinema-accent" />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Language</label>
                  <input name="language" value={formData.language} onChange={handleChange} placeholder="e.g., Hindi, English, Tamil" className="w-full bg-gray-50 border border-gray-200 p-3 rounded-sm focus:outline-none focus:ring-2 focus:ring-cinema-accent" />
                </div>

                <div>
                   <label className="block text-sm font-medium text-gray-700 mb-2">Genres *</label>
                   <div className="flex flex-wrap gap-2 mb-2">
                      {['Documentary', 'Narrative', 'Animation', 'Experimental'].map(g => (
                        <button type="button" key={g} onClick={() => setFormData({...formData, genre: g})} className={`px-4 py-2 border text-sm ${formData.genre.includes(g) ? 'bg-cinema-accent text-white border-cinema-accent' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
                          {g}
                        </button>
                      ))}
                   </div>
                   <input name="genre" value={formData.genre} onChange={handleChange} placeholder="Or type manually..." className="w-full bg-gray-50 border border-gray-200 p-3 rounded-sm focus:outline-none focus:ring-2 focus:ring-cinema-accent" required />
                </div>
                
                <div>
                   <label className="block text-sm font-medium text-gray-700 mb-2">Full Description</label>
                   <textarea name="synopsis" value={formData.synopsis} onChange={handleChange} rows={5} placeholder="Extended description of your film..." className="w-full bg-gray-50 border border-gray-200 p-3 rounded-sm focus:outline-none focus:ring-2 focus:ring-cinema-accent" required />
                </div>
              </div>
           </div>

           {/* Section 2: Media */}
           <div className="bg-white p-8 border border-gray-200 rounded-sm">
              <h2 className="text-xl font-serif text-black mb-6">Media</h2>
              <div className="space-y-6">
                 <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Vimeo URL *</label>
                    <input name="vimeoId" value={formData.vimeoId} onChange={handleChange} placeholder="https://vimeo.com/..." className="w-full bg-gray-50 border border-gray-200 p-3 rounded-sm focus:outline-none focus:ring-2 focus:ring-cinema-accent" required />
                    <p className="text-xs text-gray-500 mt-1">Upload your film to Vimeo and share the link</p>
                 </div>
                 <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Poster Image URL</label>
                    <input name="posterUrl" value={formData.posterUrl} onChange={handleChange} placeholder="https://..." className="w-full bg-gray-50 border border-gray-200 p-3 rounded-sm focus:outline-none focus:ring-2 focus:ring-cinema-accent" />
                 </div>
              </div>
           </div>

           {/* Section 3: Director Info */}
           <div className="bg-white p-8 border border-gray-200 rounded-sm">
              <h2 className="text-xl font-serif text-black mb-6">Director Information</h2>
              <div className="space-y-6">
                 <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Your Name *</label>
                    <input name="director" value={formData.director} onChange={handleChange} placeholder="John Doe" className="w-full bg-gray-50 border border-gray-200 p-3 rounded-sm focus:outline-none focus:ring-2 focus:ring-cinema-accent" required />
                 </div>
                 <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Email *</label>
                    <input name="email" value={formData.email} onChange={handleChange} placeholder="you@example.com" type="email" className="w-full bg-gray-50 border border-gray-200 p-3 rounded-sm focus:outline-none focus:ring-2 focus:ring-cinema-accent" required />
                 </div>
                 <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Crew Information (optional)</label>
                    <input name="crew" value={formData.crew} onChange={handleChange} placeholder="Cinematographer, Producer, etc." className="w-full bg-gray-50 border border-gray-200 p-3 rounded-sm focus:outline-none focus:ring-2 focus:ring-cinema-accent" />
                 </div>
              </div>
           </div>

           <div className="flex justify-end gap-4">
              <button type="button" onClick={() => navigate('/')} className="px-8 py-3 border border-gray-300 text-gray-700 font-medium rounded-sm hover:bg-gray-50">Cancel</button>
              <button type="submit" className="px-8 py-3 bg-cinema-accent text-white font-bold rounded-sm hover:bg-cinema-700">Submit Film</button>
           </div>
           
           <p className="text-center text-xs text-gray-400">By submitting, you agree to our submission guidelines and terms</p>

        </form>
      </div>
    </div>
  );
};

export default Submission;