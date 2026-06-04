import React from 'react';
import { Shield } from 'lucide-react';
import SEO from '../components/SEO';

const Privacy = () => {
    return (
        <div className="min-h-screen bg-cinema-950 pt-32 pb-24 px-6">
            <SEO title="Privacy Policy | CineIndie" description="Privacy policy and data handling guidelines." />
            
            <div className="max-w-3xl mx-auto text-cinema-text">
                <div className="flex items-center mb-8">
                    <Shield className="w-8 h-8 text-cinema-accent mr-4" />
                    <h1 className="text-4xl font-display">Privacy Policy</h1>
                </div>
                
                <div className="space-y-8 text-cinema-muted leading-relaxed">
                    <section>
                        <h2 className="text-xl font-serif text-white mb-4">1. Information We Collect</h2>
                        <p>When you create an account, subscribe to our newsletter, or make a donation, we collect personal information such as your name, email address, and transaction history. We also collect usage data to improve our platform through analytics.</p>
                    </section>
                    
                    <section>
                        <h2 className="text-xl font-serif text-white mb-4">2. How We Use Your Information</h2>
                        <p>Your information is used to provide access to our platform, process transactions (including ticket sales and donations), send critical updates (such as receipts and confirmations), and personalize your experience.</p>
                    </section>
                    
                    <section>
                        <h2 className="text-xl font-serif text-white mb-4">3. Data Sharing & Security</h2>
                        <p>We do not sell your personal data. We share information only with trusted third-party service providers (like payment gateways and email services) necessary to operate our platform securely. Our database is protected through robust access controls.</p>
                    </section>
                    
                    <section>
                        <h2 className="text-xl font-serif text-white mb-4">4. Your Rights (GDPR/CCPA)</h2>
                        <p>You have the right to access, update, or delete your personal data. Please contact us to exercise these rights or to manage your cookie preferences.</p>
                    </section>
                </div>
            </div>
        </div>
    );
};

export default Privacy;
