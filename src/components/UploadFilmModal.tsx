import React, { useState } from 'react';
import { X } from 'lucide-react';
import { cineApi } from '../services/api';
import { FilmStatus } from '../types';

interface UploadFilmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  showToast: (msg: string, type: 'success' | 'error' | 'info') => void;
}

const UploadFilmModal: React.FC<UploadFilmModalProps> = ({ isOpen, onClose, onSuccess, showToast }) => {
  const [formData, setFormData] = useState({
    title: '',
    director: '',
    year: new Date().getFullYear(),
    synopsis: '',
    thumbnailUrl: '',
    status: FilmStatus.APPROVED,
    type: 'indie',
    genre: [],
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await cineApi.films.create({ ...formData, year: parseInt(formData.year as any) });
      showToast('Film successfully uploaded.', 'success');
      onSuccess();
      onClose();
    } catch (err) {
      console.error(err);
      showToast('Failed to upload film', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-cinema-900 border border-cinema-800 w-full max-w-xl p-8 relative max-h-[90vh] overflow-y-auto">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-cinema-muted hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
        
        <h2 className="text-2xl font-serif text-white mb-6">Upload New Film</h2>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs uppercase tracking-widest text-cinema-muted mb-2">Title</label>
            <input 
              type="text" 
              required
              className="w-full bg-cinema-950 border border-cinema-800 p-3 text-white focus:border-cinema-500 outline-none"
              value={formData.title}
              onChange={e => setFormData({...formData, title: e.target.value})}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs uppercase tracking-widest text-cinema-muted mb-2">Director Name</label>
              <input 
                type="text" 
                className="w-full bg-cinema-950 border border-cinema-800 p-3 text-white focus:border-cinema-500 outline-none"
                value={formData.director}
                onChange={e => setFormData({...formData, director: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-widest text-cinema-muted mb-2">Release Year</label>
              <input 
                type="number" 
                required
                className="w-full bg-cinema-950 border border-cinema-800 p-3 text-white focus:border-cinema-500 outline-none"
                value={formData.year}
                onChange={e => setFormData({...formData, year: parseInt(e.target.value)})}
              />
            </div>
          </div>
          <div>
            <label className="block text-xs uppercase tracking-widest text-cinema-muted mb-2">Thumbnail URL</label>
            <input 
              type="url" 
              className="w-full bg-cinema-950 border border-cinema-800 p-3 text-white focus:border-cinema-500 outline-none"
              value={formData.thumbnailUrl}
              onChange={e => setFormData({...formData, thumbnailUrl: e.target.value})}
            />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-widest text-cinema-muted mb-2">Synopsis</label>
            <textarea 
              required
              rows={4}
              className="w-full bg-cinema-950 border border-cinema-800 p-3 text-white focus:border-cinema-500 outline-none resize-none"
              value={formData.synopsis}
              onChange={e => setFormData({...formData, synopsis: e.target.value})}
            />
          </div>
          <div className="pt-4 flex justify-end gap-4">
            <button 
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-6 py-3 text-xs font-bold uppercase tracking-widest text-cinema-muted hover:text-white transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button 
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-3 text-xs font-bold uppercase tracking-widest bg-white text-black hover:bg-zinc-200 transition-colors disabled:opacity-50"
            >
              {isSubmitting ? 'Uploading...' : 'Upload Film'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UploadFilmModal;
