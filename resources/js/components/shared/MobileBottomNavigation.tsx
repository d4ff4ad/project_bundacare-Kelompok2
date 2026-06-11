import React from 'react';
import { Link, usePage } from '@inertiajs/react';
import { Home, HeartPulse, History, BookOpen, Shield, ClipboardList, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function MobileBottomNavigation() {
    const { auth } = usePage().props as any;
    const user = auth?.user;
    const isAdmin = user?.role === 'admin';

    // Menu list based on role
    const menus = isAdmin ? [
        {
            name: 'Dashboard',
            icon: Shield,
            url: route('admin.dashboard'),
            active: route().current('admin.dashboard')
        },
        {
            name: 'Gejala',
            icon: ClipboardList,
            url: route('admin.gejala.index'),
            active: route().current('admin.gejala.*')
        },
        {
            name: 'Penyakit',
            icon: BookOpen,
            url: route('admin.penyakit.index'),
            active: route().current('admin.penyakit.*')
        },
        {
            name: 'Aturan',
            icon: Settings,
            url: route('admin.knowledge.index'),
            active: route().current('admin.knowledge.*')
        }
    ] : [
        {
            name: 'Beranda',
            icon: Home,
            url: route('dashboard'),
            active: route().current('dashboard')
        },
        {
            name: 'Konsultasi',
            icon: HeartPulse,
            url: route('consultation.index'),
            active: route().current('consultation.*')
        },
        {
            name: 'Edukasi',
            icon: BookOpen,
            url: route('diseases.index'),
            active: route().current('diseases.*')
        },
        {
            name: 'Riwayat',
            icon: History,
            url: route('consultation.history'),
            active: route().current('consultation.history')
        }
    ];

    return (
        <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-surface/90 backdrop-blur-md border-t border-border pb-safe-bottom">
            <div className="flex h-16 items-center justify-around px-2">
                {menus.map((menu, index) => {
                     const Icon = menu.icon;
                     return (
                         <Link
                             key={index}
                             href={menu.url}
                             className={cn(
                                 "flex flex-col items-center justify-center flex-1 h-full py-1 text-xs font-poppins font-medium transition-all duration-200",
                                 menu.active 
                                     ? "text-primary scale-105" 
                                     : "text-text-secondary hover:text-primary"
                             )}
                         >
                             <Icon className={cn("w-5 h-5 mb-1", menu.active ? "stroke-[2.5px]" : "stroke-[2px]")} />
                             <span>{menu.name}</span>
                         </Link>
                     );
                })}
            </div>
        </nav>
    );
}
