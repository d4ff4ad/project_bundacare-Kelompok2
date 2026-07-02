import React, { useState } from 'react';
import AuthenticatedLayout from '@/layouts/AuthenticatedLayout';
import { Head, useForm } from '@inertiajs/react';
import { Plus, Edit2, Trash2, X, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Gejala {
    id: number;
    kode_gejala: string;
    nama_gejala: string;
    priority_score: number;
}

interface IndexProps {
    gejalas: Gejala[];
    nextCode: string;
}

export default function Index({ gejalas, nextCode }: IndexProps) {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [selectedId, setSelectedId] = useState<number | null>(null);

    const { data, setData, post, put, delete: destroy, errors, reset, clearErrors } = useForm({
        kode_gejala: '',
        nama_gejala: '',
        priority_score: 1 as number | string
    });

    const openCreateModal = () => {
        reset();
        clearErrors();
        setEditMode(false);
        setData({
            kode_gejala: nextCode,
            nama_gejala: '',
            priority_score: 1
        });
        setIsModalOpen(true);
    };

    const openEditModal = (gejala: Gejala) => {
        clearErrors();
        setData({
            kode_gejala: gejala.kode_gejala,
            nama_gejala: gejala.nama_gejala,
            priority_score: gejala.priority_score
        });
        setSelectedId(gejala.id);
        setEditMode(true);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        reset();
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (editMode && selectedId) {
            put(route('admin.gejala.update', { id: selectedId }), {
                onSuccess: () => closeModal()
            });
        } else {
            post(route('admin.gejala.store'), {
                onSuccess: () => closeModal()
            });
        }
    };

    const handleDelete = (id: number, code: string) => {
        if (confirm(`Apakah Anda yakin ingin menghapus gejala ${code}? Relasi basis pengetahuan terkait juga akan terhapus secara otomatis.`)) {
            destroy(route('admin.gejala.destroy', { id }));
        }
    };

    return (
        <AuthenticatedLayout header="Data Gejala">
            <Head title="Kelola Gejala - Admin BundaCare" />

            <div className="space-y-6 max-w-4xl mx-auto py-2">
                {/* Header Section */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h2 className="font-poppins font-bold text-xl sm:text-2xl text-text-primary">
                            Daftar Gejala Klinis
                        </h2>
                        <p className="text-xs sm:text-sm text-text-secondary font-light">
                            Kelola data indikator gejala fisik kehamilan untuk perumusan Certainty Factor.
                        </p>
                    </div>
                    <button
                        onClick={openCreateModal}
                        className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-primary text-white font-poppins font-semibold text-sm hover:bg-primary-hover transition-all shadow-sm hover:shadow-md"
                    >
                        <Plus className="w-4 h-4 mr-1.5" />
                        Tambah Gejala
                    </button>
                </div>

                {/* Table list */}
                <div className="rounded-2xl border border-border bg-surface overflow-hidden shadow-sm">
                    <div className="overflow-x-auto">
                        <table className="w-full border-collapse text-left text-sm">
                            <thead>
                                <tr className="bg-secondary/40 border-b border-border font-poppins font-semibold text-text-primary">
                                    <th className="p-4 w-32">Kode Gejala</th>
                                    <th className="p-4">Nama Deskripsi Gejala</th>
                                    <th className="p-4 w-28 text-center">Prioritas</th>
                                    <th className="p-4 w-32 text-center">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {gejalas.length === 0 ? (
                                    <tr>
                                        <td colSpan={4} className="p-6 text-center text-xs text-text-secondary">
                                            Belum ada data gejala kehamilan.
                                        </td>
                                    </tr>
                                ) : (
                                    gejalas.map((gejala) => (
                                        <tr key={gejala.id} className="hover:bg-secondary/10 transition-colors">
                                            <td className="p-4">
                                                <span className="font-mono font-bold text-primary tracking-wide">
                                                    {gejala.kode_gejala}
                                                </span>
                                            </td>
                                            <td className="p-4 text-text-primary font-medium">
                                                {gejala.nama_gejala}
                                            </td>
                                            <td className="p-4 text-center">
                                                <span className="inline-block px-3 py-1 font-mono font-bold text-sm bg-primary/10 text-primary rounded-xl">
                                                    {gejala.priority_score}
                                                </span>
                                            </td>
                                            <td className="p-4 text-center">
                                                <div className="flex items-center justify-center gap-2">
                                                    <button
                                                        onClick={() => openEditModal(gejala)}
                                                        className="p-1.5 text-text-secondary hover:text-primary rounded-lg hover:bg-secondary transition-colors"
                                                        title="Ubah Gejala"
                                                    >
                                                        <Edit2 className="w-4 h-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(gejala.id, gejala.kode_gejala)}
                                                        className="p-1.5 text-text-secondary hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors"
                                                        title="Hapus Gejala"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Dialog Modal Container */}
                <AnimatePresence>
                    {isModalOpen && (
                        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                            {/* Backdrop shadow */}
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                onClick={closeModal}
                                className="absolute inset-0 bg-black/40 backdrop-blur-sm"
                            />

                            {/* Modal box */}
                            <motion.div
                                initial={{ opacity: 0, scale: 0.95, y: 10 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95, y: 10 }}
                                className="relative w-full max-w-md overflow-hidden rounded-3xl border border-border bg-surface p-6 shadow-xl z-10"
                            >
                                <div className="flex items-center justify-between border-b border-border pb-3 mb-4">
                                    <h3 className="font-poppins font-bold text-lg text-text-primary">
                                        {editMode ? 'Ubah Gejala Kehamilan' : 'Tambah Gejala Kehamilan'}
                                    </h3>
                                    <button
                                        onClick={closeModal}
                                        className="p-1.5 text-text-secondary hover:text-primary rounded-full hover:bg-secondary transition-colors"
                                    >
                                        <X className="w-5 h-5" />
                                    </button>
                                </div>

                                <form onSubmit={handleSubmit} className="space-y-4">
                                    {/* Kode Gejala */}
                                    <div className="space-y-1">
                                        <label htmlFor="kode_gejala" className="text-xs font-semibold text-text-secondary uppercase">
                                            Kode Gejala
                                        </label>
                                        <input
                                            id="kode_gejala"
                                            type="text"
                                            value={data.kode_gejala}
                                            onChange={e => setData('kode_gejala', e.target.value.toUpperCase())}
                                            placeholder="G001"
                                            className="w-full rounded-xl border border-border px-4 py-2.5 text-sm bg-secondary/35 text-text-secondary font-mono uppercase cursor-not-allowed"
                                            required
                                            disabled={true}
                                        />
                                        {errors.kode_gejala && (
                                            <p className="text-xs text-red-500 flex items-center gap-1 mt-1 font-poppins">
                                                <AlertCircle className="w-3.5 h-3.5" />
                                                {errors.kode_gejala}
                                            </p>
                                        )}
                                    </div>

                                    {/* Nama Gejala */}
                                    <div className="space-y-1">
                                        <label htmlFor="nama_gejala" className="text-xs font-semibold text-text-secondary uppercase">
                                            Nama Deskripsi Gejala
                                        </label>
                                        <textarea
                                            id="nama_gejala"
                                            value={data.nama_gejala}
                                            onChange={e => setData('nama_gejala', e.target.value)}
                                            placeholder="Mengalami peningkatan tekanan darah..."
                                            rows={3}
                                            className="w-full rounded-xl border border-border px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary font-poppins font-light leading-relaxed"
                                            required
                                        />
                                        {errors.nama_gejala && (
                                            <p className="text-xs text-red-500 flex items-center gap-1 mt-1 font-poppins">
                                                <AlertCircle className="w-3.5 h-3.5" />
                                                {errors.nama_gejala}
                                            </p>
                                        )}
                                    </div>

                                    {/* Skor Prioritas */}
                                    <div className="space-y-1">
                                        <label htmlFor="priority_score" className="text-xs font-semibold text-text-secondary uppercase flex justify-between">
                                            <span>Skor Prioritas Gejala</span>
                                            <span className="text-[9px] lowercase font-light">[Nilai 1 s/d 10]</span>
                                        </label>
                                        <input
                                            id="priority_score"
                                            type="number"
                                            min="1"
                                            max="10"
                                            value={data.priority_score}
                                            onChange={e => setData('priority_score', e.target.value)}
                                            className="w-full rounded-xl border border-border px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary font-mono bg-surface"
                                            required
                                        />
                                        {errors.priority_score && (
                                            <p className="text-xs text-red-500 flex items-center gap-1 mt-1 font-poppins">
                                                <AlertCircle className="w-3.5 h-3.5" />
                                                {errors.priority_score}
                                            </p>
                                        )}
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="pt-4 flex gap-3">
                                        <button
                                            type="submit"
                                            className="flex-1 py-2.5 rounded-xl bg-primary text-white font-poppins font-semibold text-sm hover:bg-primary-hover transition-all shadow-sm"
                                        >
                                            {editMode ? 'Simpan Perubahan' : 'Tambah Gejala'}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={closeModal}
                                            className="px-4 py-2.5 rounded-xl border border-border text-text-secondary font-poppins font-semibold text-sm hover:bg-secondary hover:text-primary transition-all"
                                        >
                                            Batal
                                        </button>
                                    </div>
                                </form>
                            </motion.div>
                        </div>
                    )}
                </AnimatePresence>
            </div>
        </AuthenticatedLayout>
    );
}
