import React, { useEffect, useState } from 'react';
import { cineApi, isOfflineError, notifyOfflineMode, isBrowserOffline } from '../services/api';
import { IScreening } from '../types';
import { MapPin, Calendar, Loader2, Armchair, X, Check } from 'lucide-react';
import { useAuth, useToast } from '../App';
import HostScreeningModal from '../components/HostScreeningModal';
import { paymentApi } from '../services/paymentService';
import { generateTicket } from '../services/ticketGenerator';

const ROWS = ['A', 'B', 'C', 'D', 'E', 'F'];
const COLS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

const Screenings: React.FC = () => {
  const [screenings, setScreenings] = useState<IScreening[]>([]);
  const [filteredScreenings, setFilteredScreenings] = useState<IScreening[]>([]);
  const [selectedCity, setSelectedCity] = useState('All Cities');
  const [sortBy, setSortBy] = useState<'date' | 'price'>('date');
  const [cities, setCities] = useState<string[]>([]);
  const [isHostModalOpen, setIsHostModalOpen] = useState(false);
  const [loadingBooking, setLoadingBooking] = useState<string | null>(null);
  const [seatSelection, setSeatSelection] = useState<Record<string, number>>({});
  const [activeSeatModalScreening, setActiveSeatModalScreening] = useState<IScreening | null>(null);
  const [chosenSeatLabels, setChosenSeatLabels] = useState<string[]>([]);
  const [focusedMapQuery, setFocusedMapQuery] = useState<string>('');
  const { user } = useAuth();
  const { showToast } = useToast();

  const fetchScreenings = async () => {
    if (isBrowserOffline()) {
      notifyOfflineMode();
    }
    try {
      const data = await cineApi.screenings.getApproved();
      if (data) {
        setScreenings(data);
        setFilteredScreenings(data);
        const uniqueCities = Array.from(new Set(data.map((s: any) => s.city).filter(Boolean)));
        setCities(['All Cities', ...uniqueCities]);
      }
    } catch (err) {
      if (isOfflineError(err)) {
        notifyOfflineMode();
      } else {
        console.error(err);
        showToast('Failed to load screenings', 'error');
      }
    }
  };

  useEffect(() => {
    fetchScreenings();
  }, []);

  useEffect(() => {
    let list = selectedCity === 'All Cities'
      ? [...screenings]
      : screenings.filter(s => s.city === selectedCity);

    if (sortBy === 'price') {
      list.sort((a, b) => (a.price || 0) - (b.price || 0));
    } else {
      list.sort((a, b) => {
        const getMs = (d: any) => {
          if (!d) return 0;
          if (typeof d === 'string') return new Date(d).getTime();
          if (d.seconds) return d.seconds * 1000;
          return 0;
        };
        return getMs(a.date) - getMs(b.date);
      });
    }
    setFilteredScreenings(list);
  }, [selectedCity, sortBy, screenings]);

  const openSeatPicker = (screening: IScreening) => {
    if (!user) {
      showToast("Please login to select seats and book tickets.", "info");
      return;
    }
    const desiredCount = seatSelection[screening._id] || 1;
    const taken: string[] = Array.isArray((screening as any).takenSeats)
      ? (screening as any).takenSeats
      : Array.from({ length: Math.min(screening.bookedSeats || 0, 60) }, (_, i) => {
          const r = ROWS[Math.floor(i / 10)] || 'A';
          const c = (i % 10) + 1;
          return `${r}${c}`;
        });

    const autoPick: string[] = [];
    for (const r of ROWS) {
      for (const c of COLS) {
        const label = `${r}${c}`;
        if (!taken.includes(label) && autoPick.length < desiredCount) {
          autoPick.push(label);
        }
      }
    }
    setChosenSeatLabels(autoPick);
    setActiveSeatModalScreening(screening);
  };

  const toggleSeatLabel = (label: string, taken: string[]) => {
    if (taken.includes(label)) return;
    setChosenSeatLabels(prev => {
      if (prev.includes(label)) {
        return prev.filter(s => s !== label);
      }
      if (prev.length >= 10) {
        showToast("Maximum 10 seats per order.", "info");
        return prev;
      }
      return [...prev, label];
    });
  };

  const handleBook = async (screening: IScreening, customSeats?: string[]) => {
    if (!user) {
      showToast("Please login to book tickets.", "info");
      return;
    }
    
    const seats = customSeats && customSeats.length > 0
      ? customSeats.length
      : (seatSelection[screening._id] || 1);
    const totalPrice = (screening.price || 0) * seats;

    setLoadingBooking(screening._id);
    setActiveSeatModalScreening(null);

    try {
      let transactionId = `txn_${Date.now()}`;
      
      // 1. Process Payment via Payment Gateway if price > 0
      if (totalPrice > 0) {
        const paymentResponse = await paymentApi.processDonation(
          `Ticket: ${screening.filmTitle} (${seats} Seat${seats > 1 ? 's' : ''})`,
          totalPrice,
          `Ticket for ${screening.venue}`,
          {
            name: user.name,
            email: user.email
          }
        );
        transactionId = paymentResponse?.razorpay_payment_id || transactionId;
      }

      // 2. Register ticket in Firestore with seat numbers & metadata
      const result = await cineApi.screenings.book(screening._id, seats, user._id, {
        seatNumbers: customSeats,
        transactionId,
        totalPrice
      });
      const ticketId = result?.ticketId || transactionId;
      
      // 3. Generate PDF Ticket
      await generateTicket({
        transactionId: ticketId,
        date: new Date().toISOString(),
        amount: totalPrice,
        name: user.name || user.email?.split('@')[0] || 'Cinema Lover',
        email: user.email || '',
        screening,
        seats: seats
      });
      
      // 4. Send Confirmation Email
      if (user.email) {
        await cineApi.emails.sendTicket(user.email, user.name || 'Cinema Lover', {
          transactionId: ticketId,
          filmTitle: screening.filmTitle,
          date: screening.date,
          venue: screening.venue,
          seats,
          seatNumbers: customSeats
        });
      }
      
      showToast("Ticket confirmed and downloaded! View QR & details in your dashboard.", "success");
      fetchScreenings();
    } catch (err: any) {
      if (err.message === "Payment cancelled by user") {
        showToast("Booking cancelled.", "info");
        return;
      }
      if (isOfflineError(err)) {
        notifyOfflineMode("Offline Mode: Ticket booking requires an active connection.");
      } else {
        console.error(err);
        showToast("Booking failed. Please try again.", "error");
      }
    } finally {
      setLoadingBooking(null);
    }
  };

  const mapQuery = focusedMapQuery || (selectedCity === 'All Cities' ? 'Indie Cinema Theater India' : `Independent Cinema ${selectedCity}`);

  return (
    <div className="min-h-screen bg-cinema-950 pb-20">
      <div className="max-w-7xl mx-auto px-6 md:px-12 py-16">
        <h1 className="text-5xl font-display text-cinema-text mb-4">Offline Screenings</h1>
        <p className="text-cinema-muted mb-16 text-xl max-w-2xl">Watch indie films on the big screen. Select your exact seats, pay via our secure gateway, and receive an instant QR ticket.</p>

        {/* Local Event Discovery Map */}
        <div className="mb-16 bg-cinema-900 border border-cinema-800 p-4 rounded-sm">
          <div className="flex justify-between items-center mb-4 px-2">
            <h3 className="font-bold text-white uppercase tracking-widest text-sm flex items-center">
              <MapPin className="w-4 h-4 mr-2 text-cinema-accent" /> Venue & Screening Locator ({focusedMapQuery || selectedCity})
            </h3>
            {focusedMapQuery && (
              <button
                onClick={() => setFocusedMapQuery('')}
                className="text-xs text-cinema-accent hover:underline uppercase tracking-widest"
              >
                Reset Map View
              </button>
            )}
          </div>
          <div className="w-full h-[380px] rounded-sm overflow-hidden bg-cinema-800">
            <iframe
              title="Screening Venue Map"
              width="100%"
              height="100%"
              frameBorder="0"
              style={{ border: 0 }}
              src={`https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&t=&z=12&ie=UTF8&iwloc=&output=embed`}
              allowFullScreen
            ></iframe>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col md:flex-row justify-between items-center mb-10 gap-6">
          <div className="flex items-center space-x-3 overflow-x-auto w-full md:w-auto pb-2 md:pb-0">
             <span className="text-sm text-cinema-muted mr-3 uppercase tracking-widest">Filter by City</span>
             {cities.map(city => (
               <button
                 key={city}
                 onClick={() => {
                   setSelectedCity(city);
                   setFocusedMapQuery('');
                 }}
                 className={`px-5 py-2 text-sm border transition-colors whitespace-nowrap rounded-sm ${selectedCity === city ? 'bg-cinema-accent text-cinema-950 border-cinema-accent font-bold' : 'border-cinema-800 text-cinema-muted hover:border-cinema-500 hover:text-white'}`}
               >
                 {city}
               </button>
             ))}
          </div>
          
          <div className="flex items-center space-x-3 w-full md:w-auto">
             <span className="text-sm text-cinema-muted uppercase tracking-widest">Sort by</span>
             <select
               value={sortBy}
               onChange={(e) => setSortBy(e.target.value as 'date' | 'price')}
               className="bg-cinema-900 border border-cinema-800 text-cinema-text p-2.5 text-sm outline-none focus:border-cinema-accent w-full md:w-auto rounded-sm"
             >
               <option value="date">Date</option>
               <option value="price">Price: Low to High</option>
             </select>
          </div>
        </div>

        {/* List */}
        <div className="space-y-8">
          {filteredScreenings.map(s => {
            const seatsLeft = Math.max(0, s.totalSeats - s.bookedSeats);
            const percentage = Math.min(100, (s.bookedSeats / (s.totalSeats || 100)) * 100);
            const isSoldOut = seatsLeft === 0;
            const isLoading = loadingBooking === s._id;

            return (
              <div key={s._id} className="bg-white border border-gray-200 p-8 flex flex-col lg:flex-row items-center justify-between gap-8 rounded-sm shadow-sm hover:shadow-md transition-shadow">
                <div className="flex-1 w-full">
                  <h3 className="text-2xl font-serif text-black font-bold mb-2">{s.filmTitle}</h3>
                  <button
                    type="button"
                    onClick={() => setFocusedMapQuery(`${s.venue}, ${s.city}`)}
                    className="text-gray-600 hover:text-black text-base mb-4 flex items-center group"
                    title="Show venue on map above"
                  >
                    <MapPin className="w-4 h-4 mr-2 text-cinema-accent group-hover:scale-110 transition-transform" />
                    <span className="underline decoration-dotted underline-offset-4">{s.venue}, {s.city}</span>
                  </button>
                  <div className="flex items-center text-gray-800 font-medium text-sm bg-gray-100 inline-flex px-3 py-1.5 rounded-sm">
                    <Calendar className="w-4 h-4 mr-2" />
                    {(() => {
                        const d = s.date;
                        if (!d) return 'TBD';
                        if (typeof d === 'string') return new Date(d).toLocaleDateString(undefined, { weekday: 'short', month: 'long', day: 'numeric', year: 'numeric' });
                        if (d.seconds) return new Date(d.seconds * 1000).toLocaleDateString(undefined, { weekday: 'short', month: 'long', day: 'numeric', year: 'numeric' });
                        if (typeof d.toDate === 'function') return d.toDate().toLocaleDateString(undefined, { weekday: 'short', month: 'long', day: 'numeric', year: 'numeric' });
                        return 'TBD';
                    })()}
                    <span className="mx-2 text-gray-400">•</span>
                    {(() => {
                        const d = s.date;
                        if (!d) return 'TBD';
                        if (typeof d === 'string') return new Date(d).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
                        if (d.seconds) return new Date(d.seconds * 1000).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
                        if (typeof d.toDate === 'function') return d.toDate().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
                        return 'TBD';
                    })()}
                  </div>
                </div>

                <div className="w-full lg:w-64">
                   <div className="flex justify-between text-xs text-gray-500 mb-2 uppercase tracking-wide">
                     <span>Seats Available</span>
                     <span className="font-bold text-black">{seatsLeft} / {s.totalSeats}</span>
                   </div>
                   <div className="w-full bg-gray-200 h-3 rounded-full overflow-hidden">
                     <div className="h-full bg-cinema-accent" style={{ width: `${percentage}%` }}></div>
                   </div>
                   <div className="text-xs text-gray-400 mt-2 text-right">{Math.round(percentage)}% booked</div>
                </div>

                <div className="w-full lg:w-64 flex flex-col items-end gap-3">
                   <div className="text-right w-full flex justify-between items-center bg-gray-50 p-2 rounded-sm border border-gray-100">
                     <span className="text-xs text-gray-500 uppercase tracking-wide">Quick Quantity</span>
                     <select 
                        disabled={isSoldOut}
                        value={seatSelection[s._id] || 1}
                        onChange={(e) => setSeatSelection(prev => ({...prev, [s._id]: parseInt(e.target.value)}))}
                        className="bg-white text-black border border-gray-200 outline-none rounded-sm px-2 py-1 text-sm font-medium"
                     >
                        {Array.from({length: Math.min(10, Math.max(1, seatsLeft))}, (_, i) => i + 1).map(num => (
                          <option key={num} value={num}>{num} {num === 1 ? 'Seat' : 'Seats'}</option>
                        ))}
                     </select>
                   </div>
                   <div className="text-right w-full flex justify-between items-center">
                     <span className="text-xs text-gray-500 uppercase tracking-wide">Total</span>
                     <span className="text-xl font-serif text-cinema-accent font-bold">₹{s.price * (seatSelection[s._id] || 1)}</span>
                   </div>
                   <div className="w-full flex gap-2">
                     <button
                       type="button"
                       onClick={() => openSeatPicker(s)}
                       disabled={isSoldOut || !!loadingBooking}
                       className="flex-1 py-3 px-3 font-bold text-xs border border-gray-300 text-gray-800 hover:bg-gray-100 transition-colors rounded-sm uppercase tracking-wider flex items-center justify-center gap-1.5 disabled:opacity-50"
                     >
                       <Armchair className="w-4 h-4" />
                       <span>Pick Seats</span>
                     </button>
                     <button 
                        onClick={() => handleBook(s)}
                        disabled={isSoldOut || !!loadingBooking}
                        className={`flex-1 py-3 px-3 font-bold text-xs transition-colors rounded-sm uppercase tracking-wider flex items-center justify-center gap-1.5 ${isSoldOut ? 'bg-gray-300 text-gray-500 cursor-not-allowed' : 'bg-cinema-accent text-cinema-950 hover:bg-black hover:text-white shadow-lg'}`}
                     >
                        {isLoading ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>Wait...</span>
                          </>
                        ) : (
                          <span>{isSoldOut ? 'Sold Out' : 'Fast Book'}</span>
                        )}
                     </button>
                   </div>
                </div>
              </div>
            );
          })}
        </div>
        
        {/* Host Banner */}
        <div className="mt-20 bg-rose-50 border border-rose-100 p-16 text-center rounded-sm">
           <h2 className="text-3xl font-serif text-black mb-6">Want to host a screening?</h2>
           <p className="text-gray-600 mb-8 max-w-xl mx-auto text-lg">
             If you're interested in hosting an indie cinema screening in your city, we'd love to hear from you.
           </p>
           <button 
             onClick={() => setIsHostModalOpen(true)}
             className="bg-cinema-accent text-cinema-950 font-bold px-10 py-4 hover:bg-black hover:text-white transition-colors uppercase tracking-widest text-sm shadow-md"
           >
             Apply to Host
           </button>
        </div>

      </div>

      {/* Interactive Auditorium Seating Chart Modal */}
      {activeSeatModalScreening && (() => {
        const s = activeSeatModalScreening;
        const takenSeats: string[] = Array.isArray((s as any).takenSeats)
          ? (s as any).takenSeats
          : Array.from({ length: Math.min(s.bookedSeats || 0, 60) }, (_, i) => {
              const r = ROWS[Math.floor(i / 10)] || 'A';
              const c = (i % 10) + 1;
              return `${r}${c}`;
            });
        const totalCost = (s.price || 0) * chosenSeatLabels.length;

        return (
          <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-cinema-900 border border-cinema-800 w-full max-w-2xl rounded-sm overflow-hidden shadow-2xl text-white">
              <div className="p-6 border-b border-cinema-800 flex justify-between items-center bg-cinema-950">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-cinema-accent">Auditorium Seating Chart</span>
                  <h3 className="text-xl font-serif">{s.filmTitle} — {s.venue}</h3>
                </div>
                <button
                  onClick={() => setActiveSeatModalScreening(null)}
                  className="text-cinema-muted hover:text-white p-1"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6">
                {/* Screen Curve */}
                <div className="mb-8 text-center">
                  <div className="w-3/4 mx-auto h-2 bg-gradient-to-r from-transparent via-cinema-accent to-transparent rounded-full shadow-[0_6px_20px_rgba(212,175,55,0.4)] mb-2"></div>
                  <span className="text-[10px] uppercase tracking-[0.3em] text-cinema-muted">Cinema Screen This Way</span>
                </div>

                {/* Seat Grid */}
                <div className="space-y-2.5 max-w-lg mx-auto mb-8">
                  {ROWS.map(row => (
                    <div key={row} className="flex items-center justify-center gap-2">
                      <span className="w-5 text-xs font-mono text-cinema-muted text-right mr-2">{row}</span>
                      {COLS.map(col => {
                        const label = `${row}${col}`;
                        const isTaken = takenSeats.includes(label);
                        const isSelected = chosenSeatLabels.includes(label);
                        return (
                          <button
                            key={label}
                            type="button"
                            disabled={isTaken}
                            onClick={() => toggleSeatLabel(label, takenSeats)}
                            className={`w-8 h-8 rounded-t-md text-[10px] font-mono font-bold transition-all flex items-center justify-center border ${
                              isTaken
                                ? 'bg-cinema-950 border-cinema-800 text-cinema-800 cursor-not-allowed'
                                : isSelected
                                ? 'bg-cinema-accent border-cinema-accent text-cinema-950 scale-105 shadow-md'
                                : 'bg-cinema-800 border-cinema-700 text-cinema-text hover:border-cinema-accent'
                            } ${col === 5 ? 'mr-4' : ''}`}
                            title={isTaken ? `${label} (Booked)` : `Seat ${label}`}
                          >
                            {label}
                          </button>
                        );
                      })}
                    </div>
                  ))}
                </div>

                {/* Legend */}
                <div className="flex justify-center gap-6 text-xs text-cinema-muted border-t border-cinema-800 pt-4 mb-6">
                  <div className="flex items-center gap-2">
                    <span className="w-4 h-4 rounded-t-sm bg-cinema-800 border border-cinema-700 inline-block"></span>
                    <span>Available</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-4 h-4 rounded-t-sm bg-cinema-accent inline-block"></span>
                    <span>Selected ({chosenSeatLabels.length})</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-4 h-4 rounded-t-sm bg-cinema-950 border border-cinema-800 inline-block"></span>
                    <span>Sold</span>
                  </div>
                </div>

                {/* Footer Summary & Checkout Button */}
                <div className="bg-cinema-950 border border-cinema-800 p-4 flex flex-col sm:flex-row justify-between items-center gap-4">
                  <div>
                    <div className="text-xs text-cinema-muted">
                      Selected Seats:{' '}
                      <span className="text-white font-mono font-bold">
                        {chosenSeatLabels.length > 0 ? chosenSeatLabels.join(', ') : 'None'}
                      </span>
                    </div>
                    <div className="text-lg font-serif text-cinema-accent font-bold mt-0.5">
                      Total: ₹{totalCost}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={chosenSeatLabels.length === 0}
                    onClick={() => handleBook(s, chosenSeatLabels)}
                    className="w-full sm:w-auto bg-cinema-accent text-cinema-950 px-8 py-3 text-xs font-bold uppercase tracking-widest hover:bg-white transition-colors disabled:opacity-40 flex items-center justify-center gap-2"
                  >
                    <Check className="w-4 h-4" />
                    <span>Proceed to Payment (₹{totalCost})</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {isHostModalOpen && (
        <HostScreeningModal 
          isOpen={isHostModalOpen}
          onClose={() => setIsHostModalOpen(false)} 
          onSubmit={async (data) => {
            await cineApi.screenings.create(data);
            showToast('Screening request submitted for approval!', 'success');
            fetchScreenings();
          }}
        />
      )}
    </div>
  );
};

export default Screenings;