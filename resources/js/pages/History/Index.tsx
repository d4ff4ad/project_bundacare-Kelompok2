import React from 'react';
import AuthenticatedLayout from '@/layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { History, HeartPulse, ChevronRight, Calendar, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';
import EmptyState from '@/components/shared/EmptyState';

interface Consultation {
    id: number;
    tanggal_konsultasi: string;
    hasil_utama: string;
    cf_hasil: number;
    created_at: string;
}

interface IndexProps {
    history: Consultation[];
}

const getCfBadgeColor = (cf: number) => {
    if (cf >= 0.8) return 'bg-red-50 text-red-600 border-red-200';
    if (cf >= 0.5) return 'bg-amber-50 text-amber-600 border-amber-200';
    return 'bg-emerald-50 text-emerald-600 border-emerald-200';
};

const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
};

export default function Index({ history }: IndexProps) {
    const container = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: {
                staggerChildren: 0.08
            }
        }
    };

    const item = {
        hidden: { opacity: 0, y: 15 },
        show: { opacity: 1, y: 0 }
    };

    return (
        <AuthenticatedLayout header="Riwayat Skrining">
            <Head title="Riwayat Konsultasi - BundaCare" />

            <div className="space-y-6 max-w-4xl mx-auto py-2">
                <div className="space-y-2">
                    <h2 className="font-poppins font-bold text-xl sm:text-2xl text-text-primary flex items-center gap-2">
                        <History className="w-6 h-6 text-primary" />
                        Riwayat Diagnosis Kesehatan Kehamilan
                    </h2>
                    <p className="text-sm text-text-secondary leading-relaxed font-light">
                        Pantau riwayat hasil skrining Certainty Factor kehamilan Bunda sebelumnya. Lihat rekomendasi awal dan lakukan konsultasi kembali jika Bunda merasakan adanya gejala baru.
                    </p>
                </div>

                {history.length === 0 ? (
                    <EmptyState
                        title="Belum Ada Riwayat Konsultasi"
                        description="Bunda belum pernah melakukan konsultasi kesehatan di aplikasi BundaCare. Lakukan skrining gejala pertama sekarang."
                        action={
                            <Link 
                                href={route('consultation.index')}
                                className="inline-flex items-center justify-center px-6 py-3 rounded-full bg-primary font-poppins font-medium text-white hover:bg-primary-hover transition-all shadow-sm"
                            >
                                <HeartPulse className="w-4 h-4 mr-2" />
                                Konsultasi Pertama
                            </Link>
                        }
                    />
                ) : (
                    <motion.div 
                        variants={container}
                        initial="hidden"
                        animate="show"
                        className="grid grid-cols-1 md:grid-cols-2 gap-4"
                    >
                        {history.map((consult) => (
                            <motion.div 
                                key={consult.id}
                                variants={item}
                                className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-border bg-surface p-6 shadow-sm hover:shadow-md transition-all duration-300"
                            >
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-1.5 text-xs text-text-secondary">
                                            <Calendar className="w-4 h-4" />
                                            <span>{formatDate(consult.tanggal_konsultasi || consult.created_at)}</span>
                                        </div>
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getCfBadgeColor(consult.cf_hasil)}`}>
                                            {(consult.cf_hasil * 100).toFixed(0)}% Match
                                        </span>
                                    </div>
                                    
                                    <div className="space-y-1">
                                        <span className="text-[10px] text-text-secondary font-medium tracking-wide uppercase">Hasil Skrining Utama</span>
                                        <h3 className="font-poppins font-bold text-lg text-text-primary group-hover:text-primary transition-colors leading-tight">
                                            {consult.hasil_utama}
                                        </h3>
                                    </div>
                                </div>

                                <div className="pt-6 mt-6 border-t border-border/50 flex items-center justify-between">
                                    <span className="inline-flex items-center gap-1.5 text-xs text-text-secondary bg-secondary px-2 py-0.5 rounded-md">
                                        <Sparkles className="w-3.5 h-3.5 text-primary" />
                                        <span>CF Analysis</span>
                                    </span>
                                    <Link
                                        href={route('consultation.show', { id: consult.id })}
                                        className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:text-primary-hover group-hover:translate-x-1 transition-transform"
                                    >
                                        <span>Lihat Detail</span>
                                        <ChevronRight className="w-4 h-4" />
                                    </Link>
                                </div>
                            </motion.div>
                        ))}
                    </motion.div>
                )}
            </div>
        </AuthenticatedLayout>
    );
}
