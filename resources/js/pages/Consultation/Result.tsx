import React, { useState } from 'react';
import AuthenticatedLayout from '@/layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { ShieldAlert, RefreshCw, Home, ChevronDown, ChevronUp, CheckCircle, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

interface Disease {
    id: number;
    kode_penyakit: string;
    nama_penyakit: string;
    deskripsi: string;
    penyebab: string;
    pencegahan: string;
    solusi: string;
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

interface ConsultationDetails {
    id: number;
    tanggal_konsultasi: string;
    hasil_utama: string;
    cf_hasil: number;
    detail_konsultasis: DetailKonsultasi[];
    hasil_diagnoses: Diagnosis[];
}

interface ResultProps {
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

export default function Result({ consultation }: ResultProps) {
    const [activeTab, setActiveTab] = useState<Record<number, 'deskripsi' | 'penyebab' | 'pencegahan' | 'solusi'>>({});
    const [expandedDisease, setExpandedDisease] = useState<number | null>(null);

    const top3 = consultation.hasil_diagnoses
        .filter(d => d.ranking <= 3 && d.cf_hasil > 0)
        .sort((a, b) => a.ranking - b.ranking);

    const toggleExpand = (diseaseId: number) => {
        setExpandedDisease(prev => (prev === diseaseId ? null : diseaseId));
        if (!activeTab[diseaseId]) {
            setActiveTab(prev => ({ ...prev, [diseaseId]: 'deskripsi' }));
        }
    };

    const setTab = (diseaseId: number, tabName: 'deskripsi' | 'penyebab' | 'pencegahan' | 'solusi') => {
        setActiveTab(prev => ({ ...prev, [diseaseId]: tabName }));
    };

    return (
        <AuthenticatedLayout header="Hasil Diagnosis">
            <Head title="Hasil Diagnosis - BundaCare" />

            <div className="max-w-3xl mx-auto space-y-8 py-4">
                
                {/* Primary Result Headline */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="rounded-3xl border border-border bg-surface p-6 sm:p-8 shadow-sm text-center relative overflow-hidden"
                >
                    <div className="absolute -right-8 -top-8 w-24 h-24 rounded-full bg-primary/5 blur-xl" />
                    
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold uppercase tracking-wider mb-4">
                        Hasil Diagnosis Utama
                    </span>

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

                    {consultation.cf_hasil === 0 ? (
                        <p className="text-sm text-text-secondary leading-relaxed max-w-xl mx-auto">
                            Berdasarkan kuesioner gejala kehamilan adaptif yang Bunda selesaikan, Bunda tidak mengalami gejala klinis dari penyakit kehamilan apapun yang terdaftar. Tetap jaga kesehatan kehamilan Anda!
                        </p>
                    ) : (
                        <p className="text-sm text-text-secondary leading-relaxed max-w-xl mx-auto">
                            Berdasarkan kuesioner gejala kehamilan adaptif yang Bunda selesaikan, Bunda memiliki kecocokan diagnosis dengan penyakit <strong className="text-text-primary font-semibold">{consultation.hasil_utama}</strong> sebesar <strong className="text-primary font-semibold">{(consultation.cf_hasil * 100).toFixed(1)}%</strong>.
                        </p>
                    )}

                    {/* Disclaimer */}
                    <div className="mt-6 flex gap-3 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-left">
                        <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
                        <p className="text-xs leading-relaxed">
                            <strong>PERINGATAN MEDIS:</strong> Hasil ini merupakan kesimpulan skrining awal berbasis Certainty Factor dan <strong>bukan diagnosis medis klinis</strong>. Mohon konsultasikan hasil ini dengan dokter spesialis kandungan (Sp.OG) atau bidan terdekat untuk pemeriksaan USG/laboratorium yang akurat.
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
                                const currentTab = activeTab[disease.id] || 'deskripsi';
                                
                                return (
                                    <motion.div
                                        layout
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
                                                            {['deskripsi', 'penyebab', 'pencegahan', 'solusi'].map((tab) => (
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
                                                                    {tab === 'solusi' ? 'Penanganan' : tab}
                                                                </button>
                                                            ))}
                                                        </div>

                                                        {/* Tab Content */}
                                                        <div className="text-sm text-text-secondary leading-relaxed font-light min-h-[5rem]">
                                                            {currentTab === 'deskripsi' && <p>{disease.deskripsi}</p>}
                                                            {currentTab === 'penyebab' && <p>{disease.penyebab}</p>}
                                                            {currentTab === 'pencegahan' && <p>{disease.pencegahan}</p>}
                                                            {currentTab === 'solusi' && <p>{disease.solusi}</p>}
                                                        </div>
                                                    </div>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </motion.div>
                                );
                            })
                        )}
                    </div>
                </div>

                {/* Answers review */}
                <div className="space-y-4">
                    <h3 className="font-poppins font-semibold text-lg text-text-primary">
                        Daftar Jawaban Gejala Bunda
                    </h3>

                    <div className="rounded-2xl border border-border bg-surface overflow-hidden">
                        <table className="w-full text-left border-collapse text-sm">
                            <thead>
                                <tr className="bg-secondary/40 border-b border-border font-poppins font-semibold text-text-primary">
                                    <th className="p-4">Gejala Klinis</th>
                                    <th className="p-4 text-right">Jawaban Bunda</th>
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

                {/* CTA Buttons */}
                <div className="flex flex-col sm:flex-row gap-3 pt-4">
                    <Link
                        href={route('consultation.index')}
                        className="flex-1 inline-flex items-center justify-center px-6 py-3.5 rounded-2xl bg-primary text-white font-poppins font-medium hover:bg-primary-hover transition-all shadow-sm hover:shadow-md"
                    >
                        <RefreshCw className="w-4 h-4 mr-2" />
                        Skrining Ulang
                    </Link>
                    <Link
                        href={route('dashboard')}
                        className="inline-flex items-center justify-center px-6 py-3.5 rounded-2xl border border-border text-text-secondary font-poppins font-medium hover:bg-secondary hover:text-primary transition-all"
                    >
                        <Home className="w-4 h-4 mr-2" />
                        Kembali ke Beranda
                    </Link>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
