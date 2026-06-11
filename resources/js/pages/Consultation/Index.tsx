import React from 'react';
import AuthenticatedLayout from '@/layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { HeartPulse, ShieldAlert, CheckCircle, MessageSquare } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Index() {
    return (
        <AuthenticatedLayout header="Skrining Kehamilan">
            <Head title="Skrining Kehamilan - BundaCare" />

            <div className="max-w-2xl mx-auto space-y-6 py-4">
                {/* Intro Card */}
                <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="overflow-hidden rounded-3xl border border-border bg-surface p-6 sm:p-8 shadow-sm space-y-6"
                >
                    <div className="flex items-center gap-3 text-primary">
                        <HeartPulse className="w-8 h-8 animate-pulse" />
                        <h2 className="font-poppins font-bold text-xl sm:text-2xl text-text-primary">
                            Konsultasi Skrining Awal
                        </h2>
                    </div>

                    <p className="text-sm text-text-secondary leading-relaxed">
                        Layanan konsultasi interaktif ini membantu Bunda mengidentifikasi potensi penyakit kehamilan secara dini (seperti Preeklampsia, Anemia, Diabetes Gestasional, dll.) menggunakan sistem pakar berbasis metode **Certainty Factor**.
                    </p>

                    {/* Disclaimer Alert */}
                    <div className="flex gap-3 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800">
                        <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
                        <div className="text-xs space-y-1">
                            <p className="font-semibold">PENTING (Medical Disclaimer):</p>
                            <p className="leading-relaxed">
                                Sistem ini hanya berfungsi sebagai alat edukasi dan deteksi skrining awal. **Hasil diagnosis sistem bukan merupakan diagnosis medis resmi** dan tidak menggantikan konsultasi langsung dengan dokter kandungan atau bidan.
                            </p>
                        </div>
                    </div>

                    {/* How It Works */}
                    <div className="space-y-4 pt-2">
                        <h3 className="font-poppins font-semibold text-text-primary text-base">
                            Ketentuan & Cara Kerja Konsultasi:
                        </h3>
                        
                        <div className="space-y-3">
                            <div className="flex gap-3 items-start">
                                <CheckCircle className="w-5 h-5 text-success shrink-0 mt-0.5" />
                                <p className="text-sm text-text-secondary leading-relaxed">
                                    Bunda akan disajikan serangkaian pertanyaan gejala klinis satu per satu.
                                </p>
                            </div>
                            
                            <div className="flex gap-3 items-start">
                                <CheckCircle className="w-5 h-5 text-success shrink-0 mt-0.5" />
                                <p className="text-sm text-text-secondary leading-relaxed">
                                    Pilihlah tingkat keyakinan jawaban yang paling menggambarkan kondisi fisik Bunda saat ini (Tidak, Sedikit Yakin, Cukup Yakin, Yakin, Sangat Yakin).
                                </p>
                            </div>

                            <div className="flex gap-3 items-start">
                                <CheckCircle className="w-5 h-5 text-success shrink-0 mt-0.5" />
                                <p className="text-sm text-text-secondary leading-relaxed">
                                    Sistem menggunakan **Adaptive Question Engine** sehingga Bunda hanya perlu menjawab 10–15 pertanyaan paling relevan saja (tidak perlu menjawab seluruh 20+ gejala).
                                </p>
                            </div>

                            <div className="flex gap-3 items-start">
                                <CheckCircle className="w-5 h-5 text-success shrink-0 mt-0.5" />
                                <p className="text-sm text-text-secondary leading-relaxed">
                                    Jika sistem mendeteksi probabilitas tingkat keyakinan penyakit melebihi **85%**, kuis akan selesai secara otomatis lebih awal.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* CTA Button */}
                    <div className="pt-4 flex flex-col sm:flex-row gap-3">
                        <Link
                            href={route('consultation.chat')}
                            className="flex-1 inline-flex items-center justify-center px-6 py-3.5 rounded-2xl bg-primary text-white font-poppins font-medium hover:bg-primary-hover transition-all shadow-sm hover:shadow-md text-center"
                        >
                            <MessageSquare className="w-5 h-5 mr-2" />
                            Mulai Konsultasi Chatbot
                        </Link>
                        <Link
                            href={route('dashboard')}
                            className="inline-flex items-center justify-center px-6 py-3.5 rounded-2xl border border-border text-text-secondary font-poppins font-medium hover:bg-secondary hover:text-primary transition-all text-center"
                        >
                            Kembali
                        </Link>
                    </div>
                </motion.div>
            </div>
        </AuthenticatedLayout>
    );
}
