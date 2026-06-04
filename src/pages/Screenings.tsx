import React, { useEffect, useState } from 'react';
import { cineApi } from '../services/api';
import { IScreening } from '../types';
import { MapPin, Calendar, Loader2 } from 'lucide-react';
import { useAuth, useToast } from '../App';
import HostScreeningModal from '../components/HostScreeningModal';

import { paymentApi } from '../services/paymentService';
import { generateTicket } from '../services/ticketGenerator';

const Screenings: React.FC = () => {
  const [screenings, setScreenings] = useState<IScreening[]>([]);
  const [filteredScreenings, setFilteredScreenings] = useState<IScreening[]>([]);
  const [selectedCity, setSelectedCity] = useState('All Cities');
  const [cities, setCities] = useState<string[]>([]);
  const [isHostModalOpen, setIsHostModalOpen] = useState(false);
  const [loadingBooking, setLoadingBooking] = useState<string | null>(null);
  const [seatSelection, setSeatSelection] = useState<Record<string, number>>({});
  const { user } = useAuth();
  const { showToast } = useToast();

  const fetchScreenings = async () => {
    try {
      const data = await cineApi.screenings.getApproved();
      if (data) {
        setScreenings(data);
        setFilteredScreenings(data);
        // Extract unique cities
        const uniqueCities = Array.from(new Set(data.map(s => s.city)));
        setCities(['All Cities', ...uniqueCities]);
      }
    } catch (err) {
      console.error(err);
      showToast('Failed to load screenings', 'error');
    }
  };

  useEffect(() => {
    fetchScreenings();
  }, []);

  useEffect(() => {
    if (selectedCity === 'All Cities') {
      setFilteredScreenings(screenings);
    } else {
      setFilteredScreenings(screenings.filter(s => s.city === selectedCity));
    }
  }, [selectedCity, screenings]);

  const handleBook = async (screening: IScreening) => {
    if (!user) {
      showToast("Please login to book tickets.", "info");
      return;
    }
    
    const seats = seatSelection[screening._id] || 1;
    const totalPrice = screening.price * seats;

    setLoadingBooking(screening._id);
    try {
      let transactionId = `txn_${Date.now()}`;
      
      // 1. Process Payment if price > 0
      if (totalPrice > 0) {
        showToast(`Initiating payment for ${screening.filmTitle} (${seats} seats)...`, "info");
        const paymentResponse = await paymentApi.processDonation(`Ticket: ${screening.filmTitle}`, totalPrice, `Ticket for ${screening.venue}`, {
          name: user.name,
          email: user.email
        });
        transactionId = paymentResponse.razorpay_payment_id || transactionId;
      }

      // 2. Register ticket in DB
      const result = await cineApi.screenings.book(screening._id, seats, user._id);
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
          venue: screening.venue
        });
      }
      
      showToast("Ticket confirmed, downloaded, and emailed to you! View it in your dashboard.", "success");
      fetchScreenings();
    } catch (err: any) {
      if (err.message === "Payment cancelled by user") {
        showToast("Booking cancelled.", "info");
        return;
      }
      console.error(err);
      showToast("Booking failed. Please try again.", "error");
    } finally {
      setLoadingBooking(null);
    }
  };

  return (
    <div className="min-h-screen bg-cinema-950 pb-20">
      <div className="max-w-7xl mx-auto px-6 md:px-12 py-16">
        <h1 className="text-5xl font-display text-cinema-text mb-4">Offline Screenings</h1>
        <p className="text-cinema-muted mb-16 text-xl max-w-2xl">Watch indie films on the big screen. Connect with your local community. Book your tickets now.</p>

        {/* Local Event Discovery Map */}
        <div className="mb-16 bg-cinema-900 border border-cinema-800 p-4 rounded-sm">
            <div className="flex justify-between items-center mb-4 px-2">
                <h3 className="font-bold text-white uppercase tracking-widest text-sm flex items-center"><MapPin className="w-4 h-4 mr-2 text-cinema-accent" /> Events Near You</h3>
            </div>
            <div className="w-full h-[400px] rounded-sm overflow-hidden bg-cinema-800">
                <iframe
                    width="100%"
                    height="100%"
                    frameBorder="0"
                    style={{ border: 0 }}
                    src={`https://www.google.com/maps/embed/v1/search?q=indie+cinema+screenings+near+${selectedCity === 'All Cities' ? 'me' : selectedCity}&key=YOUR_GOOGLE_MAPS_API_KEY_PLACEHOLDER`}
                    allowFullScreen
                ></iframe>
            </div>
            <p className="text-xs text-cinema-muted mt-3 text-right">Note: Map requires valid API key in production.</p>
        </div>

        {/* Filters */}
        <div className="flex flex-col md:flex-row justify-between items-center mb-10 gap-6">
          <div className="flex items-center space-x-3 overflow-x-auto w-full md:w-auto pb-2 md:pb-0">
             <span className="text-sm text-cinema-muted mr-3 uppercase tracking-widest">Filter by City</span>
             {cities.map(city => (
               <button
                 key={city}
                 onClick={() => setSelectedCity(city)}
                 className={`px-5 py-2 text-sm border transition-colors whitespace-nowrap rounded-sm ${selectedCity === city ? 'bg-cinema-accent text-cinema-950 border-cinema-accent font-bold' : 'border-cinema-800 text-cinema-muted hover:border-cinema-500 hover:text-white'}`}
               >
                 {city}
               </button>
             ))}
          </div>
          
          <div className="flex items-center space-x-3 w-full md:w-auto">
             <span className="text-sm text-cinema-muted uppercase tracking-widest">Sort by</span>
             <select className="bg-cinema-900 border border-cinema-800 text-cinema-text p-2.5 text-sm outline-none focus:border-cinema-accent w-full md:w-auto rounded-sm">
               <option>Date</option>
               <option>Price: Low to High</option>
             </select>
          </div>
        </div>

        {/* List */}
        <div className="space-y-8">
          {filteredScreenings.map(s => {
            const seatsLeft = s.totalSeats - s.bookedSeats;
            const percentage = (s.bookedSeats / s.totalSeats) * 100;
            const isSoldOut = seatsLeft === 0;
            const isLoading = loadingBooking === s._id;

            return (
              <div key={s._id} className="bg-white border border-gray-200 p-8 flex flex-col lg:flex-row items-center justify-between gap-8 rounded-sm shadow-sm hover:shadow-md transition-shadow">
                <div className="flex-1 w-full">
                  <h3 className="text-2xl font-serif text-black font-bold mb-2">{s.filmTitle}</h3>
                  <p className="text-gray-500 text-base mb-4 flex items-center"><MapPin className="w-4 h-4 mr-2" /> {s.venue}, {s.city}</p>
                  <div className="flex items-center text-gray-800 font-medium text-sm bg-gray-100 inline-block px-3 py-1 rounded-sm">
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

                <div className="w-full lg:w-56 flex flex-col items-end gap-3">
                   <div className="text-right w-full flex justify-between items-center bg-gray-50 p-2 rounded-sm border border-gray-100">
                     <span className="text-xs text-gray-500 uppercase tracking-wide">Seats</span>
                     <select 
                        disabled={isSoldOut}
                        value={seatSelection[s._id] || 1}
                        onChange={(e) => setSeatSelection(prev => ({...prev, [s._id]: parseInt(e.target.value)}))}
                        className="bg-white border border-gray-200 outline-none rounded-sm px-2 py-1 text-sm font-medium"
                     >
                        {Array.from({length: Math.min(10, seatsLeft)}, (_, i) => i + 1).map(num => (
                          <option key={num} value={num}>{num}</option>
                        ))}
                     </select>
                   </div>
                   <div className="text-right w-full flex justify-between items-center">
                     <span className="text-xs text-gray-500 uppercase tracking-wide">Total</span>
                     <span className="text-xl font-serif text-cinema-accent font-bold">₹{s.price * (seatSelection[s._id] || 1)}</span>
                   </div>
                   <button 
                      onClick={() => handleBook(s)}
                      disabled={isSoldOut || !!loadingBooking}
                      className={`w-full py-3 mt-1 font-bold text-sm transition-colors rounded-sm uppercase tracking-wider flex items-center justify-center gap-2 ${isSoldOut ? 'bg-gray-300 text-gray-500 cursor-not-allowed' : 'bg-cinema-accent text-white hover:bg-cinema-700 shadow-lg'}`}
                   >
                      {isLoading ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Processing...</span>
                        </>
                      ) : (
                        <span>{isSoldOut ? 'Sold Out' : 'Book Tickets'}</span>
                      )}
                   </button>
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
             className="bg-cinema-accent text-white font-bold px-10 py-4 hover:bg-cinema-700 transition-colors uppercase tracking-widest text-sm shadow-md"
           >
             Apply to Host
           </button>
        </div>

      </div>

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