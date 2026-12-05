import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { cineApi, isOfflineError, notifyOfflineMode, isBrowserOffline } from '../services/api';
import { IFilm, FilmStatus, IScreening } from '../types';
import {
  BarChart,
  Bar,
  AreaChart,
  Area,
  LineChart,
  Line,
  ComposedChart,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import { Film, Users, Plus, Trash2, Check, X, Clock, Database, Heart, Star, Search, QrCode, Download, RefreshCw, TrendingUp } from 'lucide-react';
import { useToast } from '../App';
import ConfirmModal from '../components/ConfirmModal';
import UploadFilmModal from '../components/UploadFilmModal';
import HostScreeningModal from '../components/HostScreeningModal';
import { seedDatabase } from '../services/seeder';

const AdminDashboard: React.FC = () => {
  const [films, setFilms] = useState<IFilm[]>([]);
  const [directors, setDirectors] = useState<any[]>([]);
  const [partners, setPartners] = useState<any[]>([]);
  const [donations, setDonations] = useState<any[]>([]);
  const [screenings, setScreenings] = useState<IScreening[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [usersList, setUsersList] = useState<any[]>([]);
  const [analyticsRange, setAnalyticsRange] = useState<'30d' | '6m' | '12m'>('6m');
  const [activeTab, setActiveTab] = useState<'films' | 'directors' | 'screenings' | 'stats' | 'partners' | 'donations' | 'access' | 'tickets'>('stats');
  const [admins, setAdmins] = useState<any[]>([]);
  const [newAdminUid, setNewAdminUid] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [loading, setLoading] = useState(true);
  const [isSeeding, setIsSeeding] = useState(false);
  const [filmPage, setFilmPage] = useState(1);
  const filmsPerPage = 10;

  // Ticket Filter & QR Modal State
  const [ticketSearch, setTicketSearch] = useState('');
  const [ticketStatusFilter, setTicketStatusFilter] = useState<'all' | 'available' | 'scanned'>('all');
  const [qrModalBooking, setQrModalBooking] = useState<any | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');

  // Modal States
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isCreateScreeningOpen, setIsCreateScreeningOpen] = useState(false);
  const [isAddDirectorOpen, setIsAddDirectorOpen] = useState(false);
  const [newDirector, setNewDirector] = useState({ name: '', bio: '', photoUrl: '', verified: true });

  const [confirmModalState, setConfirmModalState] = useState<{
    isOpen: boolean;
    type: 'films' | 'directors' | 'screenings' | 'admins' | null;
    id: string | null;
  }>({ isOpen: false, type: null, id: null });

  const { showToast } = useToast();

  const fetchData = async () => {
    setLoading(true);
    if (isBrowserOffline()) {
      notifyOfflineMode();
    }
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
      if (activeTab === 'screenings' || activeTab === 'tickets' || activeTab === 'stats') {
        const screeningData = await cineApi.screenings.getAll();
        setScreenings(screeningData || []);
      }
      if (activeTab === 'access' || activeTab === 'stats') {
        const adminData = await cineApi.admins.getAll();
        setAdmins(adminData || []);
      }
      if (activeTab === 'stats') {
        const userData = await cineApi.users.getAll();
        setUsersList(userData || []);
      }
      if (activeTab === 'tickets' || activeTab === 'donations' || activeTab === 'stats') {
        const bookingsData = await cineApi.bookings.getAll();
        setBookings(bookingsData || []);
      }
    } catch (err) {
      if (isOfflineError(err)) {
        notifyOfflineMode();
      } else {
        console.error("Error fetching data:", err);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();

    let unsubscribeBookings: (() => void) | undefined;

    if (activeTab === 'tickets' || activeTab === 'stats' || activeTab === 'donations') {
      const setupRealtime = async () => {
        try {
          const { collection, onSnapshot } = await import('firebase/firestore');
          const { db } = await import('../services/firebase');
          unsubscribeBookings = onSnapshot(
            collection(db, 'bookings'),
            (snapshot) => {
              const rtBookings = snapshot.docs.map(doc => ({ _id: doc.id, ...doc.data() }));
              setBookings(rtBookings);
            },
            (err) => {
              if (isOfflineError(err)) {
                notifyOfflineMode();
              } else {
                console.error("Realtime bookings error:", err);
              }
            }
          );
        } catch (err) {
          if (isOfflineError(err)) {
            notifyOfflineMode();
          } else {
            console.error("Realtime bookings error:", err);
          }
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

  const openQrModal = async (booking: any) => {
    setQrModalBooking(booking);
    setQrDataUrl('');
    try {
      const QRCode = await import('qrcode');
      const url = await QRCode.default.toDataURL(booking._id || '', {
        width: 240,
        margin: 2,
        color: { dark: '#000000', light: '#ffffff' }
      });
      setQrDataUrl(url);
    } catch (err) {
      console.error("QR generation error:", err);
      showToast("Failed to generate QR code preview", "error");
    }
  };

  const handleToggleTicketCheckIn = async (booking: any) => {
    try {
      const nextStatus = !booking.checkedIn;
      await cineApi.bookings.toggleCheckIn(booking._id, nextStatus);
      showToast(
        nextStatus ? `Ticket ${booking._id.substring(0, 6)}... marked as Scanned` : `Ticket ${booking._id.substring(0, 6)}... reset to Available`,
        'success'
      );
      if (qrModalBooking && qrModalBooking._id === booking._id) {
        setQrModalBooking({ ...qrModalBooking, checkedIn: nextStatus });
      }
    } catch (err) {
      console.error(err);
      showToast("Failed to update ticket status", "error");
    }
  };

  const handleExportTicketsCsv = () => {
    if (bookings.length === 0) return;
    const headers = ['Ticket ID', 'Guest Name', 'Guest Email', 'Film Title', 'Venue', 'City', 'Date', 'Seats', 'Seat Numbers', 'Total Paid (INR)', 'Status'];
    const rows = bookings.map(b => [
      b._id,
      `"${(b.userName || 'Guest').replace(/"/g, '""')}"`,
      b.userEmail || '',
      `"${(b.filmTitle || 'Indie Screening').replace(/"/g, '""')}"`,
      `"${(b.venue || '').replace(/"/g, '""')}"`,
      `"${(b.city || '').replace(/"/g, '""')}"`,
      b.date || '',
      b.seats || 1,
      `"${Array.isArray(b.seatNumbers) ? b.seatNumbers.join(' ') : ''}"`,
      b.totalPrice || 0,
      b.checkedIn ? 'SCANNED' : 'AVAILABLE'
    ]);
    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `cineindie-gate-tickets-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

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

  const handleCreateDirector = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDirector.name.trim()) return;
    try {
      await cineApi.directors.create(newDirector);
      showToast('Director added to roster.', 'success');
      setNewDirector({ name: '', bio: '', photoUrl: '', verified: true });
      setIsAddDirectorOpen(false);
      fetchData();
    } catch (err) {
      console.error(err);
      showToast('Failed to add director.', 'error');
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
                          <img src={film.thumbnailUrl} alt="" className="w-full h-full object-cover opacity-80" referrerPolicy="no-referrer" />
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
              <button
                onClick={() => setIsAddDirectorOpen(true)}
                className="flex items-center gap-2 bg-white text-black px-4 py-2 text-[10px] font-bold uppercase tracking-widest hover:bg-zinc-200 transition-all"
              >
                <Plus size={14} /> Add Director
              </button>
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
                 <div className="flex gap-3">
                   <button
                     onClick={() => setIsCreateScreeningOpen(true)}
                     className="flex items-center gap-2 bg-white text-black px-4 py-2 text-[10px] font-bold uppercase tracking-widest hover:bg-zinc-200 transition-colors"
                   >
                     <Plus size={14} /> Schedule Screening
                   </button>
                   <Link to="/admin/scanner" className="flex items-center gap-2 bg-cinema-accent text-cinema-950 px-4 py-2 text-[10px] font-bold uppercase tracking-widest hover:bg-white transition-colors">
                     Open Ticket Scanner
                   </Link>
                 </div>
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
                         <p className="text-xs text-cinema-muted">{s.venue}, {s.city} • {new Date(s.date).toLocaleDateString()} • ₹{s.price || 0}</p>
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
      case 'donations': {
        const donationRevenue = donations.reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0);
        const ticketRevenue = bookings.reduce((acc, curr) => acc + (Number(curr.totalPrice) || 0), 0);
        const combinedRevenue = donationRevenue + ticketRevenue;

        return (
          <div className="space-y-6">
             <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="bg-cinema-900 border border-cinema-800 p-6">
                   <p className="text-[10px] text-cinema-muted uppercase tracking-widest mb-1">Patronage Donations ({donations.length})</p>
                   <p className="text-3xl font-serif text-white">₹{donationRevenue}</p>
                </div>
                <div className="bg-cinema-900 border border-cinema-800 p-6">
                   <p className="text-[10px] text-cinema-muted uppercase tracking-widest mb-1">Box Office Ticket Sales ({bookings.length})</p>
                   <p className="text-3xl font-serif text-white">₹{ticketRevenue}</p>
                </div>
                <div className="bg-cinema-900 border border-cinema-accent/40 p-6">
                   <p className="text-[10px] text-cinema-accent uppercase tracking-widest mb-1">Total Platform Revenue</p>
                   <p className="text-3xl font-serif text-cinema-accent">₹{combinedRevenue}</p>
                </div>
             </div>

             <h2 className="text-sm text-cinema-muted uppercase tracking-widest mb-4">Patronage Ledger ({donations.length})</h2>
             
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
                           <th className="p-4">Transaction / User</th>
                           <th className="p-4">Message</th>
                        </tr>
                     </thead>
                     <tbody className="divide-y divide-cinema-800 bg-cinema-900/50">
                        {donations.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0)).map(d => (
                           <tr key={d._id} className="hover:bg-cinema-900 transition-colors">
                              <td className="p-4 whitespace-nowrap font-mono text-xs">
                                 {d.createdAt ? (typeof d.createdAt === 'string' ? new Date(d.createdAt).toLocaleDateString() : (d.createdAt.seconds ? new Date(d.createdAt.seconds * 1000).toLocaleDateString() : 'Recent')) : 'Recent'}
                              </td>
                              <td className="p-4 font-serif text-white">{d.filmTitle || d.filmId}</td>
                              <td className="p-4 text-cinema-accent font-bold">₹{d.amount}</td>
                              <td className="p-4">
                                 <div className="text-xs text-cinema-muted font-mono">{d.transactionId || `User: ${d.userId?.substring(0, 8)}...`}</div>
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
      }
      case 'tickets': {
        const totalSeatsAcrossPlatform = screenings.reduce((acc, screening) => acc + (screening.totalSeats || 100), 0);
        const totalPurchasedSeats = bookings.reduce((acc, b) => acc + (Number(b.seats) || 1), 0);
        const totalScannedSeats = bookings.filter(b => b.checkedIn).reduce((acc, b) => acc + (Number(b.seats) || 1), 0);
        const totalAvailableToPurchase = Math.max(0, totalSeatsAcrossPlatform - totalPurchasedSeats);

        const filteredBookings = bookings
          .filter(b => {
            if (ticketStatusFilter === 'available' && b.checkedIn) return false;
            if (ticketStatusFilter === 'scanned' && !b.checkedIn) return false;
            if (!ticketSearch.trim()) return true;
            const q = ticketSearch.toLowerCase();
            return (
              (b._id || '').toLowerCase().includes(q) ||
              (b.userName || '').toLowerCase().includes(q) ||
              (b.userEmail || '').toLowerCase().includes(q) ||
              (b.filmTitle || '').toLowerCase().includes(q) ||
              (b.venue || '').toLowerCase().includes(q) ||
              (b.city || '').toLowerCase().includes(q)
            );
          })
          .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));

        return (
          <div className="space-y-4">
             <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-cinema-900 border border-cinema-800 p-6">
                   <p className="text-[10px] text-cinema-muted uppercase tracking-widest mb-1">Unsold Capacity</p>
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
             
             <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4">
               <h2 className="text-sm text-cinema-muted uppercase tracking-widest">
                 Gate Validation Log ({filteredBookings.length} of {bookings.length} Orders)
               </h2>

               <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
                 <div className="relative flex-1 md:w-64">
                   <Search className="w-3.5 h-3.5 text-cinema-muted absolute left-3 top-1/2 -translate-y-1/2" />
                   <input
                     type="text"
                     value={ticketSearch}
                     onChange={(e) => setTicketSearch(e.target.value)}
                     placeholder="Search guest, film, city, or ID..."
                     className="w-full bg-cinema-900 border border-cinema-800 pl-9 pr-3 py-1.5 text-xs text-white outline-none focus:border-cinema-accent"
                   />
                 </div>

                 <div className="flex bg-cinema-900 border border-cinema-800 p-0.5">
                   {(['all', 'available', 'scanned'] as const).map(st => (
                     <button
                       key={st}
                       type="button"
                       onClick={() => setTicketStatusFilter(st)}
                       className={`px-3 py-1 text-[10px] uppercase tracking-widest font-bold transition-colors ${
                         ticketStatusFilter === st ? 'bg-cinema-accent text-cinema-950' : 'text-cinema-muted hover:text-white'
                       }`}
                     >
                       {st}
                     </button>
                   ))}
                 </div>

                 {bookings.length > 0 && (
                   <button
                     type="button"
                     onClick={handleExportTicketsCsv}
                     className="flex items-center gap-1.5 bg-cinema-900 border border-cinema-800 hover:border-cinema-600 text-cinema-text px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest transition-colors"
                   >
                     <Download className="w-3.5 h-3.5" /> Export CSV
                   </button>
                 )}
               </div>
             </div>
             
             {filteredBookings.length === 0 ? (
               <div className="p-12 bg-cinema-900/30 text-center text-cinema-muted border border-cinema-800 border-dashed">
                 No matching tickets found.
               </div>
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
                        {filteredBookings.map(b => (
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
                              <td className="p-4 font-mono text-white">
                                <div>{b.seats || 1} {Number(b.seats || 1) === 1 ? 'Seat' : 'Seats'}</div>
                                {Array.isArray(b.seatNumbers) && b.seatNumbers.length > 0 && (
                                  <div className="text-[10px] text-cinema-accent">{b.seatNumbers.join(', ')}</div>
                                )}
                              </td>
                              <td className="p-4">
                                 {b.checkedIn ? (
                                     <span className="text-[9px] px-2 py-1 bg-emerald-900/20 text-emerald-500 border border-emerald-900/50 uppercase tracking-widest">Scanned</span>
                                 ) : (
                                     <span className="text-[9px] px-2 py-1 bg-yellow-900/20 text-yellow-500 border border-yellow-900/50 uppercase tracking-widest">Available</span>
                                 )}
                              </td>
                              <td className="p-4 text-right">
                                 <div className="inline-flex items-center gap-2">
                                   <button
                                     type="button"
                                     onClick={() => handleToggleTicketCheckIn(b)}
                                     className="border border-cinema-700 hover:border-white text-cinema-muted hover:text-white px-2.5 py-1 font-bold text-[10px] uppercase tracking-widest rounded transition-colors"
                                     title={b.checkedIn ? "Reset ticket to Available" : "Manually mark ticket as Scanned"}
                                   >
                                     {b.checkedIn ? 'Reset' : 'Check In'}
                                   </button>
                                   <button
                                     type="button"
                                     onClick={() => openQrModal(b)}
                                     className="bg-cinema-text text-cinema-950 px-3 py-1 font-bold text-[10px] uppercase tracking-widest rounded hover:bg-white transition-colors inline-flex items-center gap-1"
                                   >
                                     <QrCode className="w-3 h-3" /> Show QR
                                   </button>
                                 </div>
                              </td>
                           </tr>
                        ))}
                     </tbody>
                  </table>
               </div>
             )}
          </div>
        );
      }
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
      case 'stats': {
        const totalDonationsAmount = donations.reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0);
        const totalTicketRevenue = bookings.reduce((acc, curr) => acc + (Number(curr.totalPrice) || 0), 0);
        const totalRevenue = totalDonationsAmount + totalTicketRevenue;

        // Parse any Firestore timestamp, ISO string, or fallback deterministically across buckets
        const extractDate = (item: any, index: number, bucketCount: number, now: Date, isDaily: boolean): Date => {
          const raw = item?.createdAt || item?.timestamp || item?.date || item?.assignedAt;
          if (raw) {
            if (typeof raw === 'string') {
              const parsed = new Date(raw);
              if (!isNaN(parsed.getTime())) return parsed;
            } else if (typeof raw.seconds === 'number') {
              return new Date(raw.seconds * 1000);
            } else if (typeof raw.toDate === 'function') {
              return raw.toDate();
            } else if (raw instanceof Date) {
              return raw;
            }
          }
          // Deterministic distribution for seeded records without explicit timestamps
          const offset = index % bucketCount;
          const d = new Date(now);
          if (isDaily) {
            d.setDate(d.getDate() - (bucketCount - 1 - offset));
          } else {
            d.setMonth(d.getMonth() - (bucketCount - 1 - offset));
          }
          return d;
        };

        const now = new Date();
        const isDaily = analyticsRange === '30d';
        const bucketCount = analyticsRange === '30d' ? 10 : analyticsRange === '6m' ? 6 : 12;

        // Build ordered time buckets
        const buckets: {
          key: string;
          label: string;
          startMs: number;
          endMs: number;
          userSignups: number;
          filmSubmissions: number;
          donationVolume: number;
          ticketVolume: number;
          cumulativeDonations: number;
        }[] = [];

        if (isDaily) {
          // 10 intervals of 3 days covering the last 30 days
          for (let i = bucketCount - 1; i >= 0; i--) {
            const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i * 3, 23, 59, 59, 999);
            const start = new Date(end.getTime() - 3 * 24 * 60 * 60 * 1000 + 1);
            const label = end.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
            buckets.push({
              key: `${start.getTime()}`,
              label,
              startMs: start.getTime(),
              endMs: end.getTime(),
              userSignups: 0,
              filmSubmissions: 0,
              donationVolume: 0,
              ticketVolume: 0,
              cumulativeDonations: 0
            });
          }
        } else {
          for (let i = bucketCount - 1; i >= 0; i--) {
            const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
            const start = new Date(d.getFullYear(), d.getMonth(), 1, 0, 0, 0, 0);
            const end = new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59, 999);
            const label = d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
            buckets.push({
              key: `${d.getFullYear()}-${d.getMonth()}`,
              label,
              startMs: start.getTime(),
              endMs: end.getTime(),
              userSignups: 0,
              filmSubmissions: 0,
              donationVolume: 0,
              ticketVolume: 0,
              cumulativeDonations: 0
            });
          }
        }

        const assignToBucket = (date: Date) => {
          const ms = date.getTime();
          for (const b of buckets) {
            if (ms >= b.startMs && ms <= b.endMs) return b;
          }
          if (buckets.length > 0) {
            if (ms < buckets[0].startMs) return buckets[0];
            return buckets[buckets.length - 1];
          }
          return null;
        };

        // Aggregate user sign-ups (combine users collection + unique booking/admin users)
        const combinedUsers = usersList.length > 0 ? usersList : admins;
        combinedUsers.forEach((u, idx) => {
          const b = assignToBucket(extractDate(u, idx, bucketCount, now, isDaily));
          if (b) b.userSignups += 1;
        });

        // Aggregate film submissions over time
        films.forEach((f, idx) => {
          const b = assignToBucket(extractDate(f, idx, bucketCount, now, isDaily));
          if (b) b.filmSubmissions += 1;
        });

        // Aggregate donation volume over time
        donations.forEach((d, idx) => {
          const b = assignToBucket(extractDate(d, idx, bucketCount, now, isDaily));
          if (b) b.donationVolume += Number(d.amount) || 0;
        });

        // Aggregate ticket volume over time
        bookings.forEach((bk, idx) => {
          const b = assignToBucket(extractDate(bk, idx, bucketCount, now, isDaily));
          if (b) b.ticketVolume += Number(bk.totalPrice) || 0;
        });

        let runningDonationTotal = 0;
        buckets.forEach(b => {
          runningDonationTotal += b.donationVolume;
          b.cumulativeDonations = runningDonationTotal;
        });

        // Film submission status breakdown for PieChart
        const statusCounts = [
          { name: 'Approved', value: films.filter(f => f.status === 'approved').length, color: '#22c55e' },
          { name: 'Pending', value: films.filter(f => !f.status || f.status === 'pending').length, color: '#d4af37' },
          { name: 'Rejected', value: films.filter(f => f.status === 'rejected').length, color: '#ef4444' }
        ].filter(s => s.value > 0);

        // Genre distribution for BarChart
        const genreData = Object.entries(
          films.reduce((acc, film) => {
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
          }, {} as Record<string, number>)
        )
          .map(([name, value]) => ({ name: name.substring(0, 12), value }))
          .sort((a, b) => b.value - a.value)
          .slice(0, 6);

        return (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Header & Time Range Controls */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-cinema-900 border border-cinema-800 p-6">
              <div>
                <h2 className="text-xl font-serif text-white flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-cinema-accent" />
                  Platform Growth & Revenue Analytics
                </h2>
                <p className="text-xs text-cinema-muted mt-1">
                  Visualizing user sign-ups, film submissions, and total patronage volume over time
                </p>
              </div>
              <div className="flex bg-cinema-950 border border-cinema-800 p-1">
                {(
                  [
                    { id: '30d', label: 'Last 30 Days' },
                    { id: '6m', label: 'Last 6 Months' },
                    { id: '12m', label: 'Last 12 Months' }
                  ] as const
                ).map(r => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setAnalyticsRange(r.id)}
                    className={`px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest transition-colors ${
                      analyticsRange === r.id ? 'bg-cinema-accent text-cinema-950' : 'text-cinema-muted hover:text-white'
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Top KPI Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-cinema-900 p-6 border border-cinema-800 flex justify-between items-center">
                <div>
                  <p className="text-[10px] text-cinema-muted uppercase tracking-widest">User Sign-Ups</p>
                  <p className="text-3xl font-light text-white mt-2">{combinedUsers.length}</p>
                  <p className="text-[10px] text-emerald-400 mt-1 uppercase tracking-wider">Active Members</p>
                </div>
                <div className="p-3.5 bg-cinema-950 border border-cinema-800">
                  <Users className="w-5 h-5 text-cinema-accent" />
                </div>
              </div>

              <div className="bg-cinema-900 p-6 border border-cinema-800 flex justify-between items-center">
                <div>
                  <p className="text-[10px] text-cinema-muted uppercase tracking-widest">Film Submissions</p>
                  <p className="text-3xl font-light text-white mt-2">{films.length}</p>
                  <p className="text-[10px] text-cinema-accent mt-1 uppercase tracking-wider">
                    {films.filter(f => f.status === 'approved').length} Approved
                  </p>
                </div>
                <div className="p-3.5 bg-cinema-950 border border-cinema-800">
                  <Film className="w-5 h-5 text-cinema-accent" />
                </div>
              </div>

              <div className="bg-cinema-900 p-6 border border-cinema-800 flex justify-between items-center">
                <div>
                  <p className="text-[10px] text-cinema-muted uppercase tracking-widest">Total Donation Volume</p>
                  <p className="text-3xl font-light text-cinema-accent mt-2">₹{totalDonationsAmount.toLocaleString()}</p>
                  <p className="text-[10px] text-cinema-muted mt-1 uppercase tracking-wider">
                    {donations.length} Patron Contributions
                  </p>
                </div>
                <div className="p-3.5 bg-cinema-950 border border-cinema-800">
                  <Heart className="w-5 h-5 text-cinema-accent" />
                </div>
              </div>

              <div className="bg-cinema-900 p-6 border border-cinema-800 flex justify-between items-center">
                <div>
                  <p className="text-[10px] text-cinema-muted uppercase tracking-widest">Combined Gross Revenue</p>
                  <p className="text-3xl font-light text-emerald-400 mt-2">₹{totalRevenue.toLocaleString()}</p>
                  <p className="text-[10px] text-cinema-muted mt-1 uppercase tracking-wider">
                    Includes ₹{totalTicketRevenue.toLocaleString()} Box Office
                  </p>
                </div>
                <div className="p-3.5 bg-cinema-950 border border-cinema-800">
                  <TrendingUp className="w-5 h-5 text-emerald-400" />
                </div>
              </div>
            </div>

            {/* Primary Time-Series Charts: Donation Volume Over Time & User Sign-ups / Film Submissions Over Time */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Chart 1: Total Donation Volume & Cumulative Patronage Over Time */}
              <div className="bg-cinema-900 p-8 border border-cinema-800">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h3 className="text-lg font-serif text-white flex items-center tracking-tight">
                      <Heart className="w-4 h-4 mr-2.5 text-cinema-accent" />
                      Donation Volume Over Time
                    </h3>
                    <p className="text-xs text-cinema-muted mt-1">
                      Period donations, box-office ticket revenue, and cumulative patronage (₹)
                    </p>
                  </div>
                </div>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={buckets} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                      <defs>
                        <linearGradient id="donationGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#d4af37" stopOpacity={0.45} />
                          <stop offset="95%" stopColor="#d4af37" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="cumulativeGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10b981" stopOpacity={0.35} />
                          <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1f1f23" />
                      <XAxis dataKey="label" stroke="#71717a" fontSize={11} tickLine={false} />
                      <YAxis stroke="#71717a" fontSize={11} tickLine={false} tickFormatter={(v) => `₹${v}`} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#09090b',
                          border: '1px solid #27272a',
                          borderRadius: '2px',
                          fontSize: '12px',
                          color: '#fff'
                        }}
                        formatter={(value: any, name: string) => [`₹${Number(value).toLocaleString()}`, name]}
                      />
                      <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '12px' }} />
                      <Area
                        type="monotone"
                        dataKey="donationVolume"
                        name="Period Donations"
                        stroke="#d4af37"
                        strokeWidth={2}
                        fillOpacity={1}
                        fill="url(#donationGrad)"
                      />
                      <Area
                        type="monotone"
                        dataKey="cumulativeDonations"
                        name="Cumulative Donation Volume"
                        stroke="#10b981"
                        strokeWidth={2}
                        fillOpacity={1}
                        fill="url(#cumulativeGrad)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Chart 2: User Sign-Ups & Film Submissions Over Time */}
              <div className="bg-cinema-900 p-8 border border-cinema-800">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h3 className="text-lg font-serif text-white flex items-center tracking-tight">
                      <Users className="w-4 h-4 mr-2.5 text-cinema-accent" />
                      User Sign-Ups & Film Submissions Over Time
                    </h3>
                    <p className="text-xs text-cinema-muted mt-1">
                      New member registrations compared against filmmaker catalog submissions
                    </p>
                  </div>
                </div>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={buckets} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1f1f23" />
                      <XAxis dataKey="label" stroke="#71717a" fontSize={11} tickLine={false} />
                      <YAxis stroke="#71717a" fontSize={11} tickLine={false} allowDecimals={false} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#09090b',
                          border: '1px solid #27272a',
                          borderRadius: '2px',
                          fontSize: '12px',
                          color: '#fff'
                        }}
                      />
                      <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '12px' }} />
                      <Bar
                        dataKey="filmSubmissions"
                        name="Film Submissions"
                        fill="#d4af37"
                        radius={[2, 2, 0, 0]}
                        barSize={24}
                      />
                      <Line
                        type="monotone"
                        dataKey="userSignups"
                        name="User Sign-Ups"
                        stroke="#38bdf8"
                        strokeWidth={2.5}
                        dot={{ r: 4, fill: '#38bdf8' }}
                        activeDot={{ r: 6 }}
                      />
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Secondary Row: Genre Distribution & Film Submission Pipeline Status */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="bg-cinema-900 p-8 border border-cinema-800">
                <h3 className="text-lg font-serif mb-6 flex items-center tracking-tight text-white">
                  <Film className="w-4 h-4 mr-2.5 text-cinema-accent" />
                  Catalog Distribution by Genre
                </h3>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={genreData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1f1f23" vertical={false} />
                      <XAxis dataKey="name" stroke="#71717a" fontSize={11} tickLine={false} />
                      <YAxis stroke="#71717a" fontSize={11} tickLine={false} allowDecimals={false} />
                      <Tooltip
                        cursor={{ fill: 'rgba(255,255,255,0.04)' }}
                        contentStyle={{
                          backgroundColor: '#09090b',
                          border: '1px solid #27272a',
                          borderRadius: '2px',
                          fontSize: '12px'
                        }}
                      />
                      <Bar dataKey="value" name="Films" fill="#d4af37" radius={[2, 2, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-cinema-900 p-8 border border-cinema-800 flex flex-col justify-between">
                <div>
                  <h3 className="text-lg font-serif mb-2 flex items-center tracking-tight text-white">
                    <Star className="w-4 h-4 mr-2.5 text-cinema-accent" />
                    Submission Review Pipeline & Ecosystem Health
                  </h3>
                  <p className="text-xs text-cinema-muted mb-6">
                    Approval status across {films.length} submitted films, {directors.length} directors, and {partners.length} partner inquiries
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-center my-auto">
                  <div className="h-56">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={statusCounts.length > 0 ? statusCounts : [{ name: 'No Films', value: 1, color: '#27272a' }]}
                          cx="50%"
                          cy="50%"
                          innerRadius={50}
                          outerRadius={78}
                          paddingAngle={4}
                          dataKey="value"
                        >
                          {(statusCounts.length > 0 ? statusCounts : [{ name: 'No Films', value: 1, color: '#27272a' }]).map((entry, idx) => (
                            <Cell key={`cell-${idx}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#09090b',
                            border: '1px solid #27272a',
                            borderRadius: '2px',
                            fontSize: '12px'
                          }}
                        />
                        <Legend wrapperStyle={{ fontSize: '11px' }} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="space-y-3">
                    <div className="bg-cinema-950 p-4 border border-cinema-800 flex justify-between items-center">
                      <span className="text-[10px] text-cinema-muted uppercase tracking-widest">Registered Directors</span>
                      <span className="text-xl font-serif text-white">{directors.length}</span>
                    </div>
                    <div className="bg-cinema-950 p-4 border border-cinema-800 flex justify-between items-center">
                      <span className="text-[10px] text-cinema-muted uppercase tracking-widest">Active Screenings</span>
                      <span className="text-xl font-serif text-white">{screenings.length}</span>
                    </div>
                    <div className="bg-cinema-950 p-4 border border-cinema-800 flex justify-between items-center">
                      <span className="text-[10px] text-cinema-muted uppercase tracking-widest">Partnership Inquiries</span>
                      <span className="text-xl font-serif text-cinema-accent">{partners.length}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      }
      default:
        return null;
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-12">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 mb-12">
        <div>
          <h1 className="text-3xl font-display text-cinema-text">Studio Control</h1>
          <p className="text-cinema-muted mt-1 uppercase tracking-widest text-[10px]">Management Dashboard</p>
        </div>
        <div className="flex flex-wrap items-center gap-4 w-full lg:w-auto">
          <Link to="/admin/scanner" className="bg-cinema-text text-cinema-950 px-4 py-2 text-xs font-bold uppercase tracking-widest hover:bg-white transition-colors border border-cinema-text flex items-center justify-center">
            Ticket Scanner
          </Link>
          <div className="flex space-x-2 bg-cinema-900 p-1 rounded border border-cinema-800 overflow-x-auto">
            {(['stats', 'tickets', 'films', 'screenings', 'directors', 'donations', 'partners', 'access'] as const).map(tab => (
              <button 
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-1.5 text-[11px] font-bold uppercase tracking-wider rounded transition-colors whitespace-nowrap ${activeTab === tab ? 'bg-cinema-accent text-cinema-950' : 'text-cinema-muted hover:text-white'}`}
              >
                {tab === 'stats' ? 'Analytics' : tab === 'donations' ? 'Revenue' : tab === 'access' ? 'Access' : tab === 'tickets' ? 'Gate Tickets & QRs' : tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {renderContent()}

      {/* In-App Ticket QR Modal */}
      {qrModalBooking && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-cinema-900 border border-cinema-800 rounded-sm max-w-md w-full p-8 text-center relative shadow-2xl">
            <button
              onClick={() => setQrModalBooking(null)}
              className="absolute top-4 right-4 text-cinema-muted hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <span className={`inline-block text-[9px] px-2.5 py-1 uppercase tracking-widest border mb-3 ${
              qrModalBooking.checkedIn
                ? 'bg-emerald-900/20 text-emerald-400 border-emerald-900/50'
                : 'bg-yellow-900/20 text-yellow-400 border-yellow-900/50'
            }`}>
              {qrModalBooking.checkedIn ? 'Scanned / Admitted' : 'Valid & Available to Scan'}
            </span>

            <h3 className="text-2xl font-serif text-white mb-1">{qrModalBooking.filmTitle || 'Indie Screening'}</h3>
            <p className="text-xs text-cinema-muted uppercase tracking-widest mb-4">
              {qrModalBooking.date ? new Date(qrModalBooking.date).toLocaleDateString() : 'TBA'} • {qrModalBooking.venue || 'Venue TBA'}
              {qrModalBooking.city ? `, ${qrModalBooking.city}` : ''}
            </p>

            <div className="bg-white p-5 rounded-md inline-block mb-4 shadow-inner">
              {qrDataUrl ? (
                <img src={qrDataUrl} alt="Ticket QR Code" className="w-52 h-52 block" />
              ) : (
                <div className="w-52 h-52 flex items-center justify-center text-black text-xs font-mono">Generating QR...</div>
              )}
            </div>

            <div className="bg-cinema-950 border border-cinema-800 p-3 rounded text-left text-xs space-y-1 mb-6">
              <div className="flex justify-between">
                <span className="text-cinema-muted">Guest:</span>
                <span className="text-white font-medium">{qrModalBooking.userName || 'Guest'} ({qrModalBooking.userEmail || 'N/A'})</span>
              </div>
              <div className="flex justify-between">
                <span className="text-cinema-muted">Admits:</span>
                <span className="text-cinema-accent font-mono font-bold">
                  {qrModalBooking.seats || 1} {Number(qrModalBooking.seats || 1) === 1 ? 'Seat' : 'Seats'}
                  {Array.isArray(qrModalBooking.seatNumbers) && qrModalBooking.seatNumbers.length > 0 ? ` (${qrModalBooking.seatNumbers.join(', ')})` : ''}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-cinema-muted">Ticket ID:</span>
                <span className="text-white/80 font-mono text-[11px]">{qrModalBooking._id}</span>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => handleToggleTicketCheckIn(qrModalBooking)}
                className="flex-1 py-2.5 bg-cinema-800 hover:bg-cinema-700 text-white text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-1.5 transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                {qrModalBooking.checkedIn ? 'Reset to Available' : 'Mark Scanned'}
              </button>
              {qrDataUrl && (
                <a
                  href={qrDataUrl}
                  download={`ticket-qr-${qrModalBooking._id}.png`}
                  className="flex-1 py-2.5 bg-cinema-accent text-cinema-950 hover:bg-white text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Download className="w-3.5 h-3.5" /> Save QR PNG
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Add Director Modal */}
      {isAddDirectorOpen && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-cinema-900 border border-cinema-800 max-w-md w-full p-8 relative">
            <button
              onClick={() => setIsAddDirectorOpen(false)}
              className="absolute top-4 right-4 text-cinema-muted hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-xl font-serif text-white mb-6">Add Director to Roster</h3>
            <form onSubmit={handleCreateDirector} className="space-y-4">
              <div>
                <label className="block text-[10px] text-cinema-muted uppercase tracking-widest mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={newDirector.name}
                  onChange={(e) => setNewDirector({ ...newDirector, name: e.target.value })}
                  className="w-full bg-cinema-950 border border-cinema-800 p-3 text-white text-sm outline-none focus:border-cinema-accent"
                  placeholder="e.g. Payal Kapadia"
                />
              </div>
              <div>
                <label className="block text-[10px] text-cinema-muted uppercase tracking-widest mb-1">Portrait URL</label>
                <input
                  type="url"
                  value={newDirector.photoUrl}
                  onChange={(e) => setNewDirector({ ...newDirector, photoUrl: e.target.value })}
                  className="w-full bg-cinema-950 border border-cinema-800 p-3 text-white text-sm outline-none focus:border-cinema-accent"
                  placeholder="https://..."
                />
              </div>
              <div>
                <label className="block text-[10px] text-cinema-muted uppercase tracking-widest mb-1">Biography</label>
                <textarea
                  required
                  value={newDirector.bio}
                  onChange={(e) => setNewDirector({ ...newDirector, bio: e.target.value })}
                  className="w-full bg-cinema-950 border border-cinema-800 p-3 text-white text-sm outline-none focus:border-cinema-accent h-28 resize-none"
                  placeholder="Filmmaker biography and artistic statement..."
                />
              </div>
              <button
                type="submit"
                className="w-full bg-cinema-accent text-cinema-950 py-3 text-xs font-bold uppercase tracking-widest hover:bg-white transition-colors"
              >
                Save Director
              </button>
            </form>
          </div>
        </div>
      )}

      {isCreateScreeningOpen && (
        <HostScreeningModal
          isOpen={isCreateScreeningOpen}
          onClose={() => setIsCreateScreeningOpen(false)}
          onSubmit={async (data) => {
            await cineApi.screenings.create({ ...data, status: 'approved' });
            showToast('Screening scheduled and approved!', 'success');
            fetchData();
          }}
        />
      )}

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
