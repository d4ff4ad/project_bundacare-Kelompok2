import React, { useState } from 'react';
import AuthenticatedLayout from '@/layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, ChevronDown, ChevronUp, Calendar, User as UserIcon, ShieldAlert } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

interface GejalaPivot {
    cf_pakar: number;
}

interface DiseaseGejala {
    id: number;
    kode_gejala: string;
    nama_gejala: string;
    pivot?: GejalaPivot;
}

interface Disease {
    id: number;
    kode_penyakit: string;
    nama_penyakit: string;
    deskripsi: string;
    penyebab: string;
    pencegahan: string;
    solusi: string;
    gejalas?: DiseaseGejala[];
}

interface Diagnosis {
    id: number;
    penyakit_id: number;
    cf_hasil: number;
    ranking: number;
    penyakit: Disease;
}

interface DetailKonsultasi {
    id: number;
    gejala_id: number;
    cf_user: number;
    gejala: { kode_gejala: string; nama_gejala: string };
}

interface User {
    id: number;
    name: string;
    email: string;
}

interface ConsultationDetails {
    id: number;
    tanggal_konsultasi: string;
    hasil_utama: string;
    cf_hasil: number;
    user: User | null;
    detail_konsultasis: DetailKonsultasi[];
    hasil_diagnoses: Diagnosis[];
    created_at: string;
}

interface ShowProps {
    consultation: ConsultationDetails;
}

const getRiskLevel = (cf: number) => {
    if (cf >= 0.8) return { label: 'Tinggi', color: 'text-red-500 bg-red-50 border-red-200' };
    if (cf >= 0.5) return { label: 'Sedang', color: 'text-amber-500 bg-amber-50 border-amber-200' };
    return { label: 'Rendah', color: 'text-emerald-500 bg-emerald-50 border-emerald-200' };
};

const getAnswerLabel = (cf: number) => {
    if (cf === 0) return 'Tidak';
    if (cf === 0.25) return 'Kurang Yakin';
    if (cf === 0.5) return 'Cukup Yakin';
    if (cf === 0.75) return 'Yakin';
    if (cf === 1.0) return 'Sangat Yakin';
    return 'Tidak Tahu';
};

const formatSymptomsNarrative = (symptoms: string[]) => {
    const formatted = symptoms.map(s => s.charAt(0).toLowerCase() + s.slice(1));
    if (formatted.length === 0) return '';
    if (formatted.length === 1) return formatted[0];
    if (formatted.length === 2) return `${formatted[0]} dan ${formatted[1]}`;
    return `${formatted.slice(0, -1).join(', ')}, serta ${formatted[formatted.length - 1]}`;
};

const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
};

export default function Show({ consultation }: ShowProps) {
    const [activeTab, setActiveTab] = useState<Record<number, 'analisis' | 'deskripsi' | 'penyebab' | 'pencegahan' | 'solusi'>>({});
    const [expandedDisease, setExpandedDisease] = useState<number | null>(null);

    const userAnswersMap = React.useMemo(() => {
        const map: Record<number, number> = {};
        consultation.detail_konsultasis.forEach(d => {
            map[d.gejala_id] = d.cf_user;
        });
        return map;
    }, [consultation.detail_konsultasis]);

    const top3 = consultation.hasil_diagnoses
        .filter(d => d.ranking <= 3 && d.cf_hasil > 0)
        .sort((a, b) => a.ranking - b.ranking);

    const toggleExpand = (diseaseId: number) => {
        setExpandedDisease(prev => (prev === diseaseId ? null : diseaseId));
        if (!activeTab[diseaseId]) {
            setActiveTab(prev => ({ ...prev, [diseaseId]: 'analisis' }));
        }
    };

    const setTab = (diseaseId: number, tabName: 'analisis' | 'deskripsi' | 'penyebab' | 'pencegahan' | 'solusi') => {
        setActiveTab(prev => ({ ...prev, [diseaseId]: tabName }));
    };

    return (
        <AuthenticatedLayout header="Detail Log Konsultasi">
            <Head title="Detail Log Konsultasi - Admin BundaCare" />

            <div className="max-w-3xl mx-auto space-y-6 py-2">
                
                {/* Back button */}
                <Link
                    href={route('admin.history.index')}
                    className="inline-flex items-center gap-1.5 text-xs text-text-secondary hover:text-primary font-poppins font-semibold transition-colors"
                >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Kembali ke Log Riwayat</span>
                </Link>

                {/* User Info Card */}
                <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div className="flex items-center gap-3">
                        <div className="flex items-center justify-center w-10 h-10 rounded-full bg-primary/10 text-primary">
                            <UserIcon className="w-5 h-5" />
                        </div>
                        <div>
                            <h4 className="font-poppins font-bold text-text-primary text-base leading-tight mb-1">
                                {consultation.user ? consultation.user.name : 'Bunda Umum (Guest)'}
                            </h4>
                            <span className="text-xs text-text-secondary">
                                {consultation.user ? consultation.user.email : 'Sesi Tamu / Anonim'}
                            </span>
                        </div>
                    </div>

                    <div className="text-left sm:text-right text-xs text-text-secondary font-medium shrink-0">
                        <div className="flex items-center sm:justify-end gap-1.5 mb-1">
                            <Calendar className="w-3.5 h-3.5" />
                            <span>{formatDate(consultation.tanggal_konsultasi || consultation.created_at)}</span>
                        </div>
                        <span>ID Konsultasi: #{consultation.id}</span>
                    </div>
                </div>

                {/* Primary Result Headline */}
                <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded-3xl border border-border bg-surface p-6 sm:p-8 shadow-sm text-center relative overflow-hidden"
                >
                    <div className="absolute -right-8 -top-8 w-24 h-24 rounded-full bg-primary/5 blur-xl" />
                    
                    <span className="text-[10px] text-text-secondary font-medium tracking-wide uppercase block mb-1">Hasil Diagnosis Utama</span>
                    <h2 className="font-poppins font-bold text-2xl sm:text-3xl text-text-primary mb-2">
                        {consultation.hasil_utama}
                    </h2>

                    <div className="flex items-center justify-center gap-3 my-4">
                        <div className="text-4xl font-poppins font-extrabold text-primary">
                            {(consultation.cf_hasil * 100).toFixed(1)}%
                        </div>
                        <div className="text-left leading-none border-l border-border pl-3">
                            <span className="text-xs text-text-secondary font-medium">Tingkat Risiko:</span>
                            <div className={cn(
                                "text-sm font-semibold rounded-md px-2 py-0.5 mt-0.5 border inline-block text-center",
                                getRiskLevel(consultation.cf_hasil).color
                            )}>
                                {getRiskLevel(consultation.cf_hasil).label}
                            </div>
                        </div>
                    </div>

                    {/* Disclaimer */}
                    <div className="mt-6 flex gap-3 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-left">
                        <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
                        <p className="text-xs leading-relaxed">
                            <strong>INFORMASI:</strong> Data ini merupakan hasil skrining mandiri berbasis sistem pakar yang dimasukkan sendiri oleh pengguna. Hasil diagnosa Certainty Factor ditujukan untuk skrining awal, bukan sebagai dokumen visum medis resmi.
                        </p>
                    </div>
                </motion.div>

                {/* Top 3 Breakdown */}
                <div className="space-y-4">
                    <h3 className="font-poppins font-semibold text-lg text-text-primary">
                        Daftar Kecocokan Penyakit (Top 3)
                    </h3>

                    <div className="space-y-3">
                        {top3.length === 0 ? (
                            <div className="p-6 rounded-2xl border border-dashed border-border bg-surface text-center text-sm text-text-secondary">
                                Tidak ada kecocokan penyakit yang terdeteksi (CF = 0).
                            </div>
                        ) : (
                            top3.map((diagnosis) => {
                                const disease = diagnosis.penyakit;
                                const isExpanded = expandedDisease === disease.id;
                                const currentTab = activeTab[disease.id] || 'analisis';
                                
                                return (
                                    <div
                                        key={diagnosis.id}
                                        className="overflow-hidden rounded-2xl border border-border bg-surface shadow-sm transition-all"
                                    >
                                        <div 
                                            onClick={() => toggleExpand(disease.id)}
                                            className="flex items-center justify-between p-5 cursor-pointer hover:bg-secondary/20 transition-colors"
                                        >
                                            <div className="flex items-center gap-3">
                                                <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary font-poppins font-bold text-sm">
                                                    {diagnosis.ranking}
                                                </div>
                                                <div>
                                                    <h4 className="font-poppins font-semibold text-text-primary text-base">
                                                        {disease.nama_penyakit}
                                                    </h4>
                                                    <span className="text-xs text-text-secondary">
                                                        Kode: {disease.kode_penyakit}
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-4">
                                                <div className="text-right">
                                                    <div className="text-base font-bold text-primary">
                                                        {(diagnosis.cf_hasil * 100).toFixed(1)}%
                                                    </div>
                                                    <span className="text-[10px] text-text-secondary">Certainty Factor</span>
                                                </div>
                                                {isExpanded ? <ChevronUp className="w-5 h-5 text-text-secondary" /> : <ChevronDown className="w-5 h-5 text-text-secondary" />}
                                            </div>
                                        </div>

                                        {/* Collapsible Details */}
                                        <AnimatePresence>
                                            {isExpanded && (
                                                <motion.div
                                                    initial={{ height: 0 }}
                                                    animate={{ height: 'auto' }}
                                                    exit={{ height: 0 }}
                                                    className="border-t border-border bg-secondary/10 overflow-hidden"
                                                >
                                                    <div className="p-5 space-y-4">
                                                        {/* Tab Buttons */}
                                                        <div className="flex border-b border-border overflow-x-auto gap-2">
                                                            {['analisis', 'deskripsi', 'penyebab', 'pencegahan', 'solusi'].map((tab) => (
                                                                <button
                                                                    key={tab}
                                                                    onClick={() => setTab(disease.id, tab as any)}
                                                                    className={cn(
                                                                        "py-2 px-3 text-xs font-poppins font-semibold border-b-2 capitalize whitespace-nowrap transition-colors",
                                                                        currentTab === tab 
                                                                            ? "border-primary text-primary" 
                                                                            : "border-transparent text-text-secondary hover:text-primary"
                                                                    )}
                                                                >
                                                                    {tab === 'solusi' ? 'Penanganan' : tab === 'analisis' ? 'Analisis Gejala' : tab}
                                                                </button>
                                                            ))}
                                                        </div>

                                                        {/* Tab Content */}
                                                        <div className="text-sm text-text-secondary leading-relaxed font-light min-h-[5rem]">
                                                            {currentTab === 'analisis' && (() => {
                                                                const matchedSymptoms = (disease.gejalas || [])
                                                                    .filter(g => (userAnswersMap[g.id] || 0) > 0)
                                                                    .map(g => {
                                                                        const cfUser = userAnswersMap[g.id] || 0;
                                                                        const cfPakar = parseFloat(String(g.pivot?.cf_pakar ?? 0));
                                                                        const contribution = cfUser * cfPakar;
                                                                        return {
                                                                            ...g,
                                                                            cfUser,
                                                                            cfPakar,
                                                                            contribution
                                                                        };
                                                                    })
                                                                    .sort((a, b) => b.contribution - a.contribution);

                                                                if (matchedSymptoms.length === 0) {
                                                                    return (
                                                                        <p className="text-xs text-text-secondary italic">
                                                                            Tidak ada gejala spesifik penyakit ini yang Bunda keluhkan.
                                                                        </p>
                                                                    );
                                                                }

                                                                return (
                                                                    <div className="space-y-4">
                                                                        <div className="p-4 rounded-2xl bg-primary/5 border border-primary/10 text-xs text-text-primary leading-relaxed shadow-sm">
                                                                            💡 <strong>Kesimpulan Naratif:</strong> Pengguna terindikasi berisiko mengalami penyakit <strong className="text-primary">{disease.nama_penyakit}</strong> karena mengeluhkan gejala <strong>{formatSymptomsNarrative(matchedSymptoms.map(ms => ms.nama_gejala))}</strong>.
                                                                        </div>
                                                                        <div className="space-y-2">
                                                                            <p className="text-xs text-text-secondary font-medium">
                                                                                Berikut rincian tabel analisis gejala yang dirasakan:
                                                                            </p>
                                                                            <div className="overflow-x-auto rounded-2xl border border-border/80 bg-surface/50">
                                                                                <table className="w-full text-left border-collapse text-xs">
                                                                                    <thead>
                                                                                        <tr className="bg-secondary/30 border-b border-border/80 font-poppins font-semibold text-text-primary">
                                                                                            <th className="p-3 sm:p-4 w-20">Kode</th>
                                                                                            <th className="p-3 sm:p-4">Gejala Klinis</th>
                                                                                            <th className="p-3 sm:p-4 text-center">Jawaban Pengguna</th>
                                                                                            <th className="p-3 sm:p-4 text-center">Bobot Pakar</th>
                                                                                            <th className="p-3 sm:p-4 text-center">Kontribusi</th>
                                                                                            <th className="p-3 sm:p-4 text-center">Kekuatan</th>
                                                                                        </tr>
                                                                                    </thead>
                                                                                    <tbody className="divide-y divide-border/60">
                                                                                    {matchedSymptoms.map((ms) => {
                                                                                        let badgeColor = "bg-emerald-50 text-emerald-600 border-emerald-100 dark:bg-emerald-950/30 dark:text-emerald-400";
                                                                                        let strengthLabel = "Sangat Kuat";
                                                                                        
                                                                                        if (ms.contribution >= 0.6) {
                                                                                            badgeColor = "bg-emerald-50 text-emerald-600 border-emerald-100 dark:bg-emerald-950/30 dark:text-emerald-400";
                                                                                            strengthLabel = "Sangat Kuat";
                                                                                        } else if (ms.contribution >= 0.3) {
                                                                                            badgeColor = "bg-blue-50 text-blue-600 border-blue-100 dark:bg-blue-950/30 dark:text-blue-400";
                                                                                            strengthLabel = "Kuat";
                                                                                        } else {
                                                                                            badgeColor = "bg-amber-50 text-amber-600 border-amber-100 dark:bg-amber-950/30 dark:text-amber-400";
                                                                                            strengthLabel = "Ringan";
                                                                                        }

                                                                                        return (
                                                                                            <tr key={ms.id} className="hover:bg-secondary/5 transition-colors">
                                                                                                <td className="p-3 sm:p-4 font-mono font-bold text-primary">
                                                                                                    <span className="bg-primary/10 px-1.5 py-0.5 rounded-md">
                                                                                                        {ms.kode_gejala}
                                                                                                    </span>
                                                                                                </td>
                                                                                                <td className="p-3 sm:p-4 text-text-primary font-medium">
                                                                                                    {ms.nama_gejala}
                                                                                                </td>
                                                                                                <td className="p-3 sm:p-4 text-center font-semibold text-text-primary whitespace-nowrap">
                                                                                                    {getAnswerLabel(ms.cfUser)}
                                                                                                </td>
                                                                                                <td className="p-3 sm:p-4 text-center font-medium text-text-primary">
                                                                                                    {ms.cfPakar.toFixed(2)}
                                                                                                </td>
                                                                                                <td className="p-3 sm:p-4 text-center font-bold text-primary">
                                                                                                    +{ms.contribution.toFixed(2)}
                                                                                                </td>
                                                                                                <td className="p-3 sm:p-4 text-center">
                                                                                                    <span className={cn(
                                                                                                        "inline-block px-2.5 py-0.5 rounded-full text-[10px] border font-bold whitespace-nowrap",
                                                                                                        badgeColor
                                                                                                    )}>
                                                                                                        {strengthLabel}
                                                                                                    </span>
                                                                                                </td>
                                                                                            </tr>
                                                                                        );
                                                                                    })}
                                                                                    </tbody>
                                                                                </table>
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                );
                                                            })()}
                                                            {currentTab === 'deskripsi' && <p>{disease.deskripsi}</p>}
                                                            {currentTab === 'penyebab' && <p>{disease.penyebab}</p>}
                                                            {currentTab === 'pencegahan' && <p>{disease.pencegahan}</p>}
                                                            {currentTab === 'solusi' && <p>{disease.solusi}</p>}
                                                        </div>
                                                    </div>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>

                {/* Answers review */}
                <div className="space-y-4">
                    <h3 className="font-poppins font-semibold text-lg text-text-primary">
                        Daftar Jawaban Gejala Pengguna
                    </h3>

                    <div className="rounded-2xl border border-border bg-surface overflow-hidden">
                        <table className="w-full text-left border-collapse text-sm">
                            <thead>
                                <tr className="bg-secondary/40 border-b border-border font-poppins font-semibold text-text-primary">
                                    <th className="p-4">Gejala Klinis</th>
                                    <th className="p-4 text-right">Jawaban Pengguna</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {consultation.detail_konsultasis.map((detail, idx) => (
                                    <tr key={idx} className="hover:bg-secondary/10 transition-colors">
                                        <td className="p-4 text-text-primary font-light">
                                            {detail.gejala.nama_gejala}
                                        </td>
                                        <td className="p-4 text-right font-medium">
                                            <span className={cn(
                                                "inline-block px-2.5 py-0.5 rounded-full text-xs border font-semibold",
                                                detail.cf_user > 0 ? "bg-emerald-50 text-emerald-600 border-emerald-100" : "bg-gray-50 text-gray-500 border-gray-200"
                                            )}>
                                                {getAnswerLabel(detail.cf_user)}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

            </div>
        </AuthenticatedLayout>
    );
}
