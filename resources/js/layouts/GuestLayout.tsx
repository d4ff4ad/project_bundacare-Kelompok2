import React from 'react';
import { Link } from '@inertiajs/react';
import { PropsWithChildren } from 'react';
import AppLogo from '@/components/shared/AppLogo';

export default function GuestLayout({ children }: PropsWithChildren) {
    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-8 sm:px-6 lg:px-8">
            {/* Header/Logo container */}
            <div className="mb-8 text-center animate-fade-in">
                <Link href="/" className="inline-block transform hover:scale-105 transition-transform duration-200">
                    <AppLogo iconClassName="w-12 h-12" textClassName="text-2xl" />
                </Link>
                <p className="mt-2 text-sm text-text-secondary font-poppins">
                    Sistem Pakar Diagnosis Awal Penyakit Kehamilan
                </p>
            </div>

            {/* Content card */}
            <div className="w-full max-w-md min-w-0 overflow-hidden rounded-3xl border border-border bg-surface p-6 sm:p-8 shadow-sm sm:shadow-md animate-slide-up">
                {children}
            </div>
        </div>
    );
}
