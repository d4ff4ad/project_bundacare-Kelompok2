import React from 'react';
import AuthenticatedLayout from '@/layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { History, HeartPulse, ChevronRight, Calendar, User as UserIcon, Download } from 'lucide-react';
import { motion } from 'framer-motion';
import EmptyState from '@/components/shared/EmptyState';
import TablePagination from '@/components/shared/TablePagination';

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
    const [currentPage, setCurrentPage] = React.useState(1);
    const [perPage, setPerPage] = React.useState(10);
    const [startDate, setStartDate] = React.useState('');
    const [endDate, setEndDate] = React.useState('');

    // Filter history based on dates
    const filteredHistory = React.useMemo(() => {
        return history.filter(item => {
            const dateStr = item.tanggal_konsultasi || item.created_at;
            if (!dateStr) return true;

            const itemDate = new Date(dateStr);
            itemDate.setHours(0, 0, 0, 0);

            if (startDate) {
                const start = new Date(startDate);
                start.setHours(0, 0, 0, 0);
                if (itemDate < start) return false;
            }

            if (endDate) {
                const end = new Date(endDate);
                end.setHours(0, 0, 0, 0);
                if (itemDate > end) return false;
            }

            return true;
        });
    }, [history, startDate, endDate]);

    const totalPages = Math.ceil(filteredHistory.length / perPage);
    const activePage = Math.min(currentPage, Math.max(1, totalPages));
    const paginatedHistory = filteredHistory.slice((activePage - 1) * perPage, activePage * perPage);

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

                {/* Filter & Export Action Bar */}
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 p-5 rounded-2xl border border-border bg-surface shadow-sm">
                    <div className="flex flex-wrap gap-4 items-center flex-1">
                        <div className="space-y-1">
                            <label className="block text-[10px] font-bold text-text-secondary uppercase tracking-wider">
                                Dari Tanggal
                            </label>
                            <input
                                type="date"
                                value={startDate}
                                onChange={e => {
                                    setStartDate(e.target.value);
                                    setCurrentPage(1);
                                }}
                                className="rounded-xl border border-border px-3 py-2 text-xs focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary font-poppins text-text-primary bg-surface cursor-pointer"
                            />
                        </div>
                        <div className="space-y-1">
                            <label className="block text-[10px] font-bold text-text-secondary uppercase tracking-wider">
                                Sampai Tanggal
                            </label>
                            <input
                                type="date"
                                value={endDate}
                                onChange={e => {
                                    setEndDate(e.target.value);
                                    setCurrentPage(1);
                                }}
                                className="rounded-xl border border-border px-3 py-2 text-xs focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary font-poppins text-text-primary bg-surface cursor-pointer"
                            />
                        </div>
                        {(startDate || endDate) && (
                            <button
                                onClick={() => {
                                    setStartDate('');
                                    setEndDate('');
                                    setCurrentPage(1);
                                }}
                                className="text-xs text-red-500 hover:text-red-700 font-semibold self-end mb-2.5 transition-colors"
                            >
                                Reset Filter
                            </button>
                        )}
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2 shrink-0 self-start sm:self-auto w-full sm:w-auto">
                        <a
                            href={route('admin.history.export', { start_date: startDate, end_date: endDate })}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-poppins font-semibold text-xs shadow-sm hover:shadow transition-all w-full sm:w-auto"
                        >
                            <Download className="w-4 h-4" />
                            Export CSV
                        </a>
                        <a
                            href={route('admin.history.print', { start_date: startDate, end_date: endDate })}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-white font-poppins font-semibold text-xs shadow-sm hover:shadow transition-all w-full sm:w-auto"
                        >
                            <HeartPulse className="w-4 h-4" />
                            Cetak PDF
                        </a>
                    </div>
                </div>

                {filteredHistory.length === 0 ? (
                    <EmptyState
                        title={history.length === 0 ? "Belum Ada Riwayat Konsultasi" : "Tidak Ada Riwayat Cocok"}
                        description={history.length === 0 
                            ? "Belum ada pengguna (Bunda) yang melakukan skrining di sistem." 
                            : "Tidak ditemukan riwayat konsultasi pada rentang tanggal yang dipilih."}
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
                                    {paginatedHistory.map((consult) => (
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
                        <TablePagination
                            currentPage={activePage}
                            totalPages={totalPages}
                            perPage={perPage}
                            totalItems={filteredHistory.length}
                            onPageChange={setCurrentPage}
                            onPerPageChange={(val) => {
                                setPerPage(val);
                                setCurrentPage(1);
                            }}
                        />
                    </div>
                )}
            </div>
        </AuthenticatedLayout>
    );
}
