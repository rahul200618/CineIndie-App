import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const CookieBanner = () => {
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const consent = localStorage.getItem('cookie-consent');
        if (!consent) {
            setIsVisible(true);
        }
    }, []);

    const acceptCookies = () => {
        localStorage.setItem('cookie-consent', 'accepted');
        setIsVisible(false);
    };

    if (!isVisible) return null;

    return (
        <div className="fixed bottom-0 left-0 w-full bg-cinema-900 border-t border-cinema-800 p-4 md:p-6 z-[300] flex flex-col md:flex-row justify-between items-center gap-4 text-sm animate-in slide-in-from-bottom-full duration-500 shadow-2xl">
            <div className="text-cinema-muted max-w-4xl">
                <p>
                    We use cookies and similar technologies to provide and maintain our services, 
                    enhance your experience, and gather analytics. By continuing to use our platform, 
                    you agree to our <Link to="/privacy" className="text-cinema-accent hover:underline">Privacy Policy</Link> and{' '} 
                    <Link to="/terms" className="text-cinema-accent hover:underline">Terms of Service</Link>.
                </p>
            </div>
            <div className="flex shrink-0">
                <button 
                    onClick={acceptCookies}
                    className="bg-cinema-text text-cinema-950 px-8 py-3 text-sm font-bold uppercase tracking-widest hover:bg-white transition-colors whitespace-nowrap"
                >
                    Accept & Continue
                </button>
            </div>
        </div>
    );
};

export default CookieBanner;
