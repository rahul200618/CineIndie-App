import React, { useEffect, useState } from 'react';
import { api } from '../services/mockDb';
import { IFilm, FilmStatus } from '../types';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Check, X, Film, DollarSign } from 'lucide-react';

const AdminDashboard: React.FC = () => {
  const [pendingFilms, setPendingFilms] = useState<IFilm[]>([]);
  const [analytics, setAnalytics] = useState<{name: string, amount: number}[]>([]);
  const [activeTab, setActiveTab] = useState<'approvals' | 'stats'>('approvals');

  useEffect(() => {
    const fetchData = async () => {
      const pending = await api.films.getPending();
      setPendingFilms(pending);
      const stats = await api.donations.getAnalytics();
      setAnalytics(stats);
    };
    fetchData();
  }, []);

  const handleApprove = async (id: string) => {
    await api.films.approve(id);
    setPendingFilms(prev => prev.filter(f => f._id !== id));
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-12">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-display text-cinema-text">Admin Dashboard</h1>
        <div className="flex space-x-2 bg-cinema-900 p-1 rounded">
          <button 
            onClick={() => setActiveTab('approvals')}
            className={`px-4 py-1 text-sm rounded transition-colors ${activeTab === 'approvals' ? 'bg-cinema-700 text-white' : 'text-cinema-muted hover:text-white'}`}
          >
            Approvals
          </button>
          <button 
            onClick={() => setActiveTab('stats')}
            className={`px-4 py-1 text-sm rounded transition-colors ${activeTab === 'stats' ? 'bg-cinema-700 text-white' : 'text-cinema-muted hover:text-white'}`}
          >
            Analytics
          </button>
        </div>
      </div>

      {activeTab === 'approvals' ? (
        <div className="space-y-4">
          <h2 className="text-lg text-cinema-muted mb-4 uppercase tracking-widest text-xs">Pending Submissions</h2>
          {pendingFilms.length === 0 ? (
            <div className="p-8 bg-cinema-900/50 text-center text-cinema-muted border border-cinema-800 border-dashed">No pending films.</div>
          ) : (
            pendingFilms.map(film => (
              <div key={film._id} className="bg-cinema-900 p-6 flex justify-between items-center border border-cinema-800">
                <div className="flex items-start space-x-4">
                  <div className="w-16 h-16 bg-cinema-950 flex-shrink-0">
                    <img src={film.thumbnailUrl} alt="" className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <h3 className="font-serif text-lg">{film.title}</h3>
                    <p className="text-sm text-cinema-muted">{film.director} • {film.duration}m</p>
                    <p className="text-xs text-cinema-600 mt-1 max-w-md truncate">{film.synopsis}</p>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <button onClick={() => handleApprove(film._id)} className="p-2 bg-green-900/30 text-green-500 border border-green-900 hover:bg-green-900 transition-colors">
                    <Check className="w-5 h-5" />
                  </button>
                  <button className="p-2 bg-red-900/30 text-red-500 border border-red-900 hover:bg-red-900 transition-colors">
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-cinema-900 p-6 border border-cinema-800">
            <h3 className="text-lg font-serif mb-6 flex items-center"><DollarSign className="w-4 h-4 mr-2 text-cinema-accent"/> Donation Revenue by Film</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics}>
                  <XAxis dataKey="name" stroke="#525252" fontSize={12} tickLine={false} />
                  <YAxis stroke="#525252" fontSize={12} tickLine={false} tickFormatter={(value) => `$${value}`} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#171717', borderColor: '#262626', color: '#e5e5e5' }}
                    itemStyle={{ color: '#d4af37' }}
                  />
                  <Bar dataKey="amount" fill="#d4af37" radius={[2, 2, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-cinema-900 p-6 border border-cinema-800">
            <h3 className="text-lg font-serif mb-6 flex items-center"><Film className="w-4 h-4 mr-2 text-cinema-accent"/> Content Stats</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-cinema-950 p-4 text-center">
                <span className="block text-3xl font-light text-white">124</span>
                <span className="text-xs text-cinema-muted uppercase">Active Films</span>
              </div>
              <div className="bg-cinema-950 p-4 text-center">
                <span className="block text-3xl font-light text-white">8.5k</span>
                <span className="text-xs text-cinema-muted uppercase">Total Views</span>
              </div>
              <div className="bg-cinema-950 p-4 text-center">
                <span className="block text-3xl font-light text-white">$1.2k</span>
                <span className="text-xs text-cinema-muted uppercase">Payouts Due</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;