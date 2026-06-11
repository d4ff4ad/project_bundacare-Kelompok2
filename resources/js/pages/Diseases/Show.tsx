import React from 'react';
import AuthenticatedLayout from '@/layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, BookOpen, AlertCircle, Heart, Shield, Stethoscope } from 'lucide-react';
import { motion } from 'framer-motion';

interface Disease {
    id: number;
    kode_penyakit: string;
    nama_penyakit: string;
    deskripsi: string;
    penyebab: string;
    pencegahan: string;
    solusi: string;
}

interface ShowProps {
    disease: Disease;
}

export default function Show({ disease }: ShowProps) {
    return (
        <AuthenticatedLayout header="Detail Penyakit">
            <Head title={`${disease.nama_penyakit} - BundaCare`} />

            <div className="max-w-3xl mx-auto space-y-6 py-2">
                {/* Back button */}
                <Link
                    href={route('diseases.index')}
                    className="inline-flex items-center gap-1.5 text-xs text-text-secondary hover:text-primary font-poppins font-semibold transition-colors"
                >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Kembali ke Katalog</span>
                </Link>

                <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="overflow-hidden rounded-3xl border border-border bg-surface p-6 sm:p-8 shadow-sm space-y-8"
                >
                    {/* Header */}
                    <div className="border-b border-border/50 pb-5 space-y-2">
                        <span className="text-xs font-semibold text-primary uppercase tracking-wider bg-primary/10 px-2.5 py-0.5 rounded-full inline-block">
                            {disease.kode_penyakit}
                        </span>
                        <h2 className="font-poppins font-extrabold text-2xl sm:text-3xl text-text-primary">
                            {disease.nama_penyakit}
                        </h2>
                    </div>

                    {/* Content Blocks */}
                    <div className="space-y-6">
                        
                        {/* Pengertian */}
                        <div className="flex gap-4 items-start">
                            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-secondary text-primary shrink-0">
                                <BookOpen className="w-5 h-5" />
                            </div>
                            <div className="space-y-1.5">
                                <h3 className="font-poppins font-bold text-base text-text-primary">
                                    Pengertian Penyakit
                                </h3>
                                <p className="text-sm text-text-secondary leading-relaxed font-light">
                                    {disease.deskripsi}
                                </p>
                            </div>
                        </div>

                        {/* Penyebab */}
                        <div className="flex gap-4 items-start">
                            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-secondary text-primary shrink-0">
                                <AlertCircle className="w-5 h-5" />
                            </div>
                            <div className="space-y-1.5">
                                <h3 className="font-poppins font-bold text-base text-text-primary">
                                    Penyebab Utama
                                </h3>
                                <p className="text-sm text-text-secondary leading-relaxed font-light">
                                    {disease.penyebab}
                                </p>
                            </div>
                        </div>

                        {/* Pencegahan */}
                        <div className="flex gap-4 items-start">
                            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-secondary text-primary shrink-0">
                                <Shield className="w-5 h-5" />
                            </div>
                            <div className="space-y-1.5">
                                <h3 className="font-poppins font-bold text-base text-text-primary">
                                    Langkah Pencegahan
                                </h3>
                                <p className="text-sm text-text-secondary leading-relaxed font-light">
                                    {disease.pencegahan}
                                </p>
                            </div>
                        </div>

                        {/* Solusi Penanganan */}
                        <div className="flex gap-4 items-start">
                            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-secondary text-primary shrink-0">
                                <Stethoscope className="w-5 h-5" />
                            </div>
                            <div className="space-y-1.5">
                                <h3 className="font-poppins font-bold text-base text-text-primary">
                                    Penanganan Awal & Solusi Medis
                                </h3>
                                <p className="text-sm text-text-secondary leading-relaxed font-light">
                                    {disease.solusi}
                                </p>
                            </div>
                        </div>

                    </div>

                    {/* Medical Advisory Note */}
                    <div className="p-4 rounded-2xl bg-primary/5 border border-primary/20 text-primary flex gap-3 items-start">
                        <Heart className="w-5 h-5 shrink-0 mt-0.5" />
                        <div className="text-xs space-y-1 font-poppins">
                            <p className="font-bold">Kapan Harus Menghubungi Tenaga Medis?</p>
                            <p className="leading-relaxed text-text-primary font-light">
                                Jika Bunda mendeteksi 1 atau lebih gejala terkait penyakit ini pada diri Bunda secara signifikan, segeralah menjadwalkan pemeriksaan ke bidan puskesmas atau dokter spesialis obstetri dan ginekologi (Dr. Sp.OG) untuk memperoleh diagnosis klinis dan USG rahim yang profesional.
                            </p>
                        </div>
                    </div>
                </motion.div>
            </div>
        </AuthenticatedLayout>
    );
}
