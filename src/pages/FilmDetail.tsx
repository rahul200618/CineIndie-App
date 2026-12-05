import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { cineApi, isOfflineError, notifyOfflineMode, isBrowserOffline } from '../services/api';
import { IFilm } from '../types';
import { Heart, Share2, Loader2, Star, ThumbsUp, X, Languages, Image as ImageIcon, Play, PlayCircle, Coins, Download } from 'lucide-react';
import { useAuth, useToast } from '../App';
import FilmCard from '../components/FilmCard';
import TrailerModal from '../components/TrailerModal';
import DonationModal from '../components/DonationModal';
import SEO from '../components/SEO';

const FilmDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [film, setFilm] = useState<IFilm | null>(null);
  const [reviews, setReviews] = useState<any[]>([]);
  const [relatedFilms, setRelatedFilms] = useState<IFilm[]>([]);
  const [loading, setLoading] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isTrailerOpen, setIsTrailerOpen] = useState(false);
  const [isDonationOpen, setIsDonationOpen] = useState(false);
  const [isInWatchlist, setIsInWatchlist] = useState(false);
  const [isDownloaded, setIsDownloaded] = useState(false);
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
        setIsPlaying(false);
        if (isBrowserOffline()) {
          notifyOfflineMode();
        }
        try {
          const filmData = await cineApi.films.getById(id);
          const allFilmsRes = await cineApi.films.getApproved();
          const allFilms = Array.isArray(allFilmsRes) ? allFilmsRes : (allFilmsRes?.data || []);
          
          setFilm(filmData || null);
          if (filmData) {
            document.title = `${filmData.title} | CineIndie`;
            if (user) {
              const watchlist = await cineApi.users.getWatchlist(user._id);
              setIsInWatchlist(watchlist.includes(id));
            }
            if ('caches' in window) {
                const cache = await caches.open('offline-films-cache');
                const res = await cache.match(`/api/offline/${filmData._id}`);
                setIsDownloaded(!!res);
            }
            const fetchedReviews = await cineApi.reviews.getByFilmId(id);
            setReviews(fetchedReviews);
          }
          
          setRelatedFilms(allFilms.filter((f: any) => f._id !== id).slice(0, 3));
        } catch (err) {
          if (isOfflineError(err)) {
            notifyOfflineMode();
          } else {
            console.error("Error fetching film details:", err);
          }
        } finally {
          setLoading(false);
        }
      }
    };
    fetchFilmData();
  }, [id, user]);

  const toggleWatchlist = async () => {
    if (!user) {
      showToast("Please login to save films.", "info");
      return;
    }
    if (!film) return;
    if (isBrowserOffline()) {
      notifyOfflineMode();
      return;
    }
    try {
      const newList = await cineApi.users.toggleWatchlist(user._id, film._id);
      setIsInWatchlist(newList.includes(film._id));
      showToast(newList.includes(film._id) ? "Added to watchlist" : "Removed from watchlist", "success");
    } catch (err) {
      if (isOfflineError(err)) {
        notifyOfflineMode();
      } else {
        console.error(err);
      }
    }
  };

  const handleDownload = async () => {
    if (!user) {
      showToast("Please sign in to download for offline playback.", "info");
      return;
    }
    if (!film) return;
    
    // Simulate secure DRM cache
    if ('caches' in window) {
      if (isDownloaded) {
        showToast("Already downloaded. Check your dashboard.", "info");
        return;
      }
      showToast("Starting secure download...", "info");
      try {
        const cache = await caches.open('offline-films-cache');
        await cache.put(`/api/offline/${film._id}`, new Response(JSON.stringify({ 
           filmId: film._id, 
           title: film.title, 
           downloadedAt: Date.now() 
        })));
        setIsDownloaded(true);
        showToast("Film securely cached for offline playback.", "success");
      } catch (e) {
        console.error(e);
        showToast("Failed to download.", "error");
      }
    } else {
        showToast("Offline functionality not supported on this browser.", "error");
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
        showToast("Please login to write a review.", "info");
        return;
    }
    if (!film) return;
    setSubmittingReview(true);
    try {
      const reviewData = {
        filmId: film._id,
        filmTitle: film.title,
        userId: user._id,
        userName: user.name,
        rating: reviewRating,
        content: reviewContent,
      };
      const newReview = await cineApi.reviews.create(reviewData);
      if (newReview) {
        setReviews([{...newReview, likedByUserId: [], comments: []}, ...reviews]);
        setReviewContent('');
        setReviewRating(5);
        showToast("Thanks for your review!", "success");
      }
    } catch (err) {
      if (isOfflineError(err)) {
        notifyOfflineMode();
      } else {
        console.error("Error posting review:", err);
        showToast("Failed to post review", "error");
      }
    } finally {
      setSubmittingReview(false);
      setIsWritingReview(false);
    }
  };

  const handleLikeReview = async (reviewId: string) => {
    if (!user) {
       showToast("Please login to like a review.", "info");
       return;
    }
    setReviews(current => current.map(r => {
      if (r._id === reviewId) {
        const liked = r.likedByUserId?.includes(user._id);
        const newLikedBy = liked 
            ? r.likedByUserId.filter((id: string) => id !== user._id)
            : [...(r.likedByUserId || []), user._id];
        return {
          ...r, 
          likedByUserId: newLikedBy,
          helpfulCount: newLikedBy.length
        };
      }
      return r;
    }));
    try {
      await cineApi.reviews.like(reviewId, user._id);
    } catch (err) {
      if (isOfflineError(err)) {
        notifyOfflineMode();
      } else {
        console.error("Failed to like:", err);
      }
    }
  };

  const [activeReplyId, setActiveReplyId] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState('');
  
  const handleSubmitReply = async (reviewId: string) => {
    if (!user) {
       showToast("Please login to reply.", "info");
       return;
    }
    if (!replyContent.trim()) return;

    const newComment = {
      userId: user._id,
      userName: user.name,
      content: replyContent
    };

    // Optimistic update
    setReviews(current => current.map(r => {
      if (r._id === reviewId) {
        return {
          ...r,
          comments: [...(r.comments || []), { ...newComment, _id: Date.now().toString(), date: new Date().toISOString() }]
        }
      }
      return r;
    }));

    setReplyContent('');
    setActiveReplyId(null);

    try {
      await cineApi.reviews.addComment(reviewId, newComment);
    } catch (err) {
      if (isOfflineError(err)) {
        notifyOfflineMode();
      } else {
        console.error("Failed to post reply:", err);
      }
    }
  };

  if (loading) return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin text-cinema-accent" /></div>;
  if (!film) return <div className="h-screen flex items-center justify-center text-cinema-muted">Film not found.</div>;

  const averageRating = reviews.length 
    ? (reviews.reduce((acc, curr) => acc + curr.rating, 0) / reviews.length).toFixed(1)
    : 'N/A';

  return (
    <div className="min-h-screen bg-cinema-950 pb-20">
      <SEO 
        title={film.title} 
        description={film.synopsis} 
        image={film.thumbnailUrl}
      />
      {/* Back Button */}
      <div className="max-w-screen-2xl mx-auto px-6 md:px-12 py-6">
        <Link to="/" className="text-sm text-cinema-muted hover:text-white uppercase tracking-widest">← Back to Films</Link>
      </div>

      {/* Main Content */}
      <div className="max-w-screen-2xl mx-auto px-6 md:px-12 grid grid-cols-1 lg:grid-cols-3 gap-16">
        
        {/* Left: Poster */}
        <div className="hidden lg:block">
           <div className="aspect-[2/3] bg-cinema-900 overflow-hidden rounded-sm sticky top-32 shadow-2xl">
             <img src={film.thumbnailUrl} alt={film.title} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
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
             Directed by <Link to={`/director/${typeof film.directorId === 'string' ? film.directorId : (film.directorId as any)._id}`} className="text-white hover:text-cinema-accent transition-colors border-b border-cinema-800 hover:border-cinema-accent pb-0.5">
               {typeof film.directorId === 'object' ? (film.directorId as any).name : film.director}
             </Link>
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
              <button 
                onClick={toggleWatchlist}
                className={`px-8 py-3 border transition-colors flex items-center font-medium rounded-sm ${isInWatchlist ? 'bg-cinema-accent text-cinema-950 border-cinema-accent' : 'border-cinema-700 text-cinema-text hover:border-white hover:text-white'}`}
              >
                <Heart className={`w-5 h-5 mr-3 ${isInWatchlist ? 'fill-current' : ''}`} />
                {isInWatchlist ? 'Saved to Watchlist' : 'Add to Watchlist'}
              </button>
              <button 
                onClick={handleDownload}
                className={`px-8 py-3 border transition-colors flex items-center font-medium rounded-sm ${isDownloaded ? 'bg-blue-900 border-blue-800 text-blue-300' : 'bg-transparent border-cinema-700 text-cinema-text hover:border-white hover:text-white'}`}
              >
                <Download className="w-5 h-5 mr-3" />
                {isDownloaded ? 'Offline Ready' : 'Download for Offline'}
              </button>
           </div>
            
           {/* Player Section */}
           <div className="w-full aspect-video mb-12 relative group rounded-sm shadow-2xl">
              {/* Ambilight Glow Effect Behind Player */}
              <div className="absolute inset-0 z-0 opacity-70 group-hover:opacity-100 transition-opacity duration-1000">
                 <img 
                    src={film.thumbnailUrl} 
                    alt="Glow" 
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover blur-[80px] scale-[1.15]"
                 />
                 {/* Animate Ambilight gently */}
                 <div className="absolute inset-0 bg-black/20 mix-blend-overlay animate-pulse" style={{ animationDuration: '4s' }} />
              </div>
              
              <div className="w-full h-full relative z-10 bg-black overflow-hidden border border-cinema-800 rounded-sm">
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
                    className="w-full h-full relative cursor-pointer group/player"
                  >
                    <div className="absolute inset-0 flex items-center justify-center z-10 transition-transform duration-300 group-hover/player:scale-105">
                        <button className="bg-cinema-accent text-cinema-950 px-10 py-4 font-bold hover:bg-white transition-colors flex items-center gap-3 shadow-xl">
                          <Play className="w-6 h-6 fill-current" /> Watch Film
                        </button>
                    </div>
                    <div className="absolute inset-0 bg-black/40 group-hover/player:bg-black/20 transition-colors duration-500" />
                    <img src={film.thumbnailUrl} referrerPolicy="no-referrer" className="w-full h-full object-cover opacity-60 group-hover/player:opacity-80 transition-opacity duration-500 scale-100 group-hover/player:scale-105" alt="Film Thumbnail" />
                  </div>
                )}
              </div>
           </div>

           {/* Screengrabs Section */}
           {film.screengrabs && film.screengrabs.length > 0 && (
               <div className="mb-16">
                   <h3 className="text-sm uppercase tracking-widest text-cinema-muted mb-6 flex items-center font-bold"><ImageIcon className="w-4 h-4 mr-2"/> Stills</h3>
                   <div className="grid grid-cols-3 gap-6">
                       {film.screengrabs.map((src, idx) => (
                           <div key={idx} className="aspect-video bg-cinema-900 overflow-hidden rounded-sm hover:opacity-100 opacity-80 transition-opacity cursor-pointer">
                               <img src={src} alt={`Still ${idx+1}`} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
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
                  <div key={review._id} className="pb-10 border-b border-cinema-800/50 last:border-0 hover:bg-cinema-900/20 p-6 rounded-md transition-colors">
                    <div className="flex justify-between items-center mb-3">
                       <h4 className="font-bold text-lg text-cinema-text">{review.userName}</h4>
                       <span className="text-sm text-cinema-muted">
                          {(() => {
                             const d = review.date || review.createdAt;
                             if (!d) return 'Unknown Date';
                             if (typeof d === 'string') return new Date(d).toLocaleDateString();
                             if (d.seconds) return new Date(d.seconds * 1000).toLocaleDateString();
                             if (typeof d.toDate === 'function') return d.toDate().toLocaleDateString();
                             return 'Unknown Date';
                          })()}
                       </span>
                    </div>
                    <div className="flex text-cinema-accent text-xs mb-4">
                       {[...Array(5)].map((_, i) => <Star key={i} className={`w-3 h-3 ${i < review.rating ? 'fill-current' : 'text-cinema-800'}`} />)}
                    </div>
                    <p className="text-gray-300 mb-6 text-base leading-relaxed">{review.content}</p>
                    
                    <div className="flex items-center space-x-6 text-xs font-bold uppercase tracking-widest">
                      <button 
                         onClick={() => handleLikeReview(review._id)}
                         className={`flex items-center transition-colors ${review.likedByUserId?.includes(user?._id || '') ? 'text-cinema-accent' : 'text-cinema-600 hover:text-cinema-accent'}`}
                      >
                        <ThumbsUp className={`w-3 h-3 mr-2 ${review.likedByUserId?.includes(user?._id || '') ? 'fill-current' : ''}`} /> Helpful ({review.helpfulCount || 0})
                      </button>
                      <button 
                         onClick={() => setActiveReplyId(activeReplyId === review._id ? null : review._id)}
                         className="flex items-center text-cinema-600 hover:text-white transition-colors"
                      >
                        {review.comments?.length || 0} Replies
                      </button>
                    </div>

                    {/* Replies Section */}
                    {review.comments && review.comments.length > 0 && (
                      <div className="mt-6 pl-6 border-l-2 border-cinema-800 space-y-4">
                        {review.comments.map((comment: any) => (
                          <div key={comment._id} className="bg-cinema-900/30 p-4 rounded-sm">
                            <div className="flex justify-between items-center mb-2">
                              <span className="font-bold text-sm text-white/80">{comment.userName}</span>
                              <span className="text-xs text-cinema-muted">
                                {(() => {
                                   const d = comment.date || comment.createdAt;
                                   if (!d) return 'Unknown Date';
                                   if (typeof d === 'string') return new Date(d).toLocaleDateString();
                                   if (d.seconds) return new Date(d.seconds * 1000).toLocaleDateString();
                                   if (typeof d.toDate === 'function') return d.toDate().toLocaleDateString();
                                   return 'Unknown Date';
                                })()}
                              </span>
                            </div>
                            <p className="text-sm text-gray-400">{comment.content}</p>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Reply Input */}
                    {activeReplyId === review._id && (
                       <div className="mt-4 flex flex-col items-end animate-fade-in pl-6">
                         <textarea 
                           className="w-full bg-cinema-900 border border-cinema-800 rounded-sm p-3 text-sm text-white outline-none focus:border-cinema-accent min-h-[80px]"
                           placeholder="Write a reply..."
                           value={replyContent}
                           onChange={(e) => setReplyContent(e.target.value)}
                         />
                         <div className="mt-3 flex space-x-3">
                            <button onClick={() => setActiveReplyId(null)} className="text-xs text-cinema-muted hover:text-white uppercase tracking-widest px-4 py-2">Cancel</button>
                            <button onClick={() => handleSubmitReply(review._id)} className="bg-cinema-accent text-black px-6 py-2 text-xs font-bold uppercase tracking-widest hover:bg-white transition-colors">Reply</button>
                         </div>
                       </div>
                    )}
                  </div>
                ))}
              </div>
           </div>

           {/* Related Films */}
           {relatedFilms && relatedFilms.length > 0 && (
             <div className="mb-20">
               <h2 className="text-4xl font-serif text-cinema-text mb-10 border-b border-cinema-800 pb-4">Related Films</h2>
               <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                 {relatedFilms.map(rFilm => (
                   <FilmCard key={rFilm._id} film={rFilm} />
                 ))}
               </div>
             </div>
           )}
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