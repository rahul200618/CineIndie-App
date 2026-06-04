import React, { useState } from 'react';
import { X, Check, Star, ShieldCheck } from 'lucide-react';
import { useToast } from '../App';

interface Props {
    directorName: string;
    onClose: () => void;
}

const SubscriptionModal: React.FC<Props> = ({ directorName, onClose }) => {
    const [loading, setLoading] = useState(false);
    const { showToast } = useToast();

    const handleSubscribe = () => {
        setLoading(true);
        setTimeout(() => {
            setLoading(false);
            showToast(`Successfully subscribed to ${directorName}!`, "success");
            onClose();
        }, 1500);
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
            <div className="bg-cinema-950 border border-cinema-800 w-full max-w-lg shadow-2xl relative">
                <button 
                    onClick={onClose}
                    className="absolute top-4 right-4 text-cinema-muted hover:text-white"
                >
                    <X className="w-6 h-6" />
                </button>

                <div className="p-8">
                    <div className="flex items-center justify-center w-16 h-16 rounded-full bg-cinema-800/50 border border-cinema-700 mx-auto mb-6">
                        <Star className="w-8 h-8 text-cinema-accent" />
                    </div>
                    
                    <h2 className="text-2xl font-display text-center text-white mb-2">Subscribe to {directorName}</h2>
                    <p className="text-cinema-muted text-center mb-8 text-sm">
                        Support independent filmmaking directly with a monthly subscription.
                    </p>

                    <div className="bg-cinema-900 border border-cinema-800 p-6 rounded-sm mb-8 space-y-4">
                        <div className="flex justify-between items-end border-b border-cinema-800 pb-4 mb-4">
                            <span className="text-lg font-bold text-white">Patron Tier</span>
                            <span className="text-2xl font-serif text-cinema-accent">$5<span className="text-sm text-cinema-muted font-sans">/mo</span></span>
                        </div>
                        
                        <ul className="space-y-3">
                            <li className="flex items-start text-sm text-cinema-muted">
                                <Check className="w-4 h-4 text-cinema-accent mr-3 mt-0.5 shrink-0" />
                                <span>Early access to new releases</span>
                            </li>
                            <li className="flex items-start text-sm text-cinema-muted">
                                <Check className="w-4 h-4 text-cinema-accent mr-3 mt-0.5 shrink-0" />
                                <span>Exclusive Director's Commentaries</span>
                            </li>
                            <li className="flex items-start text-sm text-cinema-muted">
                                <Check className="w-4 h-4 text-cinema-accent mr-3 mt-0.5 shrink-0" />
                                <span>Behind-the-scenes production photos</span>
                            </li>
                        </ul>
                    </div>

                    <button 
                        onClick={handleSubscribe}
                        disabled={loading}
                        className="w-full bg-cinema-text text-cinema-950 font-bold py-4 uppercase tracking-widest text-sm hover:bg-white transition-colors disabled:opacity-50"
                    >
                        {loading ? 'Processing...' : 'Subscribe Now'}
                    </button>
                    
                    <div className="mt-4 flex items-center justify-center text-xs text-cinema-700 gap-2">
                        <ShieldCheck className="w-4 h-4" /> Secure via Stripe
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SubscriptionModal;
