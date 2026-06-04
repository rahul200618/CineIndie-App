import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../services/mockDb';
import { IFilm, IReview } from '../types';
import { Heart, Share2, Loader2, Star, ThumbsUp, X, Languages, Image as ImageIcon, Play, PlayCircle, Coins } from 'lucide-react';
import { useAuth, useToast } from '../App';
import FilmCard from '../components/FilmCard';
import TrailerModal from '../components/TrailerModal';
import DonationModal from '../components/DonationModal';

const FilmDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [film, setFilm] = useState<IFilm | null>(null);
  const [reviews, setReviews] = useState<IReview[]>([]);
  const [relatedFilms, setRelatedFilms] = useState<IFilm[]>([]);
  const [loading, setLoading] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isTrailerOpen, setIsTrailerOpen] = useState(false);
  const [isDonationOpen, setIsDonationOpen] = useState(false);
  const { user } = useAuth();
  const { showToast } = useToast();

  // Review Form State
  const [isWritingReview, setIsWritingReview] = useState(false);
  const [reviewContent, setReviewContent] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    const fetchFilmData = async () => {
      if (id) {
        setLoading(true);
        // Reset player state when changing films
        setIsPlaying(false);
        const [filmData, reviewData, allFilms] = await Promise.all([
          api.films.getById(id),
          api.reviews.getByFilmId(id),
          api.films.getAll()
        ]);
        setFilm(filmData || null);
        
        if (filmData) {
            document.title = `${filmData.title} | SAD Cinema`;
        }

        setReviews(reviewData);
        // Basic "Related" logic: just get other films for now
        setRelatedFilms(allFilms.filter(f => f._id !== id).slice(0, 3));
        setLoading(false);
      }
    };
    fetchFilmData();
  }, [id]);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
        showToast("Please login to write a review.", "info");
        return;
    }
    if (!id) return;

    setSubmittingReview(true);
    await api.reviews.add(id, user._id, reviewContent, reviewRating);
    
    // Refresh reviews
    const updatedReviews = await api.reviews.getByFilmId(id);
    setReviews(updatedReviews);
    setSubmittingReview(false);
    setIsWritingReview(false);
    setReviewContent('');
    setReviewRating(5);
    showToast("Review submitted successfully", "success");
  };

  if (loading) return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin text-cinema-accent" /></div>;
  if (!film) return <div className="h-screen flex items-center justify-center text-cinema-muted">Film not found.</div>;

  const averageRating = reviews.length 
    ? (reviews.reduce((acc, curr) => acc + curr.rating, 0) / reviews.length).toFixed(1)
    : 'N/A';

  return (
    <div className="min-h-screen bg-cinema-950 pb-20">
      {/* Back Button */}
      <div className="max-w-screen-2xl mx-auto px-6 md:px-12 py-6">
        <Link to="/" className="text-sm text-cinema-muted hover:text-white uppercase tracking-widest">← Back to Films</Link>
      </div>

      {/* Main Content */}
      <div className="max-w-screen-2xl mx-auto px-6 md:px-12 grid grid-cols-1 lg:grid-cols-3 gap-16">
        
        {/* Left: Poster */}
        <div className="hidden lg:block">
           <div className="aspect-[2/3] bg-cinema-900 overflow-hidden rounded-sm sticky top-32 shadow-2xl">
             <img src={film.thumbnailUrl} alt={film.title} className="w-full h-full object-cover" />
           </div>
        </div>

        {/* Right: Details */}
        <div className="col-span-2">
           <div className="flex justify-between items-start">
               <h1 className="text-6xl md:text-7xl font-serif text-cinema-text mb-2 leading-tight">{film.title}</h1>
               {film.type === 'workshop' && (
                   <span className="px-4 py-1.5 bg-cinema-accent text-cinema-950 text-xs font-bold uppercase tracking-widest rounded-sm mt-4">Workshop</span>
               )}
           </div>
           
           <p className="text-2xl text-cinema-muted mb-10 font-light font-serif italic">
             Directed by <Link to={`/director/${film.directorId}`} className="text-white hover:text-cinema-accent transition-colors border-b border-cinema-800 hover:border-cinema-accent pb-0.5">{film.director}</Link>
           </p>
           
           <p className="text-xl text-gray-300 leading-relaxed mb-8 max-w-3xl">
             {film.synopsis}
           </p>

            {/* Subtitles & Meta Info */}
           {(film.subtitles || film.language) && (
               <div className="flex items-center gap-6 mb-10 text-sm text-cinema-muted tracking-wide">
                   {film.language && <span>Audio: <span className="text-white font-medium">{film.language}</span></span>}
                   {film.subtitles && film.subtitles.length > 0 && (
                       <span className="flex items-center">
                           <Languages className="w-4 h-4 mr-2" />
                           Subtitles: <span className="text-white font-medium ml-1">{film.subtitles.join(', ')}</span>
                       </span>
                   )}
               </div>
           )}

           <div className="grid grid-cols-3 gap-8 border-t border-b border-cinema-800 py-8 mb-10">
              <div>
                <span className="block text-xs uppercase tracking-widest text-cinema-muted mb-2">Year</span>
                <span className="text-xl font-serif text-white">{film.year}</span>
              </div>
              <div>
                <span className="block text-xs uppercase tracking-widest text-cinema-muted mb-2">Duration</span>
                <span className="text-xl font-serif text-white">{film.duration} min</span>
              </div>
              <div>
                <span className="block text-xs uppercase tracking-widest text-cinema-muted mb-2">Genre</span>
                <span className="text-xl font-serif text-white">{film.genre[0]}</span>
              </div>
           </div>

           {/* Actions */}
           <div className="flex flex-wrap gap-4 mb-10">
              {film.trailerId && (
                <button 
                  onClick={() => setIsTrailerOpen(true)}
                  className="px-8 py-3 border border-cinema-700 text-cinema-text hover:border-cinema-accent hover:text-cinema-accent transition-colors flex items-center font-medium rounded-sm"
                >
                  <PlayCircle className="w-5 h-5 mr-3" />
                  Watch Trailer
                </button>
              )}
              <button 
                onClick={() => setIsDonationOpen(true)}
                className="px-8 py-3 bg-cinema-800 text-cinema-accent border border-cinema-800 hover:border-cinema-accent transition-colors flex items-center font-medium rounded-sm"
              >
                <Heart className="w-5 h-5 mr-3 fill-current" />
                Support Filmmaker
              </button>
           </div>
            
           {/* Player Section */}
           <div className="w-full bg-black aspect-video mb-12 relative group overflow-hidden rounded-sm shadow-2xl border border-cinema-800">
              {isPlaying ? (
                <iframe
                  src={`https://player.vimeo.com/video/${film.vimeoId}?autoplay=1&title=0&byline=0&portrait=0`}
                  className="w-full h-full"
                  frameBorder="0"
                  allow="autoplay; fullscreen; picture-in-picture"
                  allowFullScreen
                  title={film.title}
                ></iframe>
              ) : (
                <div 
                  onClick={() => setIsPlaying(true)}
                  className="w-full h-full relative cursor-pointer group"
                >
                  <div className="absolute inset-0 flex items-center justify-center z-10 transition-transform duration-300 group-hover:scale-105">
                      <button className="bg-cinema-accent text-cinema-950 px-10 py-4 font-bold hover:bg-white transition-colors flex items-center gap-3 shadow-xl">
                        <Play className="w-6 h-6 fill-current" /> Watch Film
                      </button>
                  </div>
                  <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors duration-500" />
                  <img src={film.thumbnailUrl} className="w-full h-full object-cover opacity-60 group-hover:opacity-80 transition-opacity duration-500 scale-100 group-hover:scale-105" />
                </div>
              )}
           </div>

           {/* Screengrabs Section */}
           {film.screengrabs && film.screengrabs.length > 0 && (
               <div className="mb-16">
                   <h3 className="text-sm uppercase tracking-widest text-cinema-muted mb-6 flex items-center font-bold"><ImageIcon className="w-4 h-4 mr-2"/> Stills</h3>
                   <div className="grid grid-cols-3 gap-6">
                       {film.screengrabs.map((src, idx) => (
                           <div key={idx} className="aspect-video bg-cinema-900 overflow-hidden rounded-sm hover:opacity-100 opacity-80 transition-opacity cursor-pointer">
                               <img src={src} alt={`Still ${idx+1}`} className="w-full h-full object-cover" />
                           </div>
                       ))}
                   </div>
               </div>
           )}

           {/* Tags */}
           <div className="flex space-x-3 mb-16">
             {film.genre.map(g => (
               <span key={g} className="px-4 py-1.5 bg-cinema-900 text-cinema-muted text-sm border border-cinema-800 hover:text-white hover:border-cinema-600 transition-colors cursor-default">{g}</span>
             ))}
           </div>
           
           {/* Reviews Section */}
           <div className="mb-20">
              <div className="flex justify-between items-end mb-8 border-b border-cinema-800 pb-6">
                <div>
                   <h2 className="text-4xl font-serif text-cinema-text">Reviews</h2>
                   <span className="text-cinema-muted text-sm mt-1 block">{reviews.length} reviews from the community</span>
                </div>
                <div className="text-right">
                   <span className="text-5xl font-serif block">{averageRating}</span>
                   <div className="flex text-cinema-accent text-sm mt-1">
                     {[...Array(5)].map((_, i) => <Star key={i} className={`w-4 h-4 ${i < Math.round(Number(averageRating)) ? 'fill-current' : 'text-cinema-800'}`} />)}
                   </div>
                </div>
              </div>

              {!isWritingReview ? (
                <button 
                  onClick={() => setIsWritingReview(true)}
                  className="w-full py-5 border border-cinema-700 text-cinema-text hover:bg-cinema-900 transition-colors mb-10 text-sm font-semibold tracking-widest uppercase"
                >
                    Write a Review
                </button>
              ) : (
                <div className="bg-cinema-900 p-8 border border-cinema-800 mb-10 rounded-sm animate-fade-in">
                    <div className="flex justify-between mb-6">
                        <h3 className="font-serif text-xl">Your Review</h3>
                        <button onClick={() => setIsWritingReview(false)}><X className="w-5 h-5 text-cinema-muted hover:text-white"/></button>
                    </div>
                    <form onSubmit={handleSubmitReview}>
                        <div className="flex items-center space-x-2 mb-6">
                            <span className="text-sm text-cinema-muted mr-2">Rating:</span>
                            {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                    key={star}
                                    type="button"
                                    onClick={() => setReviewRating(star)}
                                    className="focus:outline-none transition-transform hover:scale-110"
                                >
                                    <Star className={`w-6 h-6 ${star <= reviewRating ? 'fill-cinema-accent text-cinema-accent' : 'text-cinema-700'}`} />
                                </button>
                            ))}
                        </div>
                        <textarea
                            value={reviewContent}
                            onChange={(e) => setReviewContent(e.target.value)}
                            placeholder="Share your thoughts on the film..."
                            className="w-full bg-cinema-950 border border-cinema-800 p-4 text-cinema-text rounded-sm focus:border-cinema-accent outline-none min-h-[150px] mb-6 text-lg"
                            required
                        />
                        <div className="flex justify-end space-x-4">
                            <button 
                                type="button" 
                                onClick={() => setIsWritingReview(false)}
                                className="px-6 py-2 text-cinema-muted hover:text-white transition-colors"
                            >
                                Cancel
                            </button>
                            <button 
                                type="submit" 
                                disabled={submittingReview}
                                className="px-8 py-3 bg-cinema-accent text-cinema-950 font-bold hover:bg-white transition-colors disabled:opacity-50"
                            >
                                {submittingReview ? 'Posting...' : 'Post Review'}
                            </button>
                        </div>
                    </form>
                </div>
              )}

              <div className="space-y-10">
                {reviews.map(review => (
                  <div key={review._id} className="pb-10 border-b border-cinema-800/50 last:border-0">
                    <div className="flex justify-between items-center mb-3">
                       <h4 className="font-bold text-lg text-cinema-text">{review.userName}</h4>
                       <span className="text-sm text-cinema-muted">{review.date}</span>
                    </div>
                    <div className="flex text-cinema-accent text-xs mb-4">
                       {[...Array(5)].map((_, i) => <Star key={i} className={`w-3 h-3 ${i < review.rating ? 'fill-current' : 'text-cinema-800'}`} />)}
                    </div>
                    <p className="text-gray-300 mb-4 text-base leading-relaxed">{review.content}</p>
                    <button className="flex items-center text-xs text-cinema-600 hover:text-cinema-accent transition-colors uppercase tracking-widest font-bold">
                      <ThumbsUp className="w-3 h-3 mr-2" /> Helpful ({review.helpfulCount})
                    </button>
                  </div>
                ))}
              </div>
           </div>

           {/* Related Films */}
           <div className="mb-20">
             <h2 className="text-4xl font-serif text-cinema-text mb-10 border-b border-cinema-800 pb-4">Related Films</h2>
             <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
               {relatedFilms.map(rFilm => (
                 <FilmCard key={rFilm._id} film={rFilm} />
               ))}
             </div>
           </div>
        </div>
      </div>
      
      {isTrailerOpen && film.trailerId && (
        <TrailerModal vimeoId={film.trailerId} onClose={() => setIsTrailerOpen(false)} />
      )}

      {isDonationOpen && (
        <DonationModal 
          onClose={() => setIsDonationOpen(false)} 
          filmId={film._id} 
          filmTitle={film.title}
          directorName={film.director}
        />
      )}
    </div>
  );
};

export default FilmDetail;