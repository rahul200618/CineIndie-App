import React, { useState } from 'react';
import { X, Heart, Check, Download } from 'lucide-react';
import { cineApi } from '../services/api';
import { paymentApi } from '../services/paymentService';
import { useAuth, useToast } from '../App';
import { generateReceipt } from '../services/receiptGenerator';

interface DonationModalProps {
  onClose: () => void;
  filmId?: string;
  filmTitle?: string;
  directorName?: string;
}

const DonationModal: React.FC<DonationModalProps> = ({ onClose, filmId, filmTitle, directorName }) => {
  const [amount, setAmount] = useState(500);
  const [message, setMessage] = useState('');
  const [step, setStep] = useState<'amount' | 'payment' | 'success'>('amount');
  const [loading, setLoading] = useState(false);
  const [transactionId, setTransactionId] = useState('');
  const { user } = useAuth();
  const { showToast } = useToast();

  const handleDonate = async () => {
    setLoading(true);
    try {
      // Phase 4: Real Razorpay Payment with user info
      const paymentResponse = await paymentApi.processDonation(filmId || 'general', amount, message, {
        name: user?.displayName || user?.email?.split('@')[0],
        email: user?.email || undefined
      });
      
      const newTxId = paymentResponse.razorpay_payment_id || `txn_${Date.now()}`;
      setTransactionId(newTxId);
      
      // Phase 1: Real Database Persistence
      await cineApi.users.recordDonation?.(user?._id || 'anonymous', {
        filmId: filmId || 'general',
        filmTitle: filmTitle || 'General Support',
        amount,
        message,
        currency: 'INR',
        timestamp: new Date().toISOString(),
        transactionId: newTxId
      });
      
      // Trigger Email Receipt via backend
      if (user?.email) {
          await cineApi.emails.sendDonation(user.email, user.name || user.displayName || 'Cinema Lover', amount);
      }
      
      console.log("💎 Donation recorded successfully for user:", user?._id || 'anonymous');
      setStep('success');
    } catch (err: any) {
      if (err.message === "Payment cancelled by user") {
        // Soft error for cancellation
        return;
      }
      console.error(err);
      showToast("Payment failed. Please try again.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadReceipt = () => {
    generateReceipt({
      transactionId: transactionId || `txn_${Date.now()}`,
      date: new Date().toISOString(),
      amount: amount,
      currency: 'INR',
      name: user?.name || user?.displayName || user?.email?.split('@')[0] || 'Anonymous Donor',
      email: user?.email || '',
      description: isSpecificDonation ? `Donation for ${filmTitle}` : 'General Donation to Indie Cinema',
      isTaxDeductible: true // Marking it as tax deductible
    });
  };

  const isSpecificDonation = !!filmTitle;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-cinema-900 text-cinema-text w-full max-w-md rounded-sm overflow-hidden shadow-2xl border border-cinema-800 relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-cinema-muted hover:text-white z-10">
          <X className="w-5 h-5" />
        </button>

        {step === 'amount' && (
           <div className="p-8">
             <div className="flex justify-center mb-6">
               <div className="w-12 h-12 bg-cinema-800 rounded-full flex items-center justify-center text-cinema-accent">
                 <Heart className="w-6 h-6 fill-current" />
               </div>
             </div>
             
             <h3 className="text-2xl font-serif text-center mb-2 text-white">
               {isSpecificDonation ? `Support ${filmTitle}` : 'Support Indie Cinema'}
             </h3>
             
             <p className="text-cinema-muted text-center text-sm mb-8">
               {isSpecificDonation && directorName 
                 ? `Directly support ${directorName} and their future projects.`
                 : 'Your contribution helps us keep independent films free and accessible.'}
             </p>
             
             <div className="grid grid-cols-3 gap-3 mb-6">
               {[100, 500, 1000, 2500].map(val => (
                 <button 
                   key={val}
                   onClick={() => setAmount(val)}
                   className={`py-3 text-sm font-semibold border rounded-sm transition-all ${amount === val ? 'bg-cinema-accent text-cinema-950 border-cinema-accent shadow-md' : 'border-cinema-700 text-cinema-muted hover:border-cinema-500 hover:text-white'}`}
                 >
                   ₹{val}
                 </button>
               ))}
             </div>
             
             <div className="mb-6 relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-cinema-muted">₹</span>
                  <input 
                    type="number" 
                    value={amount}
                    onChange={(e) => setAmount(Number(e.target.value))}
                    className="w-full pl-8 pr-4 py-3 bg-cinema-950 border border-cinema-800 rounded-sm focus:outline-none focus:border-cinema-accent text-sm font-semibold text-white placeholder-cinema-700"
                    placeholder="Custom Amount"
                  />
             </div>

             <textarea
               placeholder="Leave a message (optional)"
               value={message}
               onChange={(e) => setMessage(e.target.value)}
               className="w-full bg-cinema-950 border border-cinema-800 rounded-sm p-3 text-sm mb-6 focus:outline-none focus:border-cinema-accent resize-none h-24 text-white placeholder-cinema-700"
             />

             <button 
               onClick={() => setStep('payment')}
               className="w-full py-3 bg-cinema-accent text-cinema-950 font-bold rounded-sm hover:bg-white transition-colors"
             >
               Continue
             </button>
           </div>
        )}

        {step === 'payment' && (
           <div className="p-8">
             <h3 className="text-xl font-serif mb-6 text-white text-center">Checkout</h3>
             
             <div className="bg-cinema-950 p-4 mb-8 rounded border border-cinema-800">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-cinema-muted">Donation Amount</span>
                  <span className="font-bold text-white">₹{amount}</span>
                </div>
                {isSpecificDonation && (
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-cinema-muted">Recipient</span>
                    <span className="font-bold text-white text-right truncate w-32">{directorName || filmTitle}</span>
                  </div>
                )}
                <div className="border-t border-cinema-800 my-2 pt-2 flex justify-between font-bold text-cinema-accent">
                   <span>Total Payable</span>
                   <span>₹{amount}</span>
                </div>
             </div>
             
             <div className="space-y-4 mb-8">
                <div className="flex items-center gap-3 p-4 bg-cinema-800/50 border border-cinema-700 rounded-sm">
                   <div className="bg-white/10 p-2 rounded">
                      <img src="https://razorpay.com/favicon.png" alt="Razorpay" className="w-5 h-5"  referrerPolicy="no-referrer" />
                   </div>
                   <div>
                      <p className="text-xs font-bold text-white">Secure Razorpay Checkout</p>
                      <p className="text-[10px] text-cinema-muted uppercase tracking-widest">Cards, UPI, Netbanking</p>
                   </div>
                </div>
             </div>

             <button 
               onClick={handleDonate}
               disabled={loading}
               className="w-full py-4 bg-cinema-accent text-cinema-950 font-bold rounded-sm hover:bg-white shadow-lg shadow-cinema-accent/10 transition-all flex justify-center items-center gap-2"
             >
               {loading ? (
                 <>
                   <div className="w-5 h-5 border-2 border-cinema-950 border-t-transparent rounded-full animate-spin"></div>
                   <span>Securing Connection...</span>
                 </>
               ) : (
                 <>
                   <span>Complete Payment</span>
                 </>
               )}
             </button>
             
             {!loading && (
               <button onClick={() => setStep('amount')} className="w-full mt-4 text-sm text-cinema-muted hover:text-white transition-colors">
                 Back to Amount
               </button>
             )}

             <p className="mt-8 text-[10px] text-center text-cinema-muted flex items-center justify-center gap-1 opacity-50">
               <span className="w-1 h-1 bg-green-500 rounded-full animate-pulse"></span>
               Encrypted by SSL
             </p>
           </div>
        )}

        {step === 'success' && (
          <div className="p-8 text-center">
             <div className="w-16 h-16 bg-green-900/30 rounded-full flex items-center justify-center text-green-500 mx-auto mb-6 border border-green-900">
                 <Check className="w-8 h-8" />
             </div>
             <h3 className="text-2xl font-serif mb-2 text-white">Thank You!</h3>
             <p className="text-cinema-muted mb-8">
               {isSpecificDonation 
                 ? `Your support means the world to ${directorName || 'the team'}.`
                 : 'Your donation has been received. We truly appreciate your support for independent cinema.'}
             </p>
             <button 
               onClick={handleDownloadReceipt} 
               className="w-full py-3 bg-cinema-800 text-white font-bold rounded-sm hover:bg-cinema-700 transition-colors mb-3 flex items-center justify-center gap-2 border border-cinema-700"
             >
               <Download className="w-4 h-4" /> Download Tax Receipt
             </button>
             <button onClick={onClose} className="w-full py-3 bg-cinema-text text-cinema-950 font-bold rounded-sm hover:bg-white transition-colors">Close</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default DonationModal;