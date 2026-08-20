import React from 'react';
import { Diamond, Rocket, Headphones } from '@gravity-ui/icons';

export const AdvantageSection: React.FC = () => {
    return (
        <section className="bg-surface py-24 border-t border-surface-variant w-full">
            <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop">
                <div className="text-center mb-16">
                    <h2 className="text-3xl md:text-4xl font-bold text-primary mb-4">The FlyIT Advantage</h2>
                    <p className="text-lg text-on-surface-variant max-w-2xl mx-auto">Uncompromising comfort, absolute precision, and an intuitive booking experience.</p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
                    <div className="flex flex-col items-center text-center">
                        <div className="w-16 h-16 rounded-md bg-secondary/10 flex items-center justify-center mb-6 text-secondary">
                            <Diamond width={32} height={32} />
                        </div>
                        <h3 className="text-2xl font-bold text-primary mb-3">Premium Comfort</h3>
                        <p className="text-base text-on-surface-variant">Access exclusively curated flights prioritizing legroom, luxury cabins, and superior in-flight service.</p>
                    </div>
                    
                    <div className="flex flex-col items-center text-center">
                        <div className="w-16 h-16 rounded-md bg-secondary/10 flex items-center justify-center mb-6 text-secondary">
                            <Rocket width={32} height={32} />
                        </div>
                        <h3 className="text-2xl font-bold text-primary mb-3">Frictionless Booking</h3>
                        <p className="text-base text-on-surface-variant">Our streamlined platform ensures your itinerary is secured in moments, not hours. Travel made effortless.</p>
                    </div>
                    
                    <div className="flex flex-col items-center text-center">
                        <div className="w-16 h-16 rounded-md bg-secondary/10 flex items-center justify-center mb-6 text-secondary">
                            <Headphones width={32} height={32} />
                        </div>
                        <h3 className="text-2xl font-bold text-primary mb-3">Concierge Support</h3>
                        <p className="text-base text-on-surface-variant">24/7 access to dedicated travel concierges ready to assist with modifications, upgrades, and bespoke requests.</p>
                    </div>
                </div>
            </div>
        </section>
    );
};
