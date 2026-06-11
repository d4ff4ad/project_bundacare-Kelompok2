import React from 'react';
import AuthenticatedLayout from '@/layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { BookOpen, ChevronRight, Info } from 'lucide-react';
import { motion } from 'framer-motion';

interface Disease {
    id: number;
    kode_penyakit: string;
    nama_penyakit: string;
    deskripsi: string;
}

interface IndexProps {
    diseases: Disease[];
}

export default function Index({ diseases }: IndexProps) {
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
        <AuthenticatedLayout header="Edukasi Penyakit">
            <Head title="Katalog Penyakit Kehamilan - BundaCare" />

            <div className="space-y-6 max-w-4xl mx-auto py-2">
                <div className="space-y-2">
                    <h2 className="font-poppins font-bold text-xl sm:text-2xl text-text-primary flex items-center gap-2">
                        <BookOpen className="w-6 h-6 text-primary" />
                        Katalog Edukasi Penyakit Kehamilan
                    </h2>
                    <p className="text-sm text-text-secondary leading-relaxed font-light">
                        Kenali dan pelajari berbagai jenis gangguan kesehatan dan penyakit yang sering terjadi selama masa kehamilan untuk deteksi dini dan menjaga kehamilan Bunda agar tetap sehat.
                    </p>
                </div>

                <motion.div 
                    variants={container}
                    initial="hidden"
                    animate="show"
                    className="grid grid-cols-1 md:grid-cols-2 gap-4"
                >
                    {diseases.map((disease) => (
                        <motion.div 
                            key={disease.id}
                            variants={item}
                            className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-border bg-surface p-6 shadow-sm hover:shadow-md transition-all duration-300"
                        >
                            <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-semibold text-primary uppercase tracking-wider bg-primary/10 px-2.5 py-0.5 rounded-full">
                                        {disease.kode_penyakit}
                                    </span>
                                </div>
                                
                                <h3 className="font-poppins font-bold text-lg text-text-primary group-hover:text-primary transition-colors">
                                    {disease.nama_penyakit}
                                </h3>
                                
                                <p className="text-sm text-text-secondary line-clamp-3 leading-relaxed font-light">
                                    {disease.deskripsi}
                                </p>
                            </div>

                            <div className="pt-6 mt-auto border-t border-border/50 flex items-center justify-between">
                                <span className="inline-flex items-center gap-1.5 text-xs text-text-secondary bg-secondary px-2.5 py-1 rounded-lg">
                                    <Info className="w-3.5 h-3.5 text-primary" />
                                    <span>Edukasi Deteksi Dini</span>
                                </span>
                                <Link
                                    href={route('diseases.show', { id: disease.id })}
                                    className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:text-primary-hover group-hover:translate-x-1 transition-transform"
                                >
                                    <span>Baca Selengkapnya</span>
                                    <ChevronRight className="w-4 h-4" />
                                </Link>
                            </div>
                        </motion.div>
                    ))}
                </motion.div>
            </div>
        </AuthenticatedLayout>
    );
}
