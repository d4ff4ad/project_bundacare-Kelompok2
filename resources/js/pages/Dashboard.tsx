import React from 'react';
import AuthenticatedLayout from '@/layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { HeartPulse, History, BookOpen, ChevronRight, User as UserIcon, Calendar, Sun, Moon } from 'lucide-react';
import { motion } from 'framer-motion';
import DashboardCard from '@/components/shared/DashboardCard';
import EmptyState from '@/components/shared/EmptyState';

interface RecentConsultation {
    id: number;
    tanggal: string;
    hasil: string;
    cf: number;
}

interface DashboardProps {
    stats: {
        total_consultations: number;
        last_consultation: RecentConsultation | null;
        recent_history: RecentConsultation[];
    };
    auth: {
        user: {
            name: string;
            role: string;
        };
    };
}

export default function Dashboard({ stats, auth }: DashboardProps) {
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

    const containerVariants = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1
            }
        }
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 20 },
        show: { opacity: 1, y: 0 }
    };

    return (
        <AuthenticatedLayout
            header="Beranda"
        >
            <Head title="Beranda - BundaCare" />

            <div className="space-y-8">
                {/* Welcoming Greeting Card */}
                <motion.div 
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.4 }}
                    className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-primary to-primary-hover p-6 sm:p-8 text-white shadow-md"
                >
                    <div className="absolute -right-8 -top-8 w-40 h-40 rounded-full bg-white/10 blur-2xl" />
                    <div className="absolute -left-12 -bottom-12 w-48 h-48 rounded-full bg-white/5 blur-3xl" />
                    
                    {/* Dark Mode Toggle Button */}
                    <button
                        onClick={toggleDarkMode}
                        className="absolute top-4 right-4 sm:top-6 sm:right-6 z-20 p-2.5 rounded-full bg-white/15 hover:bg-white/25 text-white backdrop-blur-sm transition-all duration-300 hover:scale-110 flex items-center justify-center border border-white/10 shadow-sm focus:outline-none focus:ring-2 focus:ring-white/50"
                        title={isDarkMode ? "Aktifkan Mode Terang" : "Aktifkan Mode Gelap"}
                    >
                        {isDarkMode ? <Sun className="w-5 h-5 text-amber-300 fill-amber-300" /> : <Moon className="w-5 h-5 text-white" />}
                    </button>

                    <div className="relative z-10 max-w-xl">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 text-xs font-semibold uppercase tracking-wider mb-4">
                            Kesehatan Kehamilan Bunda
                        </span>
                        <h2 className="font-poppins font-bold text-2xl sm:text-3xl leading-tight">
                            Halo Bunda {user ? user.name.split(' ')[0] : ''} 👋
                        </h2>
                        <p className="mt-2 text-sm sm:text-base text-white/90 font-light leading-relaxed">
                            Selamat datang di BundaCare. Lakukan skrining awal secara berkala untuk mendeteksi dini potensi gangguan kesehatan selama masa kehamilan Anda.
                        </p>
                    </div>
                </motion.div>

                {/* Quick Actions Grid */}
                <div className="space-y-4">
                    <h3 className="font-poppins font-semibold text-lg text-text-primary">
                        Layanan Skrining & Edukasi
                    </h3>
                    
                    <motion.div 
                        variants={containerVariants}
                        initial="hidden"
                        animate="show"
                        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
                    >
                        {/* Start Screening */}
                        <motion.div variants={itemVariants}>
                            <Link href={route('consultation.index')} className="block h-full">
                                <DashboardCard
                                    title="Mulai Konsultasi"
                                    description="Lakukan skrining awal gejala penyakit kehamilan menggunakan metode Certainty Factor."
                                    icon={<HeartPulse className="w-6 h-6" />}
                                    className="h-full hover:border-primary/50"
                                />
                            </Link>
                        </motion.div>

                        {/* Read Diseases Info */}
                        <motion.div variants={itemVariants}>
                            <Link href={route('diseases.index')} className="block h-full">
                                <DashboardCard
                                    title="Informasi Penyakit"
                                    description="Pelajari pengertian, gejala, pencegahan, dan solusi penanganan dini penyakit kehamilan."
                                    icon={<BookOpen className="w-6 h-6" />}
                                    className="h-full hover:border-primary/50"
                                />
                            </Link>
                        </motion.div>

                        {/* View Screening History */}
                        <motion.div variants={itemVariants}>
                            <Link href={route('consultation.history')} className="block h-full">
                                <DashboardCard
                                    title="Riwayat Konsultasi"
                                    description="Lihat kembali hasil diagnosis skrining serta rekomendasi penanganan medis sebelumnya."
                                    icon={<History className="w-6 h-6" />}
                                    className="h-full hover:border-primary/50"
                                />
                            </Link>
                        </motion.div>
                    </motion.div>
                </div>

                {/* History Section */}
                <div className="space-y-4">
                    <div className="flex items-center justify-between">
                        <h3 className="font-poppins font-semibold text-lg text-text-primary">
                            Konsultasi Terkini
                        </h3>
                        {stats.recent_history.length > 0 && (
                            <Link 
                                href={route('consultation.history')} 
                                className="flex items-center gap-1 text-sm font-medium text-primary hover:text-primary-hover transition-colors"
                            >
                                <span>Lihat Semua</span>
                                <ChevronRight className="w-4 h-4" />
                            </Link>
                        )}
                    </div>

                    <motion.div 
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                    >
                        {stats.recent_history.length === 0 ? (
                            <EmptyState
                                title="Belum Ada Riwayat Konsultasi"
                                description="Bunda belum pernah melakukan konsultasi skrining kesehatan kehamilan. Mulai konsultasi pertama sekarang."
                                action={
                                    <Link 
                                        href={route('consultation.index')}
                                        className="inline-flex items-center justify-center px-6 py-3 rounded-full bg-primary font-poppins font-medium text-white hover:bg-primary-hover transition-all shadow-sm hover:shadow-md"
                                    >
                                        <HeartPulse className="w-4 h-4 mr-2" />
                                        Mulai Skrining Sekarang
                                    </Link>
                                }
                            />
                        ) : (
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                {stats.recent_history.map((consult, idx) => (
                                    <Link 
                                        key={idx} 
                                        href={route('consultation.show', { id: consult.id })}
                                        className="block group"
                                    >
                                        <div className="overflow-hidden rounded-2xl border border-border bg-surface p-5 hover:border-primary/30 shadow-sm transition-all group-hover:-y-1">
                                            <div className="flex items-center justify-between mb-4">
                                                <div className="flex items-center gap-2 text-xs text-text-secondary">
                                                    <Calendar className="w-4 h-4" />
                                                    <span>{consult.tanggal.split(' ')[0]}</span>
                                                </div>
                                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-primary/10 text-primary">
                                                    {(consult.cf * 100).toFixed(0)}% Match
                                                </span>
                                            </div>
                                            
                                            <h4 className="font-poppins font-semibold text-text-primary text-base group-hover:text-primary transition-colors leading-tight mb-2">
                                                {consult.hasil}
                                            </h4>
                                            
                                            <p className="text-xs text-text-secondary line-clamp-2 leading-normal mb-4">
                                                Klik untuk melihat detail jawaban gejala, persentase risiko, dan rekomendasi penanganan dokter.
                                            </p>

                                            <div className="flex items-center justify-end text-xs font-semibold text-primary group-hover:translate-x-1 transition-transform">
                                                <span>Lihat Detail</span>
                                                <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
                                            </div>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        )}
                    </motion.div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
