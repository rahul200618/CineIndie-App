import React, { useEffect, useState } from 'react';
import { useAuth } from '../App';
import { api } from '../services/mockDb';
import { ITicket, IDonation, IFilm, IReview } from '../types';
import FilmCard from '../components/FilmCard';
import { Loader2, Ticket, Heart, Clock, LogOut, Film, MessageSquare, Star } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';

const UserDashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'watchlist' | 'tickets' | 'donations' | 'discussions'>('watchlist');
  const [data, setData] = useState<{tickets: ITicket[], donations: IDonation[], watchlist: IFilm[], reviews: IReview[]}>({ tickets: [], donations: [], watchlist: [], reviews: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (user) {
        const dashboardData = await api.users.getDashboardData(user._id);
        setData(dashboardData);
        setLoading(false);
      }
    };
    fetchData();
  }, [user]);

  if (!user) {
      navigate('/login');
      return null;
  }

  if (loading) return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin text-cinema-accent" /></div>;

  return (
    <div className="min-h-screen bg-cinema-950 pb-20">
      <div className="bg-cinema-900 border-b border-cinema-800 pt-24 pb-12">
         <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row items-center gap-8">
            <div className="w-24 h-24 bg-cinema-800 rounded-full flex items-center justify-center text-3xl font-serif text-cinema-muted">
               {user.name.charAt(0)}
            </div>
            <div className="text-center md:text-left">
               <span className="text-cinema-accent text-xs uppercase tracking-widest mb-2 block">Film Club Member</span>
               <h1 className="text-4xl font-display text-cinema-text mb-2">{user.name}</h1>
               <p className="text-cinema-muted">{user.email}</p>
            </div>
            <div className="md:ml-auto">
               <button onClick={() => { logout(); navigate('/'); }} className="flex items-center text-red-400 hover:text-red-300 transition-colors text-sm">
                  <LogOut className="w-4 h-4 mr-2" /> Sign Out
               </button>
            </div>
         </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-12">
         <div className="flex border-b border-cinema-800 mb-8 overflow-x-auto no-scrollbar">
            <button 
              onClick={() => setActiveTab('watchlist')}
              className={`pb-4 px-6 text-sm font-medium transition-colors border-b-2 whitespace-nowrap ${activeTab === 'watchlist' ? 'border-cinema-accent text-cinema-accent' : 'border-transparent text-cinema-muted hover:text-white'}`}
            >
               Saved Films
            </button>
            <button 
              onClick={() => setActiveTab('discussions')}
              className={`pb-4 px-6 text-sm font-medium transition-colors border-b-2 whitespace-nowrap ${activeTab === 'discussions' ? 'border-cinema-accent text-cinema-accent' : 'border-transparent text-cinema-muted hover:text-white'}`}
            >
               Discussions
            </button>
            <button 
              onClick={() => setActiveTab('tickets')}
              className={`pb-4 px-6 text-sm font-medium transition-colors border-b-2 whitespace-nowrap ${activeTab === 'tickets' ? 'border-cinema-accent text-cinema-accent' : 'border-transparent text-cinema-muted hover:text-white'}`}
            >
               Tickets
            </button>
            <button 
              onClick={() => setActiveTab('donations')}
              className={`pb-4 px-6 text-sm font-medium transition-colors border-b-2 whitespace-nowrap ${activeTab === 'donations' ? 'border-cinema-accent text-cinema-accent' : 'border-transparent text-cinema-muted hover:text-white'}`}
            >
               Impact
            </button>
         </div>

         {activeTab === 'watchlist' && (
            <div>
               {data.watchlist.length > 0 ? (
                 <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-8">
                    {data.watchlist.map(film => (
                       <FilmCard key={film._id} film={film} />
                    ))}
                 </div>
               ) : (
                 <div className="text-center py-20 bg-cinema-900/50 border border-cinema-800 border-dashed rounded-sm">
                    <Film className="w-12 h-12 text-cinema-800 mx-auto mb-4" />
                    <p className="text-cinema-muted mb-4">Your watchlist is empty.</p>
                    <button onClick={() => navigate('/')} className="text-cinema-accent hover:underline">Browse Films</button>
                 </div>
               )}
            </div>
         )}

         {activeTab === 'discussions' && (
            <div className="space-y-4">
                {data.reviews.length > 0 ? (
                    data.reviews.map(review => (
                        <div key={review._id} className="bg-cinema-900 border border-cinema-800 p-6 rounded-sm">
                            <div className="flex justify-between items-start mb-4">
                                <Link to={`/film/${review.filmId}`} className="text-xl font-serif text-white hover:text-cinema-accent transition-colors">
                                    {review.filmTitle}
                                </Link>
                                <span className="text-xs text-cinema-muted">{review.date}</span>
                            </div>
                            <div className="flex text-cinema-accent text-xs mb-3">
                                {[...Array(5)].map((_, i) => <Star key={i} className={`w-3 h-3 ${i < review.rating ? 'fill-current' : 'text-cinema-800'}`} />)}
                            </div>
                            <p className="text-cinema-muted text-sm leading-relaxed mb-4">"{review.content}"</p>
                            <div className="flex items-center text-xs text-cinema-600">
                                <MessageSquare className="w-3 h-3 mr-1" /> Posted in Reviews
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="text-center py-20 bg-cinema-900/50 border border-cinema-800 border-dashed rounded-sm">
                        <MessageSquare className="w-12 h-12 text-cinema-800 mx-auto mb-4" />
                        <p className="text-cinema-muted mb-4">You haven't posted any reviews yet.</p>
                        <button onClick={() => navigate('/')} className="text-cinema-accent hover:underline">Start Watching</button>
                    </div>
                )}
            </div>
         )}

         {activeTab === 'tickets' && (
            <div className="space-y-4">
               {data.tickets.length > 0 ? (
                  data.tickets.map(ticket => (
                     <div key={ticket._id} className="bg-white text-black p-6 rounded-sm flex flex-col md:flex-row justify-between items-center gap-6">
                        <div className="flex items-center gap-4">
                           <div className="w-16 h-16 bg-gray-100 flex items-center justify-center rounded-sm">
                              <Ticket className="w-8 h-8 text-gray-400" />
                           </div>
                           <div>
                              <h3 className="font-bold text-lg">{ticket.filmTitle}</h3>
                              <p className="text-sm text-gray-600">{ticket.venue}</p>
                              <div className="flex items-center text-xs text-gray-500 mt-1">
                                 <Clock className="w-3 h-3 mr-1" />
                                 {ticket.date ? new Date(ticket.date).toLocaleString() : 'Date TBD'}
                              </div>
                           </div>
                        </div>
                        <div className="text-right">
                           <span className="block text-2xl font-bold font-serif">{ticket.seats} Seat(s)</span>
                           <span className="px-3 py-1 bg-green-100 text-green-800 text-xs font-bold uppercase rounded-full">Confirmed</span>
                        </div>
                     </div>
                  ))
               ) : (
                 <div className="text-center py-20 bg-cinema-900/50 border border-cinema-800 border-dashed rounded-sm">
                    <Ticket className="w-12 h-12 text-cinema-800 mx-auto mb-4" />
                    <p className="text-cinema-muted">No upcoming screenings booked.</p>
                 </div>
               )}
            </div>
         )}

         {activeTab === 'donations' && (
            <div className="space-y-4">
               {data.donations.length > 0 ? (
                  data.donations.map(donation => (
                     <div key={donation._id} className="bg-cinema-900 border border-cinema-800 p-6 rounded-sm flex justify-between items-center">
                        <div className="flex items-center gap-4">
                           <div className="w-12 h-12 bg-cinema-800 rounded-full flex items-center justify-center">
                              <Heart className="w-6 h-6 text-cinema-accent" />
                           </div>
                           <div>
                              <h3 className="font-bold text-cinema-text">Donation to {donation.filmTitle}</h3>
                              <p className="text-xs text-cinema-muted">{new Date(donation.createdAt).toLocaleDateString()}</p>
                              {donation.message && <p className="text-sm text-cinema-muted italic mt-1">"{donation.message}"</p>}
                           </div>
                        </div>
                        <span className="text-xl font-serif text-cinema-accent">₹{donation.amount}</span>
                     </div>
                  ))
               ) : (
                 <div className="text-center py-20 bg-cinema-900/50 border border-cinema-800 border-dashed rounded-sm">
                    <Heart className="w-12 h-12 text-cinema-800 mx-auto mb-4" />
                    <p className="text-cinema-muted">You haven't made any donations yet.</p>
                 </div>
               )}
            </div>
         )}
      </div>
    </div>
  );
};

export default UserDashboard;