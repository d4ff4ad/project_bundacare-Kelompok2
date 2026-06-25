import React from 'react';
import { usePage, Link } from '@inertiajs/react';
import { LogOut, User as UserIcon, Sun, Moon } from 'lucide-react';
import AppLogo from './AppLogo';

interface AppHeaderProps {
    title?: string;
}

export default function AppHeader({ title }: AppHeaderProps) {
    const { auth } = usePage().props as any;
    const user = auth?.user;

    const [isDarkMode, setIsDarkMode] = React.useState(() => {
        if (typeof window !== 'undefined') {
            return document.documentElement.classList.contains('dark');
        }
        return false;
    });

    React.useEffect(() => {
        const handleThemeChange = () => {
            setIsDarkMode(document.documentElement.classList.contains('dark'));
        };
        window.addEventListener('theme-change', handleThemeChange);
        return () => window.removeEventListener('theme-change', handleThemeChange);
    }, []);

    const toggleDarkMode = () => {
        if (isDarkMode) {
            document.documentElement.classList.remove('dark');
            localStorage.setItem('theme', 'light');
            setIsDarkMode(false);
        } else {
            document.documentElement.classList.add('dark');
            localStorage.setItem('theme', 'dark');
            setIsDarkMode(true);
        }
        window.dispatchEvent(new Event('theme-change'));
    };

    return (
        <header className="sticky top-0 z-40 w-full border-b border-border bg-surface/85 backdrop-blur-md">
            <div className="flex h-16 items-center justify-between px-4 sm:px-6">
                <div className="flex items-center gap-4">
                    <Link href={route('dashboard')}>
                        <AppLogo />
                    </Link>
                    {title && (
                        <>
                            <span className="text-border">|</span>
                            <h1 className="font-poppins font-semibold text-lg text-text-primary hidden sm:block">
                                {title}
                            </h1>
                        </>
                    )}
                </div>

                <div className="flex items-center gap-2">
                    <button 
                        onClick={toggleDarkMode}
                        className="p-2 text-text-secondary hover:text-primary transition-colors rounded-full hover:bg-secondary"
                        title={isDarkMode ? "Aktifkan Mode Terang" : "Aktifkan Mode Gelap"}
                    >
                        {isDarkMode ? <Sun className="w-5 h-5 text-amber-500" /> : <Moon className="w-5 h-5" />}
                    </button>

                    {user && (
                        <div className="flex items-center gap-2 border-l border-border pl-3">
                            <div className="hidden md:flex flex-col text-right">
                                <span className="text-sm font-medium text-text-primary leading-none">{user.name}</span>
                                <span className="text-xs text-text-secondary capitalize">{user.role}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <Link 
                                    href={route('profile.edit')} 
                                    className="flex items-center justify-center w-8 h-8 rounded-full bg-secondary text-primary hover:bg-primary/20 transition-all"
                                    title="Edit Profil"
                                >
                                    <UserIcon className="w-4 h-4" />
                                </Link>
                                <Link
                                    method="post"
                                    href={route('logout')}
                                    as="button"
                                    className="flex items-center justify-center w-8 h-8 rounded-full bg-red-50 text-red-500 hover:bg-red-100 transition-all"
                                    title="Keluar"
                                >
                                    <LogOut className="w-4 h-4" />
                                </Link>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
}
