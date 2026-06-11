import React from 'react';
import AuthenticatedLayout from '@/layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { History, HeartPulse, ChevronRight, Calendar, User as UserIcon } from 'lucide-react';
import { motion } from 'framer-motion';
import EmptyState from '@/components/shared/EmptyState';

interface User {
    id: number;
    name: string;
    email: string;
}

interface Consultation {
    id: number;
    tanggal_konsultasi: string;
    hasil_utama: string;
    cf_hasil: number;
    user: User | null;
    created_at: string;
}

interface IndexProps {
    history: Consultation[];
}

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

const getCfBadgeColor = (cf: number) => {
    if (cf >= 0.8) return 'bg-red-50 text-red-600 border-red-200';
    if (cf >= 0.5) return 'bg-amber-50 text-amber-600 border-amber-200';
    return 'bg-emerald-50 text-emerald-600 border-emerald-200';
};

export default function Index({ history }: IndexProps) {
    return (
        <AuthenticatedLayout header="Log Riwayat Konsultasi">
            <Head title="Riwayat Konsultasi Pengguna - Admin BundaCare" />

            <div className="space-y-6 max-w-5xl mx-auto py-2">
                <div className="space-y-2">
                    <h2 className="font-poppins font-bold text-xl sm:text-2xl text-text-primary flex items-center gap-2">
                        <History className="w-6 h-6 text-primary" />
                        Log Riwayat Konsultasi Pengguna
                    </h2>
                    <p className="text-sm text-text-secondary leading-relaxed font-light">
                        Pantau seluruh log data aktivitas kuesioner diagnosis Certainty Factor yang telah dilakukan oleh seluruh ibu hamil terdaftar di aplikasi BundaCare.
                    </p>
                </div>

                {history.length === 0 ? (
                    <EmptyState
                        title="Belum Ada Riwayat Konsultasi"
                        description="Belum ada pengguna (Bunda) yang melakukan skrining di sistem."
                    />
                ) : (
                    <div className="rounded-2xl border border-border bg-surface overflow-hidden shadow-sm">
                        <div className="overflow-x-auto">
                            <table className="w-full border-collapse text-left text-sm">
                                <thead>
                                    <tr className="bg-secondary/40 border-b border-border font-poppins font-semibold text-text-primary">
                                        <th className="p-4 w-44">Tanggal Sesi</th>
                                        <th className="p-4">Identitas Bunda</th>
                                        <th className="p-4">Hasil Diagnosis</th>
                                        <th className="p-4 text-center">Tingkat Match</th>
                                        <th className="p-4 w-32 text-center">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border">
                                    {history.map((consult) => (
                                        <tr key={consult.id} className="hover:bg-secondary/10 transition-colors">
                                            <td className="p-4 text-text-secondary text-xs">
                                                <div className="flex items-center gap-1.5">
                                                    <Calendar className="w-3.5 h-3.5" />
                                                    <span>{formatDate(consult.tanggal_konsultasi || consult.created_at)}</span>
                                                </div>
                                            </td>
                                            <td className="p-4">
                                                <div className="flex items-center gap-2">
                                                    <div className="flex items-center justify-center w-7 h-7 rounded-full bg-primary/10 text-primary">
                                                        <UserIcon className="w-3.5 h-3.5" />
                                                    </div>
                                                    <div>
                                                        <div className="font-bold text-text-primary leading-none mb-1">
                                                            {consult.user ? consult.user.name : 'Bunda Umum (Guest)'}
                                                        </div>
                                                        <span className="text-xs text-text-secondary">
                                                            {consult.user ? consult.user.email : 'Guest Session'}
                                                        </span>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="p-4 text-text-primary font-medium">
                                                {consult.hasil_utama}
                                            </td>
                                            <td className="p-4 text-center">
                                                <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getCfBadgeColor(consult.cf_hasil)}`}>
                                                    {(consult.cf_hasil * 100).toFixed(1)}%
                                                </span>
                                            </td>
                                            <td className="p-4 text-center">
                                                <Link
                                                    href={route('admin.history.show', { id: consult.id })}
                                                    className="inline-flex items-center gap-0.5 text-xs font-semibold text-primary hover:text-primary-hover"
                                                >
                                                    <span>Detail</span>
                                                    <ChevronRight className="w-4 h-4" />
                                                </Link>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>
        </AuthenticatedLayout>
    );
}
