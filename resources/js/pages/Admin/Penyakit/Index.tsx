import React, { useState } from 'react';
import AuthenticatedLayout from '@/layouts/AuthenticatedLayout';
import { Head, useForm } from '@inertiajs/react';
import { Plus, Edit2, Trash2, X, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import TablePagination from '@/components/shared/TablePagination';

interface Penyakit {
    id: number;
    kode_penyakit: string;
    nama_penyakit: string;
    deskripsi: string;
    penyebab: string;
    pencegahan: string;
    solusi: string;
    is_active: boolean;
}

interface IndexProps {
    penyakits: Penyakit[];
    nextCode: string;
}

export default function Index({ penyakits, nextCode }: IndexProps) {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [selectedId, setSelectedId] = useState<number | null>(null);

    const [currentPage, setCurrentPage] = useState(1);
    const [perPage, setPerPage] = useState(10);

    const totalPages = Math.ceil(penyakits.length / perPage);
    const activePage = Math.min(currentPage, Math.max(1, totalPages));
    const paginatedPenyakits = penyakits.slice((activePage - 1) * perPage, activePage * perPage);

    const { data, setData, post, put, delete: destroy, errors, reset, clearErrors } = useForm({
        kode_penyakit: '',
        nama_penyakit: '',
        deskripsi: '',
        penyebab: '',
        pencegahan: '',
        solusi: '',
        is_active: true
    });

    const openCreateModal = () => {
        reset();
        clearErrors();
        setEditMode(false);
        setData({
            kode_penyakit: nextCode,
            nama_penyakit: '',
            deskripsi: '',
            penyebab: '',
            pencegahan: '',
            solusi: '',
            is_active: true
        });
        setIsModalOpen(true);
    };

    const openEditModal = (penyakit: Penyakit) => {
        clearErrors();
        setData({
            kode_penyakit: penyakit.kode_penyakit,
            nama_penyakit: penyakit.nama_penyakit,
            deskripsi: penyakit.deskripsi || '',
            penyebab: penyakit.penyebab || '',
            pencegahan: penyakit.pencegahan || '',
            solusi: penyakit.solusi || '',
            is_active: penyakit.is_active
        });
        setSelectedId(penyakit.id);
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
            put(route('admin.penyakit.update', { id: selectedId }), {
                onSuccess: () => closeModal()
            });
        } else {
            post(route('admin.penyakit.store'), {
                onSuccess: () => closeModal()
            });
        }
    };

    const handleDelete = (id: number, code: string) => {
        if (confirm(`Apakah Anda yakin ingin menghapus penyakit ${code}? Aturan basis pengetahuan dan data diagnosa riwayat terkait juga akan terhapus.`)) {
            destroy(route('admin.penyakit.destroy', { id }));
        }
    };

    return (
        <AuthenticatedLayout header="Data Penyakit">
            <Head title="Kelola Penyakit - Admin BundaCare" />

            <div className="space-y-6 max-w-4xl mx-auto py-2">
                {/* Header Section */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h2 className="font-poppins font-bold text-xl sm:text-2xl text-text-primary">
                            Daftar Penyakit Kehamilan
                        </h2>
                        <p className="text-xs sm:text-sm text-text-secondary font-light">
                            Kelola data rekam medis penyakit kehamilan dan rekomendasi awal bagi Ibu Hamil.
                        </p>
                    </div>
                    <button
                        onClick={openCreateModal}
                        className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-primary text-white font-poppins font-semibold text-sm hover:bg-primary-hover transition-all shadow-sm hover:shadow-md"
                    >
                        <Plus className="w-4 h-4 mr-1.5" />
                        Tambah Penyakit
                    </button>
                </div>

                {/* Table List */}
                <div className="rounded-2xl border border-border bg-surface overflow-hidden shadow-sm">
                    <div className="overflow-x-auto">
                        <table className="w-full border-collapse text-left text-sm">
                            <thead>
                                <tr className="bg-secondary/40 border-b border-border font-poppins font-semibold text-text-primary">
                                    <th className="p-4 w-32">Kode Penyakit</th>
                                    <th className="p-4">Nama Penyakit</th>
                                    <th className="p-4">Deskripsi Ringkas</th>
                                    <th className="p-4 w-28 text-center">Status</th>
                                    <th className="p-4 w-32 text-center">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {penyakits.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="p-6 text-center text-xs text-text-secondary">
                                            Belum ada data penyakit kehamilan.
                                        </td>
                                    </tr>
                                ) : (
                                    paginatedPenyakits.map((penyakit) => (
                                        <tr key={penyakit.id} className="hover:bg-secondary/10 transition-colors">
                                            <td className="p-4">
                                                <span className="font-mono font-bold text-primary tracking-wide">
                                                    {penyakit.kode_penyakit}
                                                </span>
                                            </td>
                                            <td className="p-4 text-text-primary font-bold">
                                                {penyakit.nama_penyakit}
                                            </td>
                                            <td className="p-4 text-text-secondary font-light line-clamp-2 leading-relaxed">
                                                {penyakit.deskripsi}
                                            </td>
                                            <td className="p-4 text-center">
                                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                                                    penyakit.is_active
                                                        ? 'bg-emerald-50 text-emerald-600'
                                                        : 'bg-rose-50 text-rose-600'
                                                }`}>
                                                    {penyakit.is_active ? 'Aktif' : 'Nonaktif'}
                                                </span>
                                            </td>
                                            <td className="p-4 text-center">
                                                <div className="flex items-center justify-center gap-2">
                                                    <button
                                                        onClick={() => openEditModal(penyakit)}
                                                        className="p-1.5 text-text-secondary hover:text-primary rounded-lg hover:bg-secondary transition-colors"
                                                        title="Ubah Penyakit"
                                                    >
                                                        <Edit2 className="w-4 h-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(penyakit.id, penyakit.kode_penyakit)}
                                                        className="p-1.5 text-text-secondary hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors"
                                                        title="Hapus Penyakit"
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
                    <TablePagination
                        currentPage={activePage}
                        totalPages={totalPages}
                        perPage={perPage}
                        totalItems={penyakits.length}
                        onPageChange={setCurrentPage}
                        onPerPageChange={(val) => {
                            setPerPage(val);
                            setCurrentPage(1);
                        }}
                    />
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
                                className="relative w-full max-w-2xl overflow-hidden rounded-3xl border border-border bg-surface p-6 shadow-xl z-10 max-h-[90vh] flex flex-col"
                            >
                                <div className="flex items-center justify-between border-b border-border pb-3 mb-4">
                                    <h3 className="font-poppins font-bold text-lg text-text-primary">
                                        {editMode ? 'Ubah Penyakit Kehamilan' : 'Tambah Penyakit Kehamilan'}
                                    </h3>
                                    <button
                                        onClick={closeModal}
                                        className="p-1.5 text-text-secondary hover:text-primary rounded-full hover:bg-secondary transition-colors"
                                    >
                                        <X className="w-5 h-5" />
                                    </button>
                                </div>

                                <form onSubmit={handleSubmit} className="space-y-4 overflow-y-auto flex-1 pr-2">
                                    {/* Grid Kode & Nama */}
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                        <div className="space-y-1 sm:col-span-1">
                                            <label htmlFor="kode_penyakit" className="text-xs font-semibold text-text-secondary uppercase">
                                                Kode Penyakit
                                            </label>
                                            <input
                                                id="kode_penyakit"
                                                type="text"
                                                value={data.kode_penyakit}
                                                onChange={e => setData('kode_penyakit', e.target.value.toUpperCase())}
                                                placeholder="P01"
                                                className="w-full rounded-xl border border-border px-4 py-2.5 text-sm bg-secondary/35 text-text-secondary font-mono uppercase cursor-not-allowed"
                                                required
                                                disabled={true}
                                            />
                                            {errors.kode_penyakit && (
                                                <p className="text-xs text-red-500 flex items-center gap-1 mt-1 font-poppins">
                                                    <AlertCircle className="w-3.5 h-3.5" />
                                                    {errors.kode_penyakit}
                                                </p>
                                            )}
                                        </div>

                                        <div className="space-y-1 sm:col-span-2">
                                            <label htmlFor="nama_penyakit" className="text-xs font-semibold text-text-secondary uppercase">
                                                Nama Penyakit
                                            </label>
                                            <input
                                                id="nama_penyakit"
                                                type="text"
                                                value={data.nama_penyakit}
                                                onChange={e => setData('nama_penyakit', e.target.value)}
                                                placeholder="Preeklampsia"
                                                className="w-full rounded-xl border border-border px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary font-poppins font-semibold"
                                                required
                                            />
                                            {errors.nama_penyakit && (
                                                <p className="text-xs text-red-500 flex items-center gap-1 mt-1 font-poppins">
                                                    <AlertCircle className="w-3.5 h-3.5" />
                                                    {errors.nama_penyakit}
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    {/* Deskripsi */}
                                    <div className="space-y-1">
                                        <label htmlFor="deskripsi" className="text-xs font-semibold text-text-secondary uppercase">
                                            Deskripsi Penyakit
                                        </label>
                                        <textarea
                                            id="deskripsi"
                                            value={data.deskripsi}
                                            onChange={e => setData('deskripsi', e.target.value)}
                                            placeholder="Penyakit preeklampsia adalah..."
                                            rows={2}
                                            className="w-full rounded-xl border border-border px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary font-poppins font-light leading-relaxed"
                                            required
                                        />
                                    </div>

                                    {/* Penyebab */}
                                    <div className="space-y-1">
                                        <label htmlFor="penyebab" className="text-xs font-semibold text-text-secondary uppercase">
                                            Penyebab Utama
                                        </label>
                                        <textarea
                                            id="penyebab"
                                            value={data.penyebab}
                                            onChange={e => setData('penyebab', e.target.value)}
                                            placeholder="Faktor penyebab meliputi..."
                                            rows={2}
                                            className="w-full rounded-xl border border-border px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary font-poppins font-light leading-relaxed"
                                            required
                                        />
                                    </div>

                                    {/* Pencegahan */}
                                    <div className="space-y-1">
                                        <label htmlFor="pencegahan" className="text-xs font-semibold text-text-secondary uppercase">
                                            Langkah Pencegahan
                                        </label>
                                        <textarea
                                            id="pencegahan"
                                            value={data.pencegahan}
                                            onChange={e => setData('pencegahan', e.target.value)}
                                            placeholder="Pencegahan meliputi pemeriksaan rutin..."
                                            rows={2}
                                            className="w-full rounded-xl border border-border px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary font-poppins font-light leading-relaxed"
                                            required
                                        />
                                    </div>

                                    {/* Solusi / Penanganan */}
                                    <div className="space-y-1">
                                        <label htmlFor="solusi" className="text-xs font-semibold text-text-secondary uppercase">
                                            Penanganan Awal / Solusi Medis
                                        </label>
                                        <textarea
                                            id="solusi"
                                            value={data.solusi}
                                            onChange={e => setData('solusi', e.target.value)}
                                            placeholder="Segera istirahat baring..."
                                            rows={2}
                                            className="w-full rounded-xl border border-border px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary font-poppins font-light leading-relaxed"
                                            required
                                        />
                                    </div>

                                    {/* Status Aktif Switch */}
                                    <div className="flex items-center justify-between p-3.5 rounded-xl border border-border bg-secondary/10">
                                        <div className="flex flex-col">
                                            <span className="text-xs font-semibold text-text-primary font-poppins">Status Aktif</span>
                                            <span className="text-[10px] text-text-secondary font-poppins">Penyakit diteliti saat skrining dan ditampilkan ke ibu hamil</span>
                                        </div>
                                        <label className="relative inline-flex items-center cursor-pointer select-none">
                                            <input
                                                type="checkbox"
                                                checked={data.is_active}
                                                onChange={e => setData('is_active', e.target.checked)}
                                                className="sr-only peer"
                                            />
                                            <div className="w-11 h-6 bg-secondary/50 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                                        </label>
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="pt-4 border-t border-border flex gap-3">
                                        <button
                                            type="submit"
                                            className="flex-1 py-2.5 rounded-xl bg-primary text-white font-poppins font-semibold text-sm hover:bg-primary-hover transition-all shadow-sm"
                                        >
                                            {editMode ? 'Simpan Perubahan' : 'Tambah Penyakit'}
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
