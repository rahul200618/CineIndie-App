import React, { useState } from 'react';
import { cineApi } from '../services/api';
import { useNavigate } from 'react-router-dom';
import { generateSynopsis, generateMetadata } from '../services/genAiService';
import { Sparkles, Loader2 } from 'lucide-react';
import { useAuth, useToast } from '../App';

const Submission: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState<{ keywords: string[], seoTitle: string } | null>(null);

  const [formData, setFormData] = useState({
    title: '',
    director: '',
    vimeoId: '',
    posterUrl: '',
    synopsis: '',
    genre: '',
    year: new Date().getFullYear(),
    duration: 0,
    email: ''
  });

  const handleAiAssist = async () => {
    if (!formData.title) {
      showToast("Please enter a title first", "error");
      return;
    }
    setIsAiLoading(true);
    try {
      const enhanced = await generateSynopsis(formData.title, formData.synopsis || `Directed by ${formData.director}`);
      setFormData(prev => ({ ...prev, synopsis: enhanced }));
      
      const meta = await generateMetadata(formData.title, enhanced);
      setAiSuggestions(meta);
    } catch (err) {
      console.error(err);
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const value = e.target.type === 'number' ? Number(e.target.value) : e.target.value;
    setFormData({ ...formData, [e.target.name]: value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      showToast("Please sign in to submit a film.", "error");
      return;
    }
    setIsSubmitting(true);
    try {
      // 1. Find or Create Director
      let director = await cineApi.directors.findByName(formData.director);
      if (!director) {
        director = await cineApi.directors.create({
          name: formData.director,
          bio: `Independent filmmaker. Contact: ${formData.email}`,
          photoUrl: `https://i.pravatar.cc/150?u=${formData.director}`
        });
      }

      // 2. Submit Film
      await cineApi.films.create({
        ...formData,
        directorId: director._id,
        userId: user._id,
        status: 'pending',
        genre: formData.genre.split(',').map(s => s.trim()),
        thumbnailUrl: formData.posterUrl || `https://picsum.photos/800/450?random=${Math.random()}`,
        vimeoId: formData.vimeoId.split('/').pop() // Extract ID if URL is given
      });

      showToast("Film submitted! Our curators will look into it shortly.", "success");
      navigate('/');
    } catch (err) {
      console.error("Submission failed:", err);
      showToast("Something went wrong. Please check the information.", "error");
    } finally {
      setIsSubmitting(false);
    }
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
                
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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
                   <div className="flex justify-between items-center mb-2">
                     <label className="block text-sm font-medium text-gray-700">Full Description</label>
                     <button 
                       type="button" 
                       onClick={handleAiAssist}
                       disabled={isAiLoading}
                       className="flex items-center text-xs font-bold text-cinema-accent hover:text-cinema-700 transition-colors uppercase tracking-wider"
                     >
                       {isAiLoading ? <Loader2 className="w-3 h-3 mr-1 animate-spin" /> : <Sparkles className="w-3 h-3 mr-1" />}
                       Enhance with AI
                     </button>
                   </div>
                   <textarea name="synopsis" value={formData.synopsis} onChange={handleChange} rows={5} placeholder="Extended description of your film..." className="w-full bg-gray-50 border border-gray-200 p-3 rounded-sm focus:outline-none focus:ring-2 focus:ring-cinema-accent" required />
                </div>

                {aiSuggestions && (
                  <div className="bg-cinema-50 border border-cinema-200 p-4 rounded-sm animate-in fade-in slide-in-from-top-2 duration-500">
                    <h3 className="text-xs font-bold text-cinema-900 uppercase tracking-widest mb-3 flex items-center">
                      <Sparkles className="w-3 h-3 mr-1" />
                      AI Intelligence Optimization
                    </h3>
                    <div className="space-y-3">
                      <div>
                        <p className="text-[10px] text-gray-500 uppercase font-bold mb-1">Generated SEO Title</p>
                        <p className="text-sm text-cinema-900 font-serif italic">{aiSuggestions.seoTitle}</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-gray-500 uppercase font-bold mb-1">Keywords</p>
                        <div className="flex flex-wrap gap-2">
                          {aiSuggestions.keywords.map(k => (
                            <span key={k} className="px-2 py-0.5 bg-white border border-cinema-200 text-cinema-700 text-[10px] rounded-full">
                              # {k}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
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
              <button type="button" onClick={() => navigate('/')} className="px-8 py-3 border border-gray-300 text-gray-700 font-medium rounded-sm hover:bg-gray-50" disabled={isSubmitting}>Cancel</button>
              <button type="submit" disabled={isSubmitting} className="px-8 py-3 bg-cinema-accent text-white font-bold rounded-sm hover:bg-cinema-700 disabled:opacity-50">
                {isSubmitting ? 'Submitting...' : 'Submit Film'}
              </button>
           </div>
           
           <p className="text-center text-xs text-gray-400">By submitting, you agree to our submission guidelines and terms</p>

        </form>
      </div>
    </div>
  );
};

export default Submission;