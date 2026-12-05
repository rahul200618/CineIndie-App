import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { cineApi, isOfflineError, notifyOfflineMode, isBrowserOffline } from '../services/api';
import { IUser, IFilm, IReview } from '../types';
import FilmCard from '../components/FilmCard';
import { Loader2, Heart, Film, MessageSquare, User, Star } from 'lucide-react';

const PublicProfile: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const [profile, setProfile] = useState<IUser | null>(null);
    const [watchlist, setWatchlist] = useState<IFilm[]>([]);
    const [reviews, setReviews] = useState<IReview[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProfile = async () => {
            if (!id) return;
            setLoading(true);
            if (isBrowserOffline()) {
                notifyOfflineMode();
            }
            try {
                const allFilmsRes = await cineApi.films.getApproved();
                const allFilms = Array.isArray(allFilmsRes) ? allFilmsRes : (allFilmsRes?.data || []);
                const fetchedWatchlistIds = await cineApi.users.getWatchlist(id);
                const userReviews = await cineApi.reviews.getByUserId(id);

                setWatchlist(allFilms.filter((f: any) => fetchedWatchlistIds?.includes(f._id)) as IFilm[]);
                setReviews(userReviews || []);

                setProfile({
                     _id: id,
                     name: 'Film Enthusiast',
                     email: '',
                     role: 'user' as any,
                     isPublic: true,
                     bio: 'Lover of indie cinema and late night screenings.'
                });
            } catch (err) {
                if (isOfflineError(err)) {
                    notifyOfflineMode();
                } else {
                    console.error(err);
                }
            } finally {
                setLoading(false);
            }
        };
        fetchProfile();
    }, [id]);

    if (loading) {
        return <div className="min-h-screen flex items-center justify-center pt-20"><Loader2 className="animate-spin text-cinema-accent w-8 h-8" /></div>;
    }

    if (!profile || !profile.isPublic) {
        return (
            <div className="min-h-screen flex items-center justify-center pt-20 text-cinema-muted text-center flex-col">
                <User className="w-16 h-16 mb-4 opacity-50" />
                <h2 className="text-2xl font-serif mb-2">Profile Not Found</h2>
                <p>This user's profile is either private or does not exist.</p>
                <Link to="/" className="mt-8 text-cinema-accent uppercase tracking-widest text-xs font-bold border border-cinema-accent px-6 py-3 hover:bg-cinema-accent hover:text-black transition">Return Home</Link>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-cinema-950 pb-20 pt-24">
            <div className="max-w-screen-xl mx-auto px-6 md:px-12">
                <div className="border-b border-cinema-800 pb-12 mb-12 flex flex-col items-center justify-center text-center">
                    <div className="w-24 h-24 bg-cinema-900 border border-cinema-800 rounded-full flex items-center justify-center mb-6 overflow-hidden">
                        {profile.avatar ? (
                            <img src={profile.avatar} alt={profile.name} className="w-full h-full object-cover" />
                        ) : (
                            <User className="w-10 h-10 text-cinema-700" />
                        )}
                    </div>
                    <h1 className="text-4xl font-display text-white mb-2 tracking-tight">{profile.name}</h1>
                    <p className="text-cinema-accent text-xs uppercase tracking-widest mb-6">Cinephile</p>
                    {profile.bio && <p className="text-cinema-muted max-w-lg text-sm italic">{profile.bio}</p>}
                </div>

                <div className="space-y-16">
                    <div>
                        <h2 className="text-2xl font-serif text-white mb-6 flex items-center border-b border-cinema-800 pb-4"><Film className="w-5 h-5 mr-3 text-cinema-accent" /> Watchlist & Favorites</h2>
                        {watchlist.length > 0 ? (
                            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                                {watchlist.map(film => (
                                    <Link to={`/film/${film._id}`} key={film._id} className="group cursor-pointer">
                                        <div className="aspect-[2/3] bg-cinema-900 overflow-hidden relative border border-cinema-800 mb-3">
                                            <img src={film.thumbnailUrl} alt={film.title} referrerPolicy="no-referrer" className="w-full h-full object-cover transition-opacity duration-300 group-hover:opacity-60" />
                                        </div>
                                        <h3 className="font-serif text-sm text-white group-hover:text-cinema-accent transition-colors line-clamp-1">{film.title}</h3>
                                        <p className="text-[10px] text-cinema-muted">{film.year}</p>
                                    </Link>
                                ))}
                            </div>
                        ) : (
                            <p className="text-cinema-muted italic text-sm">No films in watchlist.</p>
                        )}
                    </div>

                    <div>
                        <h2 className="text-2xl font-serif text-white mb-6 flex items-center border-b border-cinema-800 pb-4"><MessageSquare className="w-5 h-5 mr-3 text-cinema-accent" /> Recent Reviews</h2>
                        {reviews.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {reviews.map(review => (
                                    <div key={review._id} className="bg-cinema-900 border border-cinema-800 p-6 relative">
                                        <Link to={`/film/${review.filmId}`} className="text-lg font-serif text-white hover:text-cinema-accent block mb-2">{review.filmTitle}</Link>
                                        <div className="flex text-cinema-accent text-xs mb-4">
                                            {[...Array(5)].map((_, i) => <Star key={i} className={`w-3 h-3 ${i < review.rating ? 'fill-current' : 'text-cinema-800'}`} />)}
                                        </div>
                                        <p className="text-cinema-muted text-sm leading-relaxed">&quot;{review.content}&quot;</p>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-cinema-muted italic text-sm">No reviews yet.</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PublicProfile;
