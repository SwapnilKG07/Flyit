import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../routing/constants';

export const DestinationsSection: React.FC = () => {
    const navigate = useNavigate();
    const handleExplore = () => navigate(ROUTES.SEARCH_FLIGHTS);
    return (
        <section className="py-24 px-margin-mobile md:px-margin-desktop max-w-container-max mx-auto w-full">
            <div className="mb-12">
                <h2 className="text-3xl md:text-4xl font-bold text-primary mb-2">Curated Destinations</h2>
                <p className="text-lg text-on-surface-variant">Explore premium routes handpicked for our elite clientele.</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 auto-rows-[300px]">
                {/* Large Card */}
                <div onClick={handleExplore} className="md:col-span-2 relative rounded-md overflow-hidden group cursor-pointer shadow-sm hover:shadow-md transition-shadow">
                    <div className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105" 
                         style={{ backgroundImage: "url('https://lh3.googleusercontent.com/aida-public/AB6AXuCfYbLU4jpuOCFFMhNwL3L78p8zpD4OdzwQ7oDjPLa5QQqceiPDgMycqjzS_fvsIpEh_AJswBOM881KOfwsJf-JY73wqyOmT2XwkcnLn7rxI1DhyYPyv8ZSzek05rOnNbXnszuNU1KPiS0DL3yUHz0YDITRNjGs727xk0Ul1aYv4aWmVU3WOGsteO5XQ7PeAEiln3cjnKvDjxI4rmmgwHm06E7DasX3Oyjm3NVmJisbId_Ht1QcDaOr')" }}>
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-t from-scrim/90 to-transparent"></div>
                    <div className="absolute bottom-0 left-0 p-8 z-10">
                        <span className="inline-block bg-white/20 backdrop-blur-md text-white text-xs font-semibold px-3 py-1 rounded-full mb-3 border border-white/30 uppercase">Trending</span>
                        <h3 className="text-3xl font-bold text-white mb-1 drop-shadow-md">Maldives</h3>
                        <p className="text-white/90 text-sm drop-shadow-sm">From ₹45,000 • Non-stop available</p>
                    </div>
                </div>

                {/* Small Card 1 */}
                <div onClick={handleExplore} className="relative rounded-md overflow-hidden group cursor-pointer shadow-sm hover:shadow-md transition-shadow">
                    <div className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105" 
                         style={{ backgroundImage: "url('https://lh3.googleusercontent.com/aida-public/AB6AXuDhdl2RNAvqIVMeFs3jGGgs662ABS4arQVgKpEiRe9SY6wZO5J8xAxLYvVQnSihjCZRgoRcFMRCZdeUg8eoWUjlolU1W92sicHMJN9KQSZGvYjUS38xhG2_arSCzLUQnzyYC61wplUlOUzqK5OzHI6oKDXgYHYZd5js3LyaHQpS-k5kGxg1Y5qa1y9hwjPE73kthy5UnVzafEy-hwFfkrF6C3wM9-OoHiPSYrfjTslnIz7WKcxbSNrg')" }}>
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-t from-scrim/90 to-transparent"></div>
                    <div className="absolute bottom-0 left-0 p-6 z-10">
                        <h3 className="text-2xl font-bold text-white mb-1 drop-shadow-md">Zurich</h3>
                        <p className="text-white/90 text-sm drop-shadow-sm">From ₹28,500</p>
                    </div>
                </div>

                {/* Small Card 2 */}
                <div onClick={handleExplore} className="relative rounded-md overflow-hidden group cursor-pointer shadow-sm hover:shadow-md transition-shadow">
                    <div className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105" 
                         style={{ backgroundImage: "url('https://lh3.googleusercontent.com/aida-public/AB6AXuB_fcvYMr5DYsds2EELW4fiJLtcDVoLqyD3rscMRsiUpSdOR7PYfMF6vEOcEqyNqOpIRKQJDFo1Qg3hL6hJUXRAfB3zr1e-lnRwW2W8lxJMB8ovSmpXln0nQ2wO5DPLpswzXalnGmGMlIOKuTeuLAOzwApokqlJpKifxZJewVQcp2l-GCTP3eZQtxuMkvssOPvtAs1LEde27-YfUuQM0y5in-caC2I-_Fpe_bk3yaVWzUeOOZiTRzId')" }}>
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-t from-scrim/90 to-transparent"></div>
                    <div className="absolute bottom-0 left-0 p-6 z-10">
                        <h3 className="text-2xl font-bold text-white mb-1 drop-shadow-md">Dubai</h3>
                        <p className="text-white/90 text-sm drop-shadow-sm">From ₹32,000</p>
                    </div>
                </div>

                {/* Small Card 3 */}
                <div onClick={handleExplore} className="md:col-span-2 relative rounded-md overflow-hidden group cursor-pointer shadow-sm hover:shadow-md transition-shadow">
                    <div className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105" 
                         style={{ backgroundImage: "url('https://lh3.googleusercontent.com/aida-public/AB6AXuBlyoGAJGKtL1wxll0rH5mgplP2td8r7YyG2ZMnsUjjUX9-0-E9lcv7NqzQfFhKofdpBIp1t1CxI7MBau0fjRQJmG7bOPzHJahpsXgyYfWOkA-Uq5JrtL_HPSd-plD13JRBGcfjr9IvNOtGgZwiHzhqbMkhu8Hkw6-1oZ_NSZIE0gIOjCGEb66NZYmrzdTAT6_gXnIo8dW_zSdSuP0OXZLuHRB0_-CSUwXAY6pjmJHCcrI-V4O_Qu5f')" }}>
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-t from-scrim/90 to-transparent"></div>
                    <div className="absolute bottom-0 left-0 p-6 z-10">
                        <h3 className="text-2xl font-bold text-white mb-1 drop-shadow-md">Amalfi Coast</h3>
                        <p className="text-white/90 text-sm drop-shadow-sm">From ₹18,500</p>
                    </div>
                </div>
            </div>
        </section>
    );
};
