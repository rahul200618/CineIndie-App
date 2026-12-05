import React, { useState, useEffect } from 'react';
import { useAuth } from '../App';
import { cineApi, isOfflineError, notifyOfflineMode, isBrowserOffline } from '../services/api';
import { IFilm } from '../types';
import { Loader2, TrendingUp, Users, DollarSign, BarChart3, Film, PlayCircle, Eye } from 'lucide-react';
import { BarChart, Bar, Cell, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, AreaChart, Area } from 'recharts';

// Mock Analytics Data since we don't have a real backend for this
const MOCK_VIEW_DATA = [
  { day: 'Mon', views: 120, donations: 15 },
  { day: 'Tue', views: 250, donations: 50 },
  { day: 'Wed', views: 180, donations: 25 },
  { day: 'Thu', views: 300, donations: 80 },
  { day: 'Fri', views: 450, donations: 120 },
  { day: 'Sat', views: 600, donations: 200 },
  { day: 'Sun', views: 520, donations: 150 },
];

const MOCK_DEMOGRAPHICS = [
  { ageGroup: '18-24', percentage: 20 },
  { ageGroup: '25-34', percentage: 45 },
  { ageGroup: '35-44', percentage: 25 },
  { ageGroup: '45+', percentage: 10 },
];

const FilmmakerDashboard = () => {
    const { user } = useAuth();
    const [films, setFilms] = useState<IFilm[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchFilms = async () => {
            if (isBrowserOffline()) {
                notifyOfflineMode();
            }
            try {
                if (user) {
                   const allFilms = await cineApi.films.getAll();
                   setFilms((allFilms || []).slice(0, 3));
                }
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
        fetchFilms();
    }, [user]);

    if (loading) {
        return (
            <div className="min-h-screen pt-32 px-6 flex items-center justify-center">
                <Loader2 className="animate-spin text-cinema-accent w-8 h-8" />
            </div>
        );
    }

    return (
        <div className="min-h-screen pt-24 pb-20 px-6 md:px-12 max-w-screen-2xl mx-auto">
            <div className="mb-12">
                <h1 className="text-4xl font-display text-cinema-text mb-4">Creator Studio</h1>
                <p className="text-cinema-muted">Analyze your audience, track revenue, and manage your portfolio.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                <div className="bg-cinema-900 border border-cinema-800 p-6 rounded-sm">
                    <div className="flex justify-between items-start mb-4">
                        <div className="p-3 bg-cinema-800/50 rounded flex items-center justify-center"><Eye className="w-5 h-5 text-white" /></div>
                        <span className="text-green-500 text-xs font-bold flex items-center"><TrendingUp className="w-3 h-3 mr-1" /> +12%</span>
                    </div>
                    <p className="text-cinema-muted text-sm uppercase tracking-widest font-bold mb-1">Total Views</p>
                    <p className="text-3xl font-serif text-white">24,502</p>
                </div>
                
                <div className="bg-cinema-900 border border-cinema-800 p-6 rounded-sm">
                    <div className="flex justify-between items-start mb-4">
                        <div className="p-3 bg-cinema-800/50 rounded flex items-center justify-center"><PlayCircle className="w-5 h-5 text-white" /></div>
                        <span className="text-green-500 text-xs font-bold flex items-center"><TrendingUp className="w-3 h-3 mr-1" /> +5%</span>
                    </div>
                    <p className="text-cinema-muted text-sm uppercase tracking-widest font-bold mb-1">Watch Time (Hrs)</p>
                    <p className="text-3xl font-serif text-white">8,210</p>
                </div>

                <div className="bg-cinema-900 border border-cinema-800 p-6 rounded-sm">
                    <div className="flex justify-between items-start mb-4">
                        <div className="p-3 bg-cinema-800/50 rounded flex items-center justify-center"><DollarSign className="w-5 h-5 text-cinema-accent" /></div>
                        <span className="text-green-500 text-xs font-bold flex items-center"><TrendingUp className="w-3 h-3 mr-1" /> +24%</span>
                    </div>
                    <p className="text-cinema-muted text-sm uppercase tracking-widest font-bold mb-1">Donation Revenue</p>
                    <p className="text-3xl font-serif text-cinema-accent">$4,250</p>
                </div>

                <div className="bg-cinema-900 border border-cinema-800 p-6 rounded-sm">
                    <div className="flex justify-between items-start mb-4">
                        <div className="p-3 bg-cinema-800/50 rounded flex items-center justify-center"><Users className="w-5 h-5 text-white" /></div>
                        <span className="text-green-500 text-xs font-bold flex items-center"><TrendingUp className="w-3 h-3 mr-1" /> +8%</span>
                    </div>
                    <p className="text-cinema-muted text-sm uppercase tracking-widest font-bold mb-1">Active Patrons</p>
                    <p className="text-3xl font-serif text-white">124</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
                <div className="lg:col-span-2 bg-cinema-900 border border-cinema-800 p-6 rounded-sm">
                    <h3 className="font-bold uppercase tracking-widest text-sm text-cinema-text mb-6 flex items-center"><BarChart3 className="w-4 h-4 mr-2 text-cinema-accent" /> Performance Overview</h3>
                    <div className="h-72">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={MOCK_VIEW_DATA} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="colorViews" x1="0" y1="0" x2="0" y2="1">
                                      <stop offset="5%" stopColor="#d1eecc" stopOpacity={0.8}/>
                                      <stop offset="95%" stopColor="#d1eecc" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" vertical={false} />
                                <XAxis dataKey="day" stroke="#666" tick={{fill: '#666', fontSize: 12}} axisLine={false} tickLine={false} />
                                <YAxis stroke="#666" tick={{fill: '#666', fontSize: 12}} axisLine={false} tickLine={false} />
                                <Tooltip contentStyle={{ backgroundColor: '#111', borderColor: '#333', borderRadius: '4px' }} cursor={{ stroke: '#333', strokeWidth: 1 }} />
                                <Area type="monotone" dataKey="views" stroke="#d1eecc" strokeWidth={2} fillOpacity={1} fill="url(#colorViews)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="bg-cinema-900 border border-cinema-800 p-6 rounded-sm flex flex-col">
                    <h3 className="font-bold uppercase tracking-widest text-sm text-cinema-text mb-6">Demographics</h3>
                    <div className="flex-1">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={MOCK_DEMOGRAPHICS} layout="vertical" margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" horizontal={true} vertical={false} />
                                <XAxis type="number" hide />
                                <YAxis dataKey="ageGroup" type="category" stroke="#666" tick={{fill: '#888', fontSize: 12}} axisLine={false} tickLine={false} />
                                <Tooltip contentStyle={{ backgroundColor: '#111', borderColor: '#333', borderRadius: '4px' }} cursor={{fill: '#1a1a1a'}} />
                                <Bar dataKey="percentage" fill="#444" radius={[0, 4, 4, 0]}>
                                    {
                                        MOCK_DEMOGRAPHICS.map((entry, index) => (
                                          <Cell key={`cell-${index}`} fill={index === 1 ? '#d1eecc' : '#444'} />
                                        ))
                                    }
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                    <p className="text-xs text-cinema-muted mt-4 text-center">Audience Age Distribution (%)</p>
                </div>
            </div>

            <div>
                <div className="flex justify-between items-center border-b border-cinema-800 pb-4 mb-6">
                    <h2 className="text-2xl font-serif text-white flex items-center"><Film className="w-5 h-5 mr-3 text-cinema-accent"/> Portfolio Engagement</h2>
                </div>
                
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="border-b border-cinema-800 text-xs uppercase tracking-widest text-cinema-muted">
                                <th className="px-4 py-3 font-bold">Film</th>
                                <th className="px-4 py-3 font-bold">Status</th>
                                <th className="px-4 py-3 font-bold">Views</th>
                                <th className="px-4 py-3 font-bold">Completion Rate</th>
                                <th className="px-4 py-3 font-bold text-right">Donations</th>
                            </tr>
                        </thead>
                        <tbody>
                            {films.map((film, idx) => (
                                <tr key={film._id} className="border-b border-cinema-800/50 hover:bg-cinema-900/50 transition-colors">
                                    <td className="px-4 py-4">
                                        <div className="flex items-center">
                                            <div className="w-12 h-16 bg-cinema-950 mr-4 shrink-0">
                                                <img src={film.thumbnailUrl} alt={film.title} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                                            </div>
                                            <div>
                                                <p className="font-bold text-white max-w-xs truncate">{film.title}</p>
                                                <p className="text-xs text-cinema-muted mt-1">{film.year}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-4 py-4">
                                        <span className={`text-[10px] uppercase font-bold tracking-widest px-2 py-1 rounded-sm ${film.status === 'approved' ? 'bg-green-500/10 text-green-500' : 'bg-yellow-500/10 text-yellow-500'}`}>
                                            {film.status}
                                        </span>
                                    </td>
                                    <td className="px-4 py-4 text-sm text-cinema-text font-mono">{idx === 0 ? '12,450' : idx === 1 ? '8,201' : '3,851'}</td>
                                    <td className="px-4 py-4">
                                        <div className="flex items-center">
                                            <div className="w-full bg-cinema-800 h-2 rounded-full mr-3 max-w-[100px]">
                                                <div className="bg-cinema-accent h-2 rounded-full" style={{ width: idx === 0 ? '78%' : idx === 1 ? '65%' : '42%' }}></div>
                                            </div>
                                            <span className="text-xs text-cinema-text font-mono">{idx === 0 ? '78%' : idx === 1 ? '65%' : '42%'}</span>
                                        </div>
                                    </td>
                                    <td className="px-4 py-4 text-right text-sm font-bold text-cinema-accent">${idx === 0 ? '2,100' : idx === 1 ? '1,450' : '700'}</td>
                                </tr>
                            ))}
                            {films.length === 0 && (
                                <tr>
                                    <td colSpan={5} className="px-4 py-8 text-center text-cinema-muted">No films uploaded yet.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default FilmmakerDashboard;
