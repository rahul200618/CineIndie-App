import React, { useEffect, useState } from 'react';
import { useAuth } from '../App';
import { cineApi, isOfflineError, notifyOfflineMode, isBrowserOffline } from '../services/api';
import { ITicket, IDonation, IFilm, IReview } from '../types';
import FilmCard from '../components/FilmCard';
import { Loader2, Ticket, Heart, Clock, LogOut, Film, MessageSquare, Star, Download, MapPin, Calendar as CalendarIcon, Map as MapIcon } from 'lucide-react';
import { APIProvider, Map as GoogleMap, AdvancedMarker, Pin } from '@vis.gl/react-google-maps';
import { useNavigate, Link } from 'react-router-dom';
import { generateTicket } from '../services/ticketGenerator';
import { generateReceipt } from '../services/receiptGenerator';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

const UserDashboard: React.FC = () => {
  const { user, logout, refreshUser, accessToken, login } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'watchlist' | 'tickets' | 'donations' | 'discussions' | 'submissions' | 'analytics' | 'downloads'>('watchlist');
  const [offlineFilms, setOfflineFilms] = useState<any[]>([]);

  useEffect(() => {
     // Check offline cache
     if ('caches' in window) {
         caches.open('offline-films-cache').then(async cache => {
             const requests = await cache.keys();
             const films = [];
             for (let req of requests) {
                 if (req.url.includes('/api/offline/')) {
                     const res = await cache.match(req);
                     if (res) {
                         const data = await res.json();
                         films.push(data);
                     }
                 }
             }
             setOfflineFilms(films);
         });
     }
  }, []);

  const handleAddToCalendar = async (ticket: any) => {
    if (!accessToken) {
       alert("Please sign in or re-authenticate to add to your Google Calendar.");
       await login(true);
       return;
    }

    try {
      const startTime = new Date(ticket.date);
      const endTime = new Date(startTime.getTime() + (2 * 60 * 60 * 1000)); // Assume 2 hours duration

      const event = {
        summary: `Screening: ${ticket.filmTitle}`,
        location: `${ticket.venue} ${ticket.city ? `, ${ticket.city}` : ''}`,
        description: `Your ticket for ${ticket.filmTitle}. Seats: ${ticket.seats}`,
        start: {
          dateTime: startTime.toISOString(),
          timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        },
        end: {
          dateTime: endTime.toISOString(),
          timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        },
      };

      const res = await fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(event),
      });

      if (!res.ok) {
        throw new Error('Failed to add event to Google Calendar');
      }

      alert('Event successfully added to your Google Calendar!');
    } catch (err) {
      console.error(err);
      alert('Failed to add event. Make sure you have granted the required permissions.');
    }
  };

  const [data, setData] = useState<{tickets: ITicket[], donations: IDonation[], watchlist: IFilm[], reviews: IReview[], submissions: IFilm[]}>({ tickets: [], donations: [], watchlist: [], reviews: [], submissions: [] });
  const [editName, setEditName] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let unsubscribeTickets: (() => void) | undefined;
    
    const fetchData = async () => {
      if (!user) return;
      setLoading(true);
      if (isBrowserOffline()) {
        notifyOfflineMode();
      }
      try {
        const watchlistIds = await cineApi.users.getWatchlist(user._id);
        const allFilmsRes = await cineApi.films.getApproved();
        const allFilms = Array.isArray(allFilmsRes) ? allFilmsRes : (allFilmsRes?.data || []);
        const watchlistFilms = allFilms.filter((f: any) => watchlistIds ? watchlistIds.includes(f._id) : false);
        
        const donations = await cineApi.users.getDonations(user._id);
        const screenings = await cineApi.screenings.getApproved();
        const submissions = await cineApi.films.getByUserId(user._id);
        const userReviews = await cineApi.reviews.getByUserId(user._id);
        
        setData(prev => ({
          ...prev,
          donations: donations || [],
          watchlist: watchlistFilms as IFilm[],
          reviews: userReviews || [],
          submissions: submissions || []
        }));

        // Set up real-time listener for tickets
        const { collection, query, where, onSnapshot } = await import('firebase/firestore');
        const { db } = await import('../services/firebase');
        const q = query(collection(db, 'bookings'), where('userId', '==', user._id));
        unsubscribeTickets = onSnapshot(
          q,
          (snapshot) => {
            const rtTickets = snapshot.docs.map(doc => ({ _id: doc.id, ...doc.data() }));
            const hydratedTickets = rtTickets.map((t: any) => {
              const s = screenings?.find((sc: any) => sc._id === t.screeningId);
              return {
                ...t,
                filmTitle: s ? (s as any).filmTitle : t.filmTitle || 'Unknown Film',
                venue: s ? (s as any).venue : t.venue || 'Unknown Venue',
                date: s ? (s as any).date : t.date || undefined,
                price: s ? (s as any).price : t.totalPrice || 0,
                screeningRaw: s
              };
            });
            setData(prev => ({ ...prev, tickets: hydratedTickets as ITicket[] }));
          },
          (err) => {
            if (isOfflineError(err)) {
              notifyOfflineMode();
            } else {
              console.error("Tickets listener error:", err);
            }
          }
        );

      } catch (err) {
        if (isOfflineError(err)) {
          notifyOfflineMode();
        } else {
          console.error("Dashboard fetch failed:", err);
        }
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      setEditName(user.name);
      fetchData();
    }
    
    return () => {
      if (unsubscribeTickets) unsubscribeTickets();
    };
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
            <div className="text-center md:text-left flex-grow">
               <span className="text-cinema-accent text-xs uppercase tracking-widest mb-2 block">Film Club Member</span>
               {isEditing ? (
                 <div className="flex items-center gap-2">
                   <input 
                     value={editName} 
                     onChange={(e) => setEditName(e.target.value)}
                     className="text-2xl md:text-4xl font-display bg-cinema-800 border-b border-cinema-accent text-white outline-none px-2 py-1 w-full max-w-md"
                     autoFocus
                   />
                   <button 
                     onClick={async () => {
                       try {
                         await cineApi.users.updateProfile(user._id, { name: editName });
                         await refreshUser();
                         setIsEditing(false);
                       } catch (err) {
                         if (isOfflineError(err)) {
                           notifyOfflineMode();
                         } else {
                           console.error(err);
                         }
                       }
                     }}
                     className="bg-cinema-accent text-cinema-900 px-4 py-1 text-xs font-bold uppercase"
                   >
                     Save
                   </button>
                   <button onClick={() => setIsEditing(false)} className="text-cinema-muted text-xs uppercase">Cancel</button>
                 </div>
               ) : (
                 <div className="flex items-center gap-4">
                   <h1 className="text-4xl font-display text-cinema-text mb-2">{user.name}</h1>
                   <button onClick={() => setIsEditing(true)} className="text-[10px] uppercase tracking-widest text-cinema-accent border border-cinema-accent/30 px-2 py-1 hover:bg-cinema-accent/10">Edit Profile</button>
                 </div>
               )}
               <p className="text-cinema-muted">{user.email}</p>
            </div>
            <div className="md:ml-auto flex flex-col items-end gap-4">
               {user.role !== 'admin' && (
                 <label className="flex items-center gap-2 text-sm text-cinema-muted cursor-pointer">
                    <span className="text-[10px] uppercase tracking-widest">Public Profile</span>
                    <input 
                       type="checkbox" 
                       className="accent-cinema-accent w-4 h-4"
                       // Mock functionality for now, we'll just toggle UI state if we had a dedicated field backing it or just use an imaginary mock state. For actual app, update user doc.
                       onChange={(e) => {
                          cineApi.users.updateProfile(user._id, { isPublic: e.target.checked }).then(() => refreshUser());
                       }}
                       checked={user.isPublic || false}
                    />
                 </label>
               )}
               {user.isPublic && (
                  <Link to={`/u/${user._id}`} className="text-xs text-cinema-accent hover:underline">
                    View Public Profile &rarr;
                  </Link>
               )}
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
              onClick={() => setActiveTab('downloads')}
              className={`pb-4 px-6 text-sm font-medium transition-colors border-b-2 whitespace-nowrap ${activeTab === 'downloads' ? 'border-cinema-accent text-cinema-accent' : 'border-transparent text-cinema-muted hover:text-white'}`}
            >
               Offline Cache
            </button>
            <button 
              onClick={() => setActiveTab('donations')}
              className={`pb-4 px-6 text-sm font-medium transition-colors border-b-2 whitespace-nowrap ${activeTab === 'donations' ? 'border-cinema-accent text-cinema-accent' : 'border-transparent text-cinema-muted hover:text-white'}`}
            >
               Impact
            </button>
            <button 
              onClick={() => setActiveTab('submissions')}
              className={`pb-4 px-6 text-sm font-medium transition-colors border-b-2 whitespace-nowrap ${activeTab === 'submissions' ? 'border-cinema-accent text-cinema-accent' : 'border-transparent text-cinema-muted hover:text-white'}`}
            >
               My Submissions
            </button>
            {data.submissions.length > 0 && (
               <button 
                 onClick={() => setActiveTab('analytics')}
                 className={`pb-4 px-6 text-sm font-medium transition-colors border-b-2 whitespace-nowrap ${activeTab === 'analytics' ? 'border-cinema-accent text-cinema-accent' : 'border-transparent text-cinema-muted hover:text-white'}`}
               >
                  Creator Analytics
               </button>
            )}
         </div>

         {activeTab === 'submissions' && (
            <div className="space-y-4">
               {data.submissions.length > 0 ? (
                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                   {data.submissions.map(film => (
                     <div key={film._id} className="bg-cinema-900 border border-cinema-800 p-6 rounded-sm flex flex-col justify-between">
                        <div>
                          <div className="flex justify-between items-start mb-4">
                            <h3 className="font-serif text-xl tracking-tight pr-4">{film.title}</h3>
                            <span className={`text-[10px] px-2 py-0.5 rounded-sm uppercase tracking-widest ${film.status === 'approved' ? 'bg-green-900/40 text-green-400 border border-green-800/50' : film.status === 'rejected' ? 'bg-red-900/40 text-red-400 border border-red-800/50' : 'bg-yellow-900/40 text-yellow-400 border border-yellow-800/50'}`}>
                              {film.status || 'pending'}
                            </span>
                          </div>
                          <p className="text-sm text-cinema-muted line-clamp-3 mb-4">{film.synopsis}</p>
                        </div>
                        <div className="border-t border-cinema-800 pt-4 mt-auto">
                            <span className="text-xs text-cinema-500 uppercase tracking-widest flex items-center">
                              Submitted on {(() => {
                                 const d = film.createdAt;
                                 if (!d) return 'Recent';
                                 if (typeof d === 'string') return new Date(d).toLocaleDateString();
                                 if (d.seconds) return new Date(d.seconds * 1000).toLocaleDateString();
                                 if (typeof d.toDate === 'function') return d.toDate().toLocaleDateString();
                                 return 'Recent';
                              })()}
                            </span>
                        </div>
                     </div>
                   ))}
                 </div>
               ) : (
                 <div className="text-center py-20 bg-cinema-900/50 border border-cinema-800 border-dashed rounded-sm">
                    <Film className="w-12 h-12 text-cinema-800 mx-auto mb-4" />
                    <p className="text-cinema-muted mb-4">You haven't submitted any films yet.</p>
                    <button onClick={() => navigate('/submit')} className="text-cinema-accent hover:underline">Submit a Film</button>
                 </div>
               )}
            </div>
         )}

         {activeTab === 'watchlist' && (
            <div>
               {data.watchlist.length > 0 ? (
                 <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-8">
                    {data.watchlist.map(film => (
                       <FilmCard key={film._id} film={film} />
                    ))}
                 </div>
               ) : (
                 <div className="text-center py-24 bg-cinema-900 border border-cinema-800 rounded-sm">
                    <Film className="w-16 h-16 text-cinema-800 mx-auto mb-6" />
                    <h3 className="text-2xl font-serif text-white mb-2">Your watchlist is empty</h3>
                    <p className="text-cinema-muted mb-8 max-w-md mx-auto">Save independent films to watch later. Your curated list will appear here.</p>
                    <button 
                      onClick={() => navigate('/browse')} 
                      className="px-8 py-3 bg-cinema-accent text-cinema-950 font-bold uppercase tracking-widest text-xs hover:bg-white transition-colors"
                    >
                      Browse the Arthouse
                    </button>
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
                                <span className="text-xs text-cinema-muted">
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
                 <APIProvider apiKey={process.env.GOOGLE_MAPS_PLATFORM_KEY || ''} version="weekly">
                  {data.tickets.map((ticket: any) => {
                     const mockLocation = { lat: 19.0760, lng: 72.8777 };
                     const seatLabels: string[] = Array.isArray(ticket.seatNumbers) && ticket.seatNumbers.length > 0
                       ? ticket.seatNumbers
                       : Array.from({ length: ticket.seats || 1 }, (_, i) => `A${i + 1}`);
                     const venueQuery = `${ticket.venue || 'Indie Cinema'} ${ticket.city || ''}`.trim();

                     return (
                     <div key={ticket._id} className="bg-white text-black p-6 rounded-sm flex flex-col gap-6">
                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                           <div className="flex items-center gap-4">
                              <div className="w-16 h-16 bg-gray-100 flex items-center justify-center rounded-sm shrink-0">
                                 <Ticket className="w-8 h-8 text-gray-500" />
                              </div>
                              <div>
                                 <h3 className="font-bold text-lg">{ticket.filmTitle}</h3>
                                 <p className="text-sm text-gray-600 flex items-center"><MapPin className="w-3 h-3 mr-1" /> {ticket.venue} {ticket.city ? `(${ticket.city})` : ''}</p>
                                 <div className="flex items-center text-xs text-gray-500 mt-1">
                                    <Clock className="w-3 h-3 mr-1" />
                                    {ticket.date ? new Date(ticket.date).toLocaleString() : 'Date TBD'}
                                 </div>
                                 <div className="text-[11px] font-mono text-gray-400 mt-1">
                                   Pass ID: {ticket._id}
                                 </div>
                              </div>
                           </div>
                           <div className="flex items-center gap-4 text-right">
                              <div>
                                <span className="block text-2xl font-bold font-serif">{ticket.seats} Seat(s)</span>
                                {ticket.checkedIn ? (
                                  <span className="px-3 py-1 bg-gray-100 text-gray-500 text-[10px] font-bold uppercase rounded-full tracking-widest inline-block mt-1">Scanned / Admitted</span>
                                ) : (
                                  <span className="px-3 py-1 bg-green-100 text-green-800 text-[10px] font-bold uppercase rounded-full tracking-widest inline-block mt-1">Purchase Confirmed</span>
                                )}
                              </div>
                           </div>
                        </div>

                        {/* Enhanced Ticket Section */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-gray-100">
                           {/* Map */}
                           <div className="col-span-1 h-36 rounded bg-gray-100 overflow-hidden relative border border-gray-200">
                               {process.env.GOOGLE_MAPS_PLATFORM_KEY ? (
                                 <GoogleMap defaultCenter={mockLocation} defaultZoom={14} disableDefaultUI mapId={`map-${ticket._id}`} internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}>
                                    <AdvancedMarker position={mockLocation}>
                                      <Pin background="#000" glyphColor="#fff" borderColor="#000" />
                                    </AdvancedMarker>
                                 </GoogleMap>
                               ) : (
                                 <iframe
                                   title={`Map for ${venueQuery}`}
                                   width="100%"
                                   height="100%"
                                   frameBorder="0"
                                   style={{ border: 0 }}
                                   src={`https://maps.google.com/maps?q=${encodeURIComponent(venueQuery)}&t=&z=13&ie=UTF8&iwloc=&output=embed`}
                                 ></iframe>
                               )}
                           </div>
                           
                           {/* Seats */}
                           <div className="col-span-1 bg-gray-50 p-4 rounded flex flex-col justify-center border border-gray-100">
                              <span className="text-[10px] text-gray-400 uppercase tracking-widest mb-2 block">Reserved Auditorium Seats</span>
                              <div className="flex flex-wrap gap-2">
                                 {seatLabels.map(s => (
                                    <span key={s} className="px-3 py-1.5 bg-white border border-gray-200 text-sm font-mono font-bold rounded shadow-sm flex items-center justify-center text-gray-800">{s}</span>
                                 ))}
                              </div>
                           </div>

                           {/* Actions */}
                           <div className="col-span-1 flex flex-col gap-2 justify-center">
                              <button
                                type="button"
                                onClick={() => handleShowTicketQr(ticket)}
                                className="w-full py-2 flex items-center justify-center gap-2 bg-cinema-accent text-cinema-950 hover:bg-yellow-500 text-[11px] font-bold uppercase tracking-wider transition-colors rounded-sm"
                              >
                                <QrCode className="w-3.5 h-3.5" /> Show Gate Pass QR
                              </button>
                              <button 
                                onClick={async () => await generateTicket({
                                  transactionId: ticket._id,
                                  date: ticket.date ? new Date(ticket.date).toISOString() : new Date().toISOString(),
                                  amount: (ticket as any).price || 0,
                                  name: user.name || 'Cinema Lover',
                                  email: user.email || '',
                                  screening: (ticket as any).screeningRaw || { filmTitle: ticket.filmTitle, venue: ticket.venue, city: ticket.city || '', date: ticket.date, time: '' },
                                  seats: ticket.seats
                                })}
                                className="w-full py-2 flex items-center justify-center gap-2 bg-black hover:bg-gray-800 text-white text-[11px] font-bold uppercase tracking-wider transition-colors rounded-sm"
                              >
                                <Download className="w-3 h-3" /> Download PDF Ticket
                              </button>
                              <button 
                                onClick={() => handleAddToCalendar(ticket)}
                                className="w-full py-2 flex items-center justify-center gap-2 bg-blue-50 text-blue-600 hover:bg-blue-100 border border-blue-100 text-[11px] font-bold uppercase tracking-wider transition-colors rounded-sm"
                              >
                                <CalendarIcon className="w-3 h-3" /> Add to Calendar
                              </button>
                           </div>
                        </div>
                     </div>
                  );
                  })}
                 </APIProvider>
               ) : (
                 <div className="text-center py-24 bg-cinema-900 border border-cinema-800 rounded-sm">
                    <Ticket className="w-16 h-16 text-cinema-800 mx-auto mb-6" />
                    <h3 className="text-2xl font-serif text-white mb-2">No tickets yet</h3>
                    <p className="text-cinema-muted mb-8 max-w-md mx-auto">You haven't booked any screenings. Support independent creators by attending local showings.</p>
                    <button 
                      onClick={() => navigate('/screenings')}
                      className="bg-cinema-text text-cinema-950 px-8 py-3 text-sm font-bold uppercase tracking-widest hover:bg-white transition-colors"
                    >
                      Find Screenings
                    </button>
                 </div>
               )}
            </div>
         )}

         {activeQrTicket && (
           <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
             <div className="bg-cinema-900 border border-cinema-800 max-w-sm w-full p-8 text-center relative shadow-2xl">
               <button
                 onClick={() => setActiveQrTicket(null)}
                 className="absolute top-4 right-4 text-cinema-muted hover:text-white"
               >
                 <X className="w-5 h-5" />
               </button>
               <span className="text-[10px] font-mono uppercase tracking-widest text-cinema-accent block mb-1">Cinema Gate Pass</span>
               <h3 className="text-2xl font-serif text-white mb-1">{activeQrTicket.filmTitle}</h3>
               <p className="text-xs text-cinema-muted mb-4">
                 {activeQrTicket.venue} {activeQrTicket.city ? `(${activeQrTicket.city})` : ''}
               </p>
               <div className="bg-white p-4 rounded inline-block mb-4">
                 {qrImageSrc ? (
                   <img src={qrImageSrc} alt="Ticket QR" className="w-48 h-48 block" />
                 ) : (
                   <div className="w-48 h-48 flex items-center justify-center text-black text-xs">Loading QR...</div>
                 )}
               </div>
               <div className="text-xs text-cinema-text font-mono mb-1">
                 Seats: {Array.isArray(activeQrTicket.seatNumbers) ? activeQrTicket.seatNumbers.join(', ') : `${activeQrTicket.seats || 1} Seat(s)`}
               </div>
               <div className="text-[10px] text-cinema-muted font-mono">
                 ID: {activeQrTicket._id}
               </div>
             </div>
           </div>
         )}

         {activeTab === 'downloads' && (
            <div className="space-y-4">
               {offlineFilms.length > 0 ? (
                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                   {offlineFilms.map(film => (
                     <div key={film.filmId} className="bg-cinema-900 border border-cinema-800 p-6 rounded-sm flex flex-col">
                        <div className="flex justify-between items-start mb-4">
                          <h3 className="font-serif text-xl tracking-tight text-white pr-4">{film.title}</h3>
                          <span className="text-[10px] px-2 py-0.5 rounded-sm uppercase tracking-widest bg-blue-900/40 text-blue-400 border border-blue-800/50">Downloaded</span>
                        </div>
                        <p className="text-xs text-cinema-muted mb-6">Cached securely for offline DRM playback.</p>
                        <div className="mt-auto flex gap-3">
                           <Link to={`/film/${film.filmId}`} className="flex-1 text-center bg-cinema-800 text-white px-4 py-2 text-xs uppercase tracking-widest hover:bg-cinema-700 transition">Play Offline</Link>
                           <button onClick={async () => {
                               if ('caches' in window) {
                                   const cache = await caches.open('offline-films-cache');
                                   await cache.delete(`/api/offline/${film.filmId}`);
                                   setOfflineFilms(prev => prev.filter(f => f.filmId !== film.filmId));
                               }
                           }} className="bg-red-900/20 text-red-400 px-4 py-2 text-xs uppercase tracking-widest hover:bg-red-900/40 border border-red-900">Remove</button>
                        </div>
                     </div>
                   ))}
                 </div>
               ) : (
                 <div className="text-center py-20 bg-cinema-900/50 border border-cinema-800 border-dashed rounded-sm">
                    <Download className="w-12 h-12 text-cinema-800 mx-auto mb-4" />
                    <p className="text-cinema-muted mb-4">No films downloaded for offline viewing.</p>
                    <button onClick={() => navigate('/browse')} className="text-cinema-accent hover:underline">Browse Films to Download</button>
                 </div>
               )}
            </div>
         )}
         
         {activeTab === 'donations' && (
            <div className="space-y-6">
               <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                  <div className="bg-cinema-900 border border-cinema-800 p-6 rounded-sm">
                     <p className="text-[10px] text-cinema-muted uppercase tracking-widest mb-1">Total Contributed</p>
                     <p className="text-3xl font-serif text-cinema-accent">₹{data.donations.reduce((acc, curr) => acc + (curr.amount || 0), 0)}</p>
                  </div>
                  <div className="bg-cinema-900 border border-cinema-800 p-6 rounded-sm">
                     <p className="text-[10px] text-cinema-muted uppercase tracking-widest mb-1">Films Supported</p>
                     <p className="text-3xl font-serif text-white">{new Set(data.donations.map(d => d.filmId)).size}</p>
                  </div>
                  <div className="bg-cinema-900 border border-cinema-800 p-6 rounded-sm">
                     <p className="text-[10px] text-cinema-muted uppercase tracking-widest mb-1">Direct Impact</p>
                     <p className="text-sm text-cinema-muted mt-2">Your contributions go directly to independent creators after platform fees.</p>
                  </div>
               </div>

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
                        <div className="flex items-center gap-4">
                           <span className="text-xl font-serif text-cinema-accent">₹{donation.amount}</span>
                           <button 
                             onClick={() => generateReceipt({
                               transactionId: (donation as any).transactionId || donation._id || `txn_${Date.now()}`,
                               date: donation.createdAt,
                               amount: donation.amount,
                               currency: 'INR',
                               name: user.name || 'Anonymous Donor',
                               email: user.email || '',
                               description: `Donation to ${donation.filmTitle}`,
                               isTaxDeductible: true
                             })}
                             className="p-3 bg-cinema-800 hover:bg-cinema-700 text-white rounded-sm transition-colors tooltip-trigger"
                             title="Download Tax Receipt"
                           >
                             <Download className="w-5 h-5" />
                           </button>
                        </div>
                     </div>
                  ))
               ) : (
                 <div className="text-center py-24 bg-cinema-900 border border-cinema-800 rounded-sm">
                    <Heart className="w-16 h-16 text-cinema-800 mx-auto mb-6" />
                    <h3 className="text-2xl font-serif text-white mb-2">No donations yet</h3>
                    <p className="text-cinema-muted mb-8 max-w-md mx-auto">Support independent creators to make their next masterpiece.</p>
                    <button 
                      onClick={() => navigate('/browse')}
                      className="bg-cinema-text text-cinema-950 px-8 py-3 text-sm font-bold uppercase tracking-widest hover:bg-white transition-colors"
                    >
                      Find Films to Support
                    </button>
                 </div>
               )}
            </div>
         )}
         {activeTab === 'analytics' && (
            <div className="space-y-8 animate-in fade-in duration-500">
               <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="bg-cinema-900 border border-cinema-800 p-8">
                     <p className="text-[10px] text-cinema-muted uppercase tracking-widest mb-1">Total Submissions</p>
                     <p className="text-3xl font-serif text-white">{data.submissions.length}</p>
                  </div>
                  <div className="bg-cinema-900 border border-cinema-800 p-8">
                     <p className="text-[10px] text-cinema-muted uppercase tracking-widest mb-1">Projected Views (Demo)</p>
                     <p className="text-3xl font-serif text-cinema-accent">{(data.submissions.length * 420).toLocaleString()}</p>
                  </div>
               </div>

               <div className="bg-cinema-900 p-8 border border-cinema-800">
                  <h3 className="text-lg font-serif mb-8 flex items-center tracking-tight">
                    <Film className="w-5 h-5 mr-3 text-cinema-accent"/> Viewership Growth
                  </h3>
                  <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={data.submissions.map(f => ({ name: f.title.substring(0, 10), views: Math.floor(Math.random() * 1000) + 100 }))}>
                         <XAxis dataKey="name" stroke="#404040" fontSize={10} tickLine={false} />
                         <YAxis stroke="#404040" fontSize={10} tickLine={false} />
                         <Tooltip 
                           cursor={{fill: 'rgba(255,255,255,0.05)'}}
                           contentStyle={{ backgroundColor: '#0a0a0a', border: '1px solid #262626', borderRadius: '0' }}
                         />
                         <Bar dataKey="views" fill="#d4af37" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
               </div>
            </div>
         )}
      </div>
    </div>
  );
};

export default UserDashboard;