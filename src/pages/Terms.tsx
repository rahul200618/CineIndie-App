import React from 'react';
import { FileText } from 'lucide-react';
import SEO from '../components/SEO';

const Terms = () => {
    return (
        <div className="min-h-screen bg-cinema-950 pt-32 pb-24 px-6">
            <SEO title="Terms of Service | CineIndie" description="Terms of service and user agreements." />
            
            <div className="max-w-3xl mx-auto text-cinema-text">
                <div className="flex items-center mb-8">
                    <FileText className="w-8 h-8 text-cinema-accent mr-4" />
                    <h1 className="text-4xl font-display">Terms of Service</h1>
                </div>
                
                <div className="space-y-8 text-cinema-muted leading-relaxed">
                    <section>
                        <h2 className="text-xl font-serif text-white mb-4">1. Acceptance of Terms</h2>
                        <p>By accessing or using CineIndie, you agree to be bound by these Terms of Service. If you do not agree to all terms and conditions, you must not use our platform.</p>
                    </section>
                    
                    <section>
                        <h2 className="text-xl font-serif text-white mb-4">2. User Accounts</h2>
                        <p>You must provide accurate information when creating an account. You are responsible for safeguarding your account credentials and for any activities or actions under your account.</p>
                    </section>
                    
                    <section>
                        <h2 className="text-xl font-serif text-white mb-4">3. Content Submissions</h2>
                        <p>By submitting films or reviews, you grant CineIndie a non-exclusive license to display, distribute, and promote your content. You confirm that you own or have necessary licenses for any submitted content.</p>
                    </section>
                    
                    <section>
                        <h2 className="text-xl font-serif text-white mb-4">4. Prohibited Conduct</h2>
                        <p>Users may not scrape data, attempt to bypass security measures, engage in copyright infringement, or use the platform for any illegal activities.</p>
                    </section>
                </div>
            </div>
        </div>
    );
};

export default Terms;
