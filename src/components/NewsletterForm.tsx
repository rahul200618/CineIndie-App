import React, { useState } from 'react';
import { useToast } from '../App';
import { cineApi } from '../services/api';

const NewsletterForm = () => {
    const [email, setEmail] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { showToast } = useToast();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!email) return;

        setIsSubmitting(true);
        try {
            await cineApi.newsletter.subscribe(email);
            showToast("Subscribed to the newsletter!", "success");
            setEmail('');
        } catch (error) {
            console.error(error);
            showToast("Failed to subscribe. Please try again.", "error");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <>
        <style>
            {`
                input:-webkit-autofill,
                input:-webkit-autofill:hover, 
                input:-webkit-autofill:focus, 
                input:-webkit-autofill:active{
                    -webkit-box-shadow: 0 0 0 30px #0a0a0a inset !important;
                    -webkit-text-fill-color: white !important;
                }
            `}
        </style>
        <form onSubmit={handleSubmit} className="flex gap-2">
            <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email address" 
                required
                disabled={isSubmitting}
                className="bg-cinema-900 border border-cinema-800 text-sm p-2 w-full text-white focus:border-cinema-accent outline-none disabled:opacity-50" 
            />
            <button 
                type="submit" 
                disabled={isSubmitting}
                className="bg-cinema-text text-cinema-950 px-4 py-2 text-xs font-bold uppercase hover:bg-white disabled:opacity-50"
            >
                {isSubmitting ? '...' : 'Join'}
            </button>
        </form>
        </>
    );
};

export default NewsletterForm;
