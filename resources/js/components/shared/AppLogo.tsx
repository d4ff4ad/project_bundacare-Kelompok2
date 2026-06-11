import React from 'react';
import { HeartPulse } from 'lucide-react';

interface AppLogoProps {
    className?: string;
    iconClassName?: string;
    textClassName?: string;
}

export default function AppLogo({ className = '', iconClassName = '', textClassName = '' }: AppLogoProps) {
    return (
        <div className={`flex items-center gap-2 ${className}`}>
            <div className={`flex items-center justify-center w-9 h-9 rounded-full bg-primary/10 text-primary ${iconClassName}`}>
                <HeartPulse className="w-5 h-5" />
            </div>
            <span className={`font-poppins font-bold text-xl tracking-tight text-primary ${textClassName}`}>
                Bunda<span className="text-text-primary">Care</span>
            </span>
        </div>
    );
}
