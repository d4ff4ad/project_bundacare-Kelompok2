import React, { PropsWithChildren, ReactNode } from 'react';
import { usePage, Link } from '@inertiajs/react';
import { Home, HeartPulse, History, BookOpen, Shield, ClipboardList, Settings, User as UserIcon } from 'lucide-react';
import AppHeader from '@/components/shared/AppHeader';
import MobileBottomNavigation from '@/components/shared/MobileBottomNavigation';
import { cn } from '@/lib/utils';

export default function AuthenticatedLayout({
    header,
    children,
}: PropsWithChildren<{ header?: ReactNode }>) {
    const { auth } = usePage().props as any;
    const user = auth?.user;
    const isAdmin = user?.role === 'admin';

    // Sidebar menus
    const userMenus = [
        {
            name: 'Beranda',
            icon: Home,
            url: route('dashboard'),
            active: route().current('dashboard')
        },
        {
            name: 'Konsultasi CF',
            icon: HeartPulse,
            url: route('consultation.index'),
            active: route().current('consultation.*') && !route().current('consultation.history')
        },
        {
            name: 'Edukasi Penyakit',
            icon: BookOpen,
            url: route('diseases.index'),
            active: route().current('diseases.*')
        },
        {
            name: 'Riwayat Konsultasi',
            icon: History,
            url: route('consultation.history'),
            active: route().current('consultation.history')
        }
    ];

    const adminMenus = [
        {
            name: 'Dashboard Admin',
            icon: Shield,
            url: route('admin.dashboard'),
            active: route().current('admin.dashboard')
        },
        {
            name: 'Data Gejala',
            icon: ClipboardList,
            url: route('admin.gejala.index'),
            active: route().current('admin.gejala.*')
        },
        {
            name: 'Data Penyakit',
            icon: ClipboardList,
            url: route('admin.penyakit.index'),
            active: route().current('admin.penyakit.*')
        },
        {
            name: 'Basis Pengetahuan',
            icon: Settings,
            url: route('admin.knowledge.index'),
            active: route().current('admin.knowledge.*')
        }
    ];

    return (
        <div className="min-h-screen bg-background font-sans flex flex-col md:flex-row">
            {/* Sidebar for Desktop */}
            <aside className="hidden md:flex flex-col w-64 fixed inset-y-0 left-0 bg-surface border-r border-border z-30">
                {/* Branding */}
                <div className="flex h-16 items-center px-6 border-b border-border">
                    <Link href={route('dashboard')} className="flex items-center gap-2">
                        <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary">
                            <HeartPulse className="w-5 h-5" />
                        </div>
                        <span className="font-poppins font-bold text-lg tracking-tight text-primary">
                            Bunda<span className="text-text-primary">Care</span>
                        </span>
                    </Link>
                </div>

                {/* Sidebar Navigation */}
                <div className="flex-1 overflow-y-auto p-4 space-y-6">
                    {/* User Menu (Only shown to user role) */}
                    {!isAdmin && (
                        <div>
                            <p className="px-3 text-xs font-semibold text-text-secondary uppercase tracking-wider mb-3">
                                Menu Utama
                            </p>
                            <nav className="space-y-1">
                                {userMenus.map((menu, idx) => {
                                    const Icon = menu.icon;
                                    return (
                                        <Link
                                            key={idx}
                                            href={menu.url}
                                            className={cn(
                                                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium font-poppins transition-all duration-200",
                                                menu.active
                                                    ? "bg-primary/10 text-primary"
                                                    : "text-text-secondary hover:bg-secondary hover:text-primary"
                                            )}
                                        >
                                            <Icon className="w-5 h-5" />
                                            <span>{menu.name}</span>
                                        </Link>
                                    );
                                })}
                            </nav>
                        </div>
                    )}

                    {/* Admin Menu (Only shown to admin role) */}
                    {isAdmin && (
                        <div>
                            <p className="px-3 text-xs font-semibold text-text-secondary uppercase tracking-wider mb-3">
                                Panel Admin
                            </p>
                            <nav className="space-y-1">
                                {adminMenus.map((menu, idx) => {
                                    const Icon = menu.icon;
                                    return (
                                        <Link
                                            key={idx}
                                            href={menu.url}
                                            className={cn(
                                                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium font-poppins transition-all duration-200",
                                                menu.active
                                                    ? "bg-primary/10 text-primary"
                                                    : "text-text-secondary hover:bg-secondary hover:text-primary"
                                            )}
                                        >
                                            <Icon className="w-5 h-5" />
                                            <span>{menu.name}</span>
                                        </Link>
                                    );
                                })}
                            </nav>
                        </div>
                    )}
                </div>

                {/* User Profil Footer */}
                {user && (
                    <div className="border-t border-border p-4 bg-secondary/50">
                        <div className="flex items-center gap-3">
                            <div className="flex items-center justify-center w-9 h-9 rounded-full bg-primary/20 text-primary">
                                <UserIcon className="w-4 h-4" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-xs text-text-secondary font-semibold leading-none mb-1 capitalize">
                                    {user.role}
                                </p>
                                <p className="text-sm font-medium text-text-primary truncate">
                                    {user.name}
                                </p>
                            </div>
                        </div>
                    </div>
                )}
            </aside>

            {/* Main Content Area */}
            <div className="flex-1 md:pl-64 flex flex-col min-h-screen pb-16 md:pb-0">
                {/* Sticky Header */}
                <AppHeader title={header ? String(header) : undefined} />

                {/* Main page content */}
                <main className="flex-grow p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto animate-fade-in">
                    {children}
                </main>
            </div>

            {/* Mobile Bottom Navigation */}
            <MobileBottomNavigation />
        </div>
    );
}
