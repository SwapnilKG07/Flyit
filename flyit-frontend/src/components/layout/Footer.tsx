import React from 'react';
import { Link } from 'react-router-dom';
import FlyitLogo from '../ui/FlyitLogo';

export const Footer: React.FC = () => {
    return (
        <footer className="w-full bottom-0 bg-surface border-t border-outline-variant mt-auto">
            <div className="flex flex-col md:flex-row justify-between items-center px-4 md:px-margin-desktop py-12 max-w-container-max mx-auto gap-6">
                <div>
                    <FlyitLogo size="md" showTagline={true} />
                </div>
                <div className="flex flex-wrap justify-center gap-6">
                    <Link to="/manage-booking" className="text-sm text-on-surface-variant hover:text-primary transition-colors font-medium">Manage Booking</Link>
                    <a className="text-sm text-on-surface-variant hover:text-primary transition-colors font-medium" href="#">About Us</a>
                    <a className="text-sm text-on-surface-variant hover:text-primary transition-colors font-medium" href="#">Privacy Policy</a>
                    <a className="text-sm text-on-surface-variant hover:text-primary transition-colors font-medium" href="#">Terms of Service</a>
                    <a className="text-sm text-on-surface-variant hover:text-primary transition-colors font-medium" href="#">Cookie Settings</a>
                </div>
                <div className="text-sm text-on-surface-variant font-medium">
                    © {new Date().getFullYear()} FlyIT Premium Aviation. All rights reserved.
                </div>
            </div>
        </footer>
    );
};
