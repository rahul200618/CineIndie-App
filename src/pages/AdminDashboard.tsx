import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { cineApi } from '../services/api';
import { IFilm, FilmStatus, IScreening } from '../types';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Film, Users, Plus, Trash2, Check, X, Clock, Database, Heart, Star } from 'lucide-react';
import { useToast } from '../App';
import ConfirmModal from '../components/ConfirmModal';
import UploadFilmModal from '../components/UploadFilmModal';
import { seedDatabase } from '../services/seeder';

const AdminDashboard: React.FC = () => {
  const [films, setFilms] = useState<IFilm[]>([]);
  const [directors, setDirectors] = useState<any[]>([]);
  const [partners, setPartners] = useState<any[]>([]);
  const [donations, setDonations] = useState<any[]>([]);
  const [screenings, setScreenings] = useState<IScreening[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'films' | 'directors' | 'screenings' | 'stats' | 'partners' | 'donations' | 'access' | 'tickets'>('tickets');
  const [admins, setAdmins] = useState<any[]>([]);
  const [newAdminUid, setNewAdminUid] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [loading, setLoading] = useState(true);
  const [isSeeding, setIsSeeding] = useState(false);
  const [filmPage, setFilmPage] = useState(1);
  const filmsPerPage = 10;

  // Modal States
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [confirmModalState, setConfirmModalState] = useState<{
    isOpen: boolean;
    type: 'films' | 'directors' | 'screenings' | 'admins' | null;
    id: string | null;
  }>({ isOpen: false, type: null, id: null });

  const { showToast } = useToast();

  const fetchData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'films' || activeTab === 'stats') {
        const filmData = await cineApi.films.getAll();
        setFilms(filmData || []);
      }
      if (activeTab === 'directors' || activeTab === 'stats') {
        const directorData = await cineApi.directors.getAll();
        setDirectors(directorData || []);
      }
      if (activeTab === 'partners' || activeTab === 'stats') {
        const partnerData = await cineApi.partners.getAll();
        setPartners(partnerData || []);
      }
      if (activeTab === 'donations' || activeTab === 'stats') {
        const donationData = await cineApi.donations.getAll();
        setDonations(donationData || []);
      }
      if (activeTab === 'screenings') {
        const screeningData = await cineApi.screenings.getAll();
        setScreenings(screeningData || []);
      }
      if (activeTab === 'access') {
        const adminData = await cineApi.admins.getAll();
        setAdmins(adminData || []);
      }
      if (activeTab === 'tickets' || activeTab === 'stats') {
        const bookingsData = await cineApi.bookings.getAll();
        setBookings(bookingsData || []);
      }
    } catch (err) {
      console.error("Error fetching data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();

    let unsubscribeBookings: (() => void) | undefined;

    if (activeTab === 'tickets' || activeTab === 'stats') {
      const setupRealtime = async () => {
        try {
          const { collection, onSnapshot } = await import('firebase/firestore');
          const { db } = await import('../services/firebase');
          unsubscribeBookings = onSnapshot(collection(db, 'bookings'), (snapshot) => {
             const rtBookings = snapshot.docs.map(doc => ({ _id: doc.id, ...doc.data() }));
             setBookings(rtBookings);
          });
        } catch (err) {
          console.error("Realtime bookings error:", err);
        }
      };
      setupRealtime();
    }

    return () => {
      if (unsubscribeBookings) {
        unsubscribeBookings();
      }
    };
  }, [activeTab]);

  const handleSeed = async () => {
    if (isSeeding) return;
    setIsSeeding(true);
    showToast('Initializing cinematic repository...', 'info');
    try {
      await seedDatabase();
      await fetchData();
      showToast('Database successfully initialized with curated content.', 'success');
    } catch (err: any) {
      console.error('Seed error:', err);
      showToast(`Seeding failed. Please check permissions.`, 'error');
    } finally {
      setIsSeeding(false);
    }
  };

  const handleDeleteRequest = (type: 'films' | 'directors' | 'screenings' | 'admins', id: string) => {
    setConfirmModalState({ isOpen: true, type, id });
  };

  const handleConfirmDelete = async () => {
    const { type, id } = confirmModalState;
    if (!type || !id) return;
    
    try {
      if (type === 'films') await cineApi.films.delete(id);
      if (type === 'directors') await cineApi.directors.delete(id);
      if (type === 'screenings') await cineApi.screenings.delete(id);
      if (type === 'admins') await cineApi.admins.remove(id);
      
      showToast(`${type.charAt(0).toUpperCase() + type.slice(1, -1)} deleted successfully.`, 'success');
      setConfirmModalState({ isOpen: false, type: null, id: null });
      fetchData();
    } catch (err) {
      console.error(err);
      showToast(`Failed to delete ${type.slice(0, -1)}.`, 'error');
    }
  };

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdminUid || !newAdminEmail) return;
    try {
      await cineApi.admins.add(newAdminUid, newAdminEmail);
      showToast('New administrator registered.', 'success');
      setNewAdminUid('');
      setNewAdminEmail('');
      fetchData();
    } catch (err) {
      console.error(err);
      showToast('Failed to add admin.', 'error');
    }
  };

  const handleSetFeaturedFilm = async (id: string, currentStatus: boolean) => {
    try {
      if (!currentStatus) {
        // Find existing featured film and turn it off (optional depending on if there can be multiple, but we'll do an API-level toggle if only one is allowed. Since it's a field on the document, we'll just toggle it)
        const oldFeatured = films.find(f => f.featured);
        if (oldFeatured && oldFeatured._id) {
            await cineApi.films.update(oldFeatured._id, { featured: false });
        }
      }
      await cineApi.films.update(id, { featured: !currentStatus });
      showToast(currentStatus ? 'Film removed from featured' : 'Film featured successfully.', 'success');
      fetchData();
    } catch (err) {
      console.error(err);
      showToast(`Failed to feature film.`, 'error');
    }
  };

  const handleStatusUpdate = async (type: 'films' | 'screenings', id: string, status: FilmStatus) => {
    try {
      if (type === 'films') {
        await cineApi.films.update(id, { status });
      } else {
        await cineApi.screenings.update(id, { status });
      }
      showToast(`${type.charAt(0).toUpperCase() + type.slice(1, -1)} ${status} successfully.`, 'success');
      fetchData();
    } catch (err) {
      console.error(err);
      showToast(`Failed to update status.`, 'error');
    }
  };

  const renderContent = () => {
    if (loading) {
      return (
        <div className="py-20 text-center text-cinema-muted tracking-[0.3em] uppercase animate-pulse">
          Loading Repository...
        </div>
      );
    }

    switch (activeTab) {
      case 'films':
        return (
          <div className="space-y-12">
            <div className="space-y-4">
              <div className="flex justify-between items-end mb-4">
                <h2 className="text-sm text-cinema-muted uppercase tracking-widest">Film Repository ({films.length})</h2>
                <div className="flex gap-4">
                  <button 
                    onClick={handleSeed}
                    disabled={isSeeding}
                    className="flex items-center gap-2 border border-cinema-800 text-cinema-muted px-4 py-2 text-[10px] font-bold uppercase tracking-widest hover:text-white hover:border-white transition-all disabled:opacity-50"
                  >
                    <Database size={14} /> {isSeeding ? 'Seeding...' : 'Seed Data'}
                  </button>
                  <button 
                    onClick={() => setIsUploadModalOpen(true)}
                    className="flex items-center gap-2 bg-white text-black px-4 py-2 text-[10px] font-bold uppercase tracking-widest hover:bg-zinc-200 transition-all"
                  >
                    <Plus size={14} /> Upload Film
                  </button>
                </div>
              </div>
              {films.length === 0 ? (
                <div className="p-12 bg-cinema-900/30 text-center text-cinema-muted border border-cinema-800 border-dashed">No films in repository.</div>
              ) : (
                <>
                <div className="grid grid-cols-1 gap-4">
                  {films.slice((filmPage - 1) * filmsPerPage, filmPage * filmsPerPage).map(film => (
                    <div key={film._id} className="bg-cinema-900 p-6 flex justify-between items-center border border-cinema-800 hover:border-cinema-700 transition-colors">
                      <div className="flex items-start space-x-6">
                        <div className="w-20 h-28 bg-cinema-950 flex-shrink-0 border border-cinema-800 overflow-hidden">
                          <img src={film.thumbnailUrl} alt="" className="w-full h-full object-cover opacity-80"  referrerPolicy="no-referrer" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-serif text-xl">
                              {film.title}
                            </h3>
                            <span className={`text-[9px] px-2 py-0.5 uppercase tracking-widest border ${
                              film.status === 'approved' ? 'bg-green-900/20 text-green-500 border-green-900/50' :
                              film.status === 'rejected' ? 'bg-red-900/20 text-red-500 border-red-900/50' :
                              'bg-cinema-accent/10 text-cinema-accent border-cinema-accent/20'
                            }`}>
                              {film.status || 'pending'}
                            </span>
                          </div>
                          <p className="text-sm text-cinema-accent font-medium tracking-wide">{film.director} • {film.year}</p>
                          <p className="text-xs text-cinema-600 mt-2 max-w-xl line-clamp-2">{film.synopsis}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <button 
                          onClick={() => handleSetFeaturedFilm(film._id!, !!film.featured)}
                          className={`p-2 border transition-colors ${film.featured ? 'border-yellow-500/50 text-yellow-500 bg-yellow-500/10' : 'border-cinema-800 text-cinema-600 hover:text-yellow-500 hover:border-yellow-500/50'}`}
                          title={film.featured ? "Remove from Featured" : "Set as Featured Film"}
                        >
                          <Star className={`w-4 h-4 ${film.featured ? 'fill-current' : ''}`} />
                        </button>
                        <div className="flex bg-cinema-950 border border-cinema-800 p-1 mr-4">
                          <button 
                            onClick={() => handleStatusUpdate('films', film._id!, 'approved' as any)}
                            className={`p-1.5 transition-colors ${film.status === 'approved' ? 'text-green-500' : 'text-cinema-600 hover:text-white'}`}
                            title="Approve"
                          >
                            <Check size={14} />
                          </button>
                          <button 
                            onClick={() => handleStatusUpdate('films', film._id!, 'pending' as any)}
                            className={`p-1.5 transition-colors ${film.status === 'pending' || !film.status ? 'text-cinema-accent' : 'text-cinema-600 hover:text-white'}`}
                            title="Mark Pending"
                          >
                            <Clock size={14} />
                          </button>
                          <button 
                            onClick={() => handleStatusUpdate('films', film._id!, 'rejected' as any)}
                            className={`p-1.5 transition-colors ${film.status === 'rejected' ? 'text-red-500' : 'text-cinema-600 hover:text-white'}`}
                            title="Reject"
                          >
                            <X size={14} />
                          </button>
                        </div>
                        <button onClick={() => handleDeleteRequest('films', film._id!)} className="p-2 border border-cinema-800 text-red-900 hover:text-red-500 hover:border-red-900/50 transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                {films.length > filmsPerPage && (
                  <div className="flex justify-between items-center mt-6 border-t border-cinema-800 pt-6">
                    <span className="text-sm text-cinema-muted">
                      Showing {(filmPage - 1) * filmsPerPage + 1} to {Math.min(filmPage * filmsPerPage, films.length)} of {films.length}
                    </span>
                    <div className="flex gap-2">
                       <button 
                         onClick={() => setFilmPage(p => Math.max(1, p - 1))}
                         disabled={filmPage === 1}
                         className="px-4 py-2 border border-cinema-800 text-sm disabled:opacity-50 hover:bg-cinema-800"
                       >
                         Previous
                       </button>
                       <button 
                         onClick={() => setFilmPage(p => Math.min(Math.ceil(films.length / filmsPerPage), p + 1))}
                         disabled={filmPage >= Math.ceil(films.length / filmsPerPage)}
                         className="px-4 py-2 border border-cinema-800 text-sm disabled:opacity-50 hover:bg-cinema-800"
                       >
                         Next
                       </button>
                    </div>
                  </div>
                )}
                </>
              )}
            </div>
          </div>
        );
      case 'directors':
        return (
          <div className="space-y-4">
            <div className="flex justify-between items-end mb-4">
              <h2 className="text-sm text-cinema-muted uppercase tracking-widest">Director Roster ({directors.length})</h2>
            </div>
            {directors.length === 0 ? (
              <div className="p-12 bg-cinema-900/30 text-center text-cinema-muted border border-cinema-800 border-dashed">No directors registered.</div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {directors.map(dir => (
                  <div key={dir._id} className="bg-cinema-900 p-6 border border-cinema-800 hover:border-cinema-700 transition-colors">
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex items-center gap-4">
                         <div className="w-12 h-12 rounded-full bg-cinema-950 border border-cinema-800 overflow-hidden">
                            <img src={dir.photoUrl || 'https://i.pravatar.cc/150'} className="w-full h-full object-cover" alt="" referrerPolicy="no-referrer" />
                         </div>
                         <div>
                           <h3 className="font-serif text-lg">{dir.name}</h3>
                           {dir.verified && <span className="text-[10px] bg-cinema-accent/10 text-cinema-accent px-2 py-0.5 border border-cinema-accent/20">VERIFIED</span>}
                         </div>
                      </div>
                      <button onClick={() => handleDeleteRequest('directors', dir._id)} className="text-red-900 hover:text-red-500 transition-colors">
                        <Trash2 size={16}/>
                      </button>
                    </div>
                    <p className="text-xs text-cinema-muted line-clamp-3 mb-4 leading-relaxed">{dir.bio}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      case 'screenings':
        return (
          <div className="space-y-12">
            <div className="space-y-4">
               <div className="flex justify-between items-end mb-4">
                 <h2 className="text-sm text-cinema-muted uppercase tracking-widest">Active Screenings ({screenings.length})</h2>
                 <Link to="/admin/scanner" className="flex items-center gap-2 bg-cinema-text text-cinema-950 px-4 py-2 text-[10px] font-bold uppercase tracking-widest hover:bg-white transition-colors">
                   Open Ticket Scanner
                 </Link>
               </div>
               <div className="grid grid-cols-1 gap-4">
                 {screenings.map(s => (
                    <div key={s._id} className="bg-cinema-900 p-6 flex justify-between items-center border border-cinema-800">
                       <div className="space-y-1">
                         <div className="flex items-center gap-3">
                           <h3 className="font-serif text-lg">
                             {s.filmTitle}
                           </h3>
                           <span className={`text-[9px] px-2 py-0.5 uppercase tracking-widest border ${
                             s.status === 'approved' ? 'bg-green-900/20 text-green-500 border-green-900/50' :
                             s.status === 'rejected' ? 'bg-red-900/20 text-red-500 border-red-900/50' :
                             'bg-cinema-accent/10 text-cinema-accent border-cinema-accent/20'
                           }`}>
                             {s.status || 'pending'}
                           </span>
                         </div>
                         <p className="text-xs text-cinema-muted">{s.venue}, {s.city} • {new Date(s.date).toLocaleDateString()}</p>
                         <p className="text-[10px] text-cinema-accent uppercase tracking-widest">{s.bookedSeats}/{s.totalSeats} Tickets Sold</p>
                       </div>
                       <div className="flex items-center space-x-3">
                         <div className="flex bg-cinema-950 border border-cinema-800 p-1 mr-4">
                            <button 
                              onClick={() => handleStatusUpdate('screenings', s._id!, 'approved' as any)}
                              className={`p-1.5 transition-colors ${s.status === 'approved' ? 'text-green-500' : 'text-cinema-600 hover:text-white'}`}
                              title="Approve"
                            >
                              <Check size={14} />
                            </button>
                            <button 
                              onClick={() => handleStatusUpdate('screenings', s._id!, 'pending' as any)}
                              className={`p-1.5 transition-colors ${s.status === 'pending' || !s.status ? 'text-cinema-accent' : 'text-cinema-600 hover:text-white'}`}
                              title="Mark Pending"
                            >
                              <Clock size={14} />
                            </button>
                            <button 
                              onClick={() => handleStatusUpdate('screenings', s._id!, 'rejected' as any)}
                              className={`p-1.5 transition-colors ${s.status === 'rejected' ? 'text-red-500' : 'text-cinema-600 hover:text-white'}`}
                              title="Reject"
                            >
                              <X size={14} />
                            </button>
                          </div>
                          <button onClick={() => handleDeleteRequest('screenings', s._id!)} className="text-red-900 hover:text-red-500 transition-colors">
                            <Trash2 size={16}/>
                          </button>
                       </div>
                    </div>
                 ))}
               </div>
            </div>
          </div>
        );
      case 'partners':
        return (
          <div className="space-y-4">
             <h2 className="text-sm text-cinema-muted uppercase tracking-widest mb-4">Partnership Requests ({partners.length})</h2>
             {partners.length === 0 ? (
               <div className="p-12 bg-cinema-900/30 text-center text-cinema-muted border border-cinema-800 border-dashed">No requests found.</div>
             ) : (
               <div className="grid grid-cols-1 gap-4">
                 {partners.map(p => (
                   <div key={p._id || Math.random()} className="bg-cinema-900 p-6 border border-cinema-800 hover:border-cinema-700 transition-colors">
                     <div className="flex justify-between items-start mb-2">
                       <div>
                         <h3 className="text-lg font-serif">{p.name}</h3>
                         <span className="text-xs text-cinema-accent font-mono">{p.email}</span>
                       </div>
                       <span className="text-[10px] text-cinema-muted uppercase tracking-widest">
                         {p.createdAt ? (typeof p.createdAt === 'string' ? new Date(p.createdAt).toLocaleDateString() : (p.createdAt.seconds ? new Date(p.createdAt.seconds * 1000).toLocaleDateString() : 'Recent')) : 'Recent'}
                       </span>
                     </div>
                     <p className="text-sm text-cinema-muted mt-4 bg-cinema-950 p-4 border border-cinema-800 italic">
                       &quot;{p.message}&quot;
                     </p>
                   </div>
                 ))}
               </div>
             )}
          </div>
        );
      case 'donations':
        return (
          <div className="space-y-4">
             <div className="flex justify-between items-end mb-6">
                <h2 className="text-sm text-cinema-muted uppercase tracking-widest">Global Contributions ({donations.length})</h2>
                <div className="text-right">
                   <p className="text-[10px] text-cinema-muted uppercase tracking-widest mb-1">Total Revenue</p>
                   <p className="text-2xl font-serif text-cinema-accent">₹{donations.reduce((acc, curr) => acc + (curr.amount || 0), 0)}</p>
                </div>
             </div>
             
             {donations.length === 0 ? (
               <div className="p-12 bg-cinema-900/30 text-center text-cinema-muted border border-cinema-800 border-dashed">No donations recorded yet.</div>
             ) : (
               <div className="overflow-x-auto border border-cinema-800">
                  <table className="w-full text-left text-sm">
                     <thead className="bg-cinema-950 border-b border-cinema-800 text-[10px] uppercase tracking-widest text-cinema-muted">
                        <tr>
                           <th className="p-4">Date</th>
                           <th className="p-4">Film / Cause</th>
                           <th className="p-4">Amount</th>
                           <th className="p-4">User Info</th>
                           <th className="p-4">Message</th>
                        </tr>
                     </thead>
                     <tbody className="divide-y divide-cinema-800 bg-cinema-900/50">
                        {donations.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0)).map(d => (
                           <tr key={d._id} className="hover:bg-cinema-900 transition-colors">
                              <td className="p-4 whitespace-nowrap font-mono text-xs">
                                 {d.createdAt ? (typeof d.createdAt === 'string' ? new Date(d.createdAt).toLocaleDateString() : (d.createdAt.seconds ? new Date(d.createdAt.seconds * 1000).toLocaleDateString() : 'Recent')) : 'Recent'}
                              </td>
                              <td className="p-4 font-serif text-white">{d.filmId}</td>
                              <td className="p-4 text-cinema-accent font-bold">₹{d.amount}</td>
                              <td className="p-4">
                                 <div className="text-xs text-cinema-muted">ID: {d.userId?.substring(0, 8)}...</div>
                              </td>
                              <td className="p-4 max-w-xs overflow-hidden text-ellipsis whitespace-nowrap italic text-cinema-muted">
                                 {d.message || '-'}
                              </td>
                           </tr>
                        ))}
                     </tbody>
                  </table>
               </div>
             )}
          </div>
        );
      case 'tickets':
        const totalSeatsAcrossPlatform = screenings.reduce((acc, screening) => acc + (screening.totalSeats || 100), 0);
        const totalPurchasedSeats = bookings.reduce((acc, b) => acc + (Number(b.seats) || 1), 0);
        const totalScannedSeats = bookings.filter(b => b.checkedIn).reduce((acc, b) => acc + (Number(b.seats) || 1), 0);
        const totalAvailableToPurchase = Math.max(0, totalSeatsAcrossPlatform - totalPurchasedSeats);

        return (
          <div className="space-y-4">
             <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-cinema-900 border border-cinema-800 p-6">
                   <p className="text-[10px] text-cinema-muted uppercase tracking-widest mb-1">Unsold capacity</p>
                   <p className="text-3xl font-light text-cinema-muted">{totalAvailableToPurchase}</p>
                </div>
                <div className="bg-cinema-900 border border-cinema-800 p-6">
                   <p className="text-[10px] text-cinema-muted uppercase tracking-widest mb-1">Generated QRs (Sold)</p>
                   <p className="text-3xl font-light text-cinema-text">{totalPurchasedSeats}</p>
                </div>
                <div className="bg-cinema-900 border border-cinema-800 p-6">
                   <p className="text-[10px] text-cinema-muted uppercase tracking-widest mb-1">Available to Scan</p>
                   <p className="text-3xl font-light text-cinema-accent">{totalPurchasedSeats - totalScannedSeats}</p>
                </div>
                <div className="bg-cinema-900 border border-emerald-900/40 p-6 bg-gradient-to-br from-cinema-900 to-emerald-900/10">
                   <p className="text-[10px] text-emerald-400 uppercase tracking-widest mb-1">Actually Scanned</p>
                   <p className="text-3xl font-light text-emerald-400">{totalScannedSeats}</p>
                </div>
             </div>
             
             <div className="flex justify-between items-center mb-4">
               <h2 className="text-sm text-cinema-muted uppercase tracking-widest">Gate Validation Log ({bookings.length} Orders)</h2>
             </div>
             
             {bookings.length === 0 ? (
               <div className="p-12 bg-cinema-900/30 text-center text-cinema-muted border border-cinema-800 border-dashed">No tickets generated yet.</div>
             ) : (
               <div className="overflow-x-auto border border-cinema-800">
                  <table className="w-full text-left text-sm">
                     <thead className="bg-cinema-950 border-b border-cinema-800 text-[10px] uppercase tracking-widest text-cinema-muted">
                        <tr>
                           <th className="p-4">Ticket ID</th>
                           <th className="p-4">Guest Details</th>
                           <th className="p-4">Film & Venue</th>
                           <th className="p-4">Seats</th>
                           <th className="p-4">Status</th>
                           <th className="p-4 text-right">Actions</th>
                        </tr>
                     </thead>
                     <tbody className="divide-y divide-cinema-800 bg-cinema-900/50">
                        {bookings.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0)).map(b => (
                           <tr key={b._id} className="hover:bg-cinema-900 transition-colors">
                              <td className="p-4 font-mono text-xs text-cinema-muted">{b._id}</td>
                              <td className="p-4">
                                 <div className="text-sm text-white">{b.userName || 'Unknown Guest'}</div>
                                 <div className="text-[10px] text-cinema-muted">{b.userEmail}</div>
                              </td>
                              <td className="p-4">
                                 <div className="font-serif text-white">{b.filmTitle || 'Indie Screening'}</div>
                                 <div className="text-[10px] text-cinema-muted uppercase tracking-widest mt-1">
                                   {b.date ? new Date(b.date).toLocaleDateString() : 'TBD'} • {b.venue || 'TBA'} {b.city ? `(${b.city})` : ''}
                                 </div>
                              </td>
                              <td className="p-4 font-mono text-white">{b.seats || 1}</td>
                              <td className="p-4">
                                 {b.checkedIn ? (
                                     <span className="text-[9px] px-2 py-1 bg-emerald-900/20 text-emerald-500 border border-emerald-900/50 uppercase tracking-widest">Scanned</span>
                                 ) : (
                                     <span className="text-[9px] px-2 py-1 bg-yellow-900/20 text-yellow-500 border border-yellow-900/50 uppercase tracking-widest">Available</span>
                                 )}
                              </td>
                              <td className="p-4 text-right">
                                 <button
                                     onClick={() => {
                                        import('qrcode').then(QRCode => {
                                            const canvas = document.createElement('canvas');
                                            QRCode.default.toCanvas(canvas, b._id || '', { width: 200, margin: 2 }, (error: any) => {
                                                if (error) console.error(error);
                                                const cw = window.open('', '_blank');
                                                if (cw) {
                                                    const dateStr = b.date ? new Date(b.date).toLocaleDateString() : 'TBA';
                                                    const venueStr = b.venue || 'Venue TBA';
                                                    const cityStr = b.city ? `, ${b.city}` : '';
                                                    const seatsStr = b.seats ? `${b.seats} Ticket(s)` : '1 Ticket';
                                                    
                                                    cw.document.write(`
                                                        <html>
                                                        <head><title>Ticket QR</title></head>
                                                        <body style="display:flex;align-items:center;justify-content:center;height:100vh;background:#08080a;color:#fff;font-family:sans-serif;flex-direction:column;margin:0;">
                                                            <div style="background:#111115; border: 1px solid #333; padding: 40px; border-radius: 16px; text-align: center; max-width: 400px; width: 100%;">
                                                                <h2 style="margin:0 0 10px 0; font-family: serif; font-size: 24px;">${b.filmTitle || 'Indie Screening'}</h2>
                                                                <p style="margin:0 0 30px 0; font-size: 12px; color: #888; text-transform: uppercase; letter-spacing: 1px;">
                                                                    ${dateStr} • ${venueStr}${cityStr}<br/>
                                                                    ${b.userName || 'Guest'} — ${seatsStr}
                                                                </p>
                                                                <div style="background: #fff; padding: 20px; display: inline-block; border-radius: 12px; margin-bottom: 20px;">
                                                                    <img src="${canvas.toDataURL()}" style="display: block;" />
                                                                </div>
                                                                <p style="margin:0; font-family: monospace; color: #666; font-size: 12px; letter-spacing: 2px;">ID: ${b._id}</p>
                                                            </div>
                                                        </body>
                                                        </html>
                                                    `);
                                                }
                                            });
                                        });
                                     }}
                                     className="bg-cinema-text text-cinema-950 px-3 py-1 font-bold text-[10px] uppercase tracking-widest rounded hover:bg-white transition-colors"
                                 >
                                     Show QR
                                 </button>
                              </td>
                           </tr>
                        ))}
                     </tbody>
                  </table>
               </div>
             )}
          </div>
        );
      case 'access':
        return (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
             <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="md:col-span-1 bg-cinema-900 p-8 border border-cinema-800 h-fit">
                   <h3 className="text-sm text-cinema-muted uppercase tracking-widest mb-6">Register Administrator</h3>
                   <form onSubmit={handleAddAdmin} className="space-y-4">
                      <div>
                         <label className="block text-[10px] text-cinema-muted uppercase tracking-widest mb-1">User UID</label>
                         <input 
                           type="text" 
                           value={newAdminUid}
                           onChange={(e) => setNewAdminUid(e.target.value)}
                           className="w-full bg-cinema-950 border border-cinema-800 p-3 text-cinema-text text-sm focus:border-cinema-accent outline-none"
                           placeholder="Enter Firebase UID"
                           required
                         />
                      </div>
                      <div>
                         <label className="block text-[10px] text-cinema-muted uppercase tracking-widest mb-1">User Email</label>
                         <input 
                           type="email" 
                           value={newAdminEmail}
                           onChange={(e) => setNewAdminEmail(e.target.value)}
                           className="w-full bg-cinema-950 border border-cinema-800 p-3 text-cinema-text text-sm focus:border-cinema-accent outline-none"
                           placeholder="admin@example.com"
                           required
                         />
                      </div>
                      <button className="w-full bg-cinema-accent text-cinema-950 py-3 text-xs font-bold uppercase tracking-widest hover:bg-white transition-colors duration-300">
                        Grant Access
                      </button>
                   </form>
                   <div className="mt-8 pt-8 border-t border-cinema-800">
                      <p className="text-[10px] text-cinema-muted leading-loose italic">
                        Granting administrator privileges allows full read/write access to all cinematic collections, revenue streams, and user data.
                      </p>
                   </div>
                </div>
                
                <div className="md:col-span-2 space-y-4">
                   <h3 className="text-sm text-cinema-muted uppercase tracking-widest mb-4">Active Administrators ({admins.length})</h3>
                   {admins.length === 0 ? (
                     <div className="p-12 bg-cinema-900/30 text-center text-cinema-muted border border-cinema-800 border-dashed">No dynamic admins found. Hardcoded admins still have access.</div>
                   ) : (
                     <div className="grid grid-cols-1 gap-4">
                       {admins.map(admin => (
                         <div key={admin._id} className="bg-cinema-900 p-6 border border-cinema-800 flex justify-between items-center group hover:border-cinema-accent/30 transition-all">
                           <div className="flex items-center gap-4">
                             <div className="w-10 h-10 bg-cinema-950 border border-cinema-800 flex items-center justify-center">
                               <Users size={16} className="text-cinema-accent" />
                             </div>
                             <div>
                               <p className="text-sm font-serif text-white">{admin.email}</p>
                               <span className="text-[10px] text-cinema-muted font-mono">{admin._id}</span>
                             </div>
                           </div>
                           <div className="flex items-center gap-4">
                             <span className="text-[9px] px-2 py-1 bg-cinema-accent/10 text-cinema-accent border border-cinema-accent/20 uppercase tracking-widest">
                               {admin.role || 'Admin'}
                             </span>
                             <button 
                               onClick={() => handleDeleteRequest('admins', admin._id)}
                               className="p-2 text-cinema-muted hover:text-red-500 transition-colors"
                             >
                               <Trash2 size={16} />
                             </button>
                           </div>
                         </div>
                       ))}
                     </div>
                   )}
                </div>
             </div>
          </div>
        );
      case 'stats':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="bg-cinema-900 p-8 border border-cinema-800">
              <h3 className="text-lg font-serif mb-8 flex items-center tracking-tight">
                <Film className="w-5 h-5 mr-3 text-cinema-accent"/> Content Distribution
              </h3>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={
                    // Calculate genre distribution
                    Object.entries(films.reduce((acc, film) => {
                      if (film.genre && Array.isArray(film.genre)) {
                        film.genre.forEach(g => {
                           acc[g] = (acc[g] || 0) + 1;
                        });
                      } else if (film.genre && typeof film.genre === 'string') {
                         acc[film.genre as string] = (acc[film.genre as string] || 0) + 1;
                      } else {
                         acc['Other'] = (acc['Other'] || 0) + 1;
                      }
                      return acc;
                    }, {} as Record<string, number>))
                    .map(([name, value]) => ({ name: name.substring(0, 10), value }))
                    .sort((a, b) => b.value - a.value)
                    .slice(0, 6)
                  }>
                     <XAxis dataKey="name" stroke="#404040" fontSize={10} tickLine={false} />
                     <YAxis hide />
                     <Tooltip 
                       cursor={{fill: 'rgba(255,255,255,0.05)'}}
                       contentStyle={{ backgroundColor: '#0a0a0a', border: '1px solid #262626', borderRadius: '0' }}
                     />
                     <Bar dataKey="value" fill="#d4af37" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="space-y-4">
               <div className="bg-cinema-900 p-6 border border-cinema-800 flex justify-between items-center">
                  <div>
                    <p className="text-xs text-cinema-muted uppercase tracking-[0.2em]">Total Film Library</p>
                    <p className="text-4xl font-light mt-2">{films.length}</p>
                  </div>
                  <div className="p-4 bg-cinema-950 border border-cinema-800">
                     <Film className="w-6 h-6 text-cinema-accent" />
                  </div>
               </div>
               <div className="bg-cinema-900 p-6 border border-cinema-800 flex justify-between items-center">
                  <div>
                    <p className="text-xs text-cinema-muted uppercase tracking-[0.2em]">Total Revenue</p>
                    <p className="text-4xl font-light mt-2 text-cinema-accent">₹{donations.reduce((acc, curr) => acc + (curr.amount || 0), 0)}</p>
                  </div>
                  <div className="p-4 bg-cinema-950 border border-cinema-800">
                     <Heart className="w-6 h-6 text-cinema-accent" />
                  </div>
               </div>
               <div className="grid grid-cols-2 gap-4">
                  <div className="bg-cinema-900 p-6 border border-cinema-800">
                     <p className="text-[10px] text-cinema-muted uppercase tracking-widest">Directors</p>
                     <p className="text-2xl font-light mt-1">{directors.length}</p>
                  </div>
                  <div className="bg-cinema-900 p-6 border border-cinema-800">
                     <p className="text-[10px] text-cinema-muted uppercase tracking-widest">Requests</p>
                     <p className="text-2xl font-light mt-1">{partners.length}</p>
                  </div>
               </div>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-12">
      <div className="flex justify-between items-center mb-12">
        <div>
          <h1 className="text-3xl font-display text-cinema-text">Studio Control</h1>
          <p className="text-cinema-muted mt-1 uppercase tracking-widest text-[10px]">Management Dashboard</p>
        </div>
        <div className="flex items-center space-x-4">
          <Link to="/admin/scanner" className="bg-cinema-text text-cinema-950 px-4 py-2 text-xs font-bold uppercase tracking-widest hover:bg-white transition-colors border border-cinema-text flex items-center justify-center">
            Ticket Scanner
          </Link>
          <div className="flex space-x-2 bg-cinema-900 p-1 rounded border border-cinema-800 overflow-x-auto scroolbar-hide">
            {(['tickets', 'films', 'screenings', 'directors', 'donations', 'partners', 'stats', 'access'] as const).map(tab => (
              <button 
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-1.5 text-[11px] font-bold uppercase tracking-wider rounded transition-colors whitespace-nowrap ${activeTab === tab ? 'bg-cinema-accent text-cinema-950' : 'text-cinema-muted hover:text-white'}`}
              >
                {tab === 'donations' ? 'Revenue' : tab === 'access' ? 'Access' : tab === 'tickets' ? 'Gate Tickets & QRs' : tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {renderContent()}

      <UploadFilmModal 
        isOpen={isUploadModalOpen} 
        onClose={() => setIsUploadModalOpen(false)} 
        onSuccess={fetchData} 
        showToast={showToast} 
      />

      <ConfirmModal 
        isOpen={confirmModalState.isOpen}
        onClose={() => setConfirmModalState({ isOpen: false, type: null, id: null })}
        onConfirm={handleConfirmDelete}
        title="Confirm Deletion"
        message={`Are you sure you want to permanently delete this ${confirmModalState.type?.slice(0, -1)}? This action cannot be undone.`}
      />
    </div>
  );
};

export default AdminDashboard;
