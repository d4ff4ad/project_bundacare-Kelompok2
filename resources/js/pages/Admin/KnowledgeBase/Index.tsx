import React, { useState } from 'react';
import AuthenticatedLayout from '@/layouts/AuthenticatedLayout';
import { Head, useForm } from '@inertiajs/react';
import { Plus, Edit2, Trash2, X, AlertCircle, Settings } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Disease {
    id: number;
    kode_penyakit: string;
    nama_penyakit: string;
}

interface Symptom {
    id: number;
    kode_gejala: string;
    nama_gejala: string;
}

interface Rule {
    id: number;
    penyakit_id: number;
    gejala_id: number;
    cf_pakar: number;
    penyakit: Disease;
    gejala: Symptom;
}

interface IndexProps {
    rules: Rule[];
    penyakits: Disease[];
    gejalas: Symptom[];
}

export default function Index({ rules, penyakits, gejalas }: IndexProps) {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [selectedId, setSelectedId] = useState<number | null>(null);

    const { data, setData, post, put, delete: destroy, errors, reset, clearErrors } = useForm({
        penyakit_id: '',
        gejala_id: '',
        cf_pakar: ''
    });

    const openCreateModal = () => {
        reset();
        clearErrors();
        setEditMode(false);
        setIsModalOpen(true);
    };

    const openEditModal = (rule: Rule) => {
        clearErrors();
        setData({
            penyakit_id: String(rule.penyakit_id),
            gejala_id: String(rule.gejala_id),
            cf_pakar: String(rule.cf_pakar)
        });
        setSelectedId(rule.id);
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
            put(route('admin.knowledge.update', { id: selectedId }), {
                onSuccess: () => closeModal()
            });
        } else {
            post(route('admin.knowledge.store'), {
                onSuccess: () => closeModal()
            });
        }
    };

    const handleDelete = (id: number, diseaseName: string, symptomName: string) => {
        if (confirm(`Apakah Anda yakin ingin menghapus aturan relasi antara ${diseaseName} dan ${symptomName}?`)) {
            destroy(route('admin.knowledge.destroy', { id }));
        }
    };

    return (
        <AuthenticatedLayout header="Basis Pengetahuan">
            <Head title="Kelola CF Pakar - Admin BundaCare" />

            <div className="space-y-6 max-w-5xl mx-auto py-2">
                {/* Header Section */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h2 className="font-poppins font-bold text-xl sm:text-2xl text-text-primary flex items-center gap-2">
                            <Settings className="w-6 h-6 text-primary" />
                            Relasi Basis Pengetahuan & CF Pakar
                        </h2>
                        <p className="text-xs sm:text-sm text-text-secondary font-light">
                            Tentukan gejala klinis penyusun penyakit beserta nilai keyakinan (Certainty Factor) dari Pakar Kesehatan.
                        </p>
                    </div>
                    <button
                        onClick={openCreateModal}
                        className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-primary text-white font-poppins font-semibold text-sm hover:bg-primary-hover transition-all shadow-sm hover:shadow-md"
                    >
                        <Plus className="w-4 h-4 mr-1.5" />
                        Tambah Aturan
                    </button>
                </div>

                {/* Rules Table */}
                <div className="rounded-2xl border border-border bg-surface overflow-hidden shadow-sm">
                    <div className="overflow-x-auto">
                        <table className="w-full border-collapse text-left text-sm">
                            <thead>
                                <tr className="bg-secondary/40 border-b border-border font-poppins font-semibold text-text-primary">
                                    <th className="p-4">Penyakit (Kode)</th>
                                    <th className="p-4">Gejala (Kode)</th>
                                    <th className="p-4 text-center">CF Pakar</th>
                                    <th className="p-4 w-32 text-center">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {rules.length === 0 ? (
                                    <tr>
                                        <td colSpan={4} className="p-6 text-center text-xs text-text-secondary">
                                            Belum ada relasi aturan basis pengetahuan.
                                        </td>
                                    </tr>
                                ) : (
                                    rules.map((rule) => (
                                        <tr key={rule.id} className="hover:bg-secondary/10 transition-colors">
                                            <td className="p-4">
                                                <div className="font-bold text-text-primary">
                                                    {rule.penyakit.nama_penyakit}
                                                </div>
                                                <span className="font-mono text-xs text-primary font-semibold">
                                                    {rule.penyakit.kode_penyakit}
                                                </span>
                                            </td>
                                            <td className="p-4">
                                                <div className="text-text-primary font-medium">
                                                    {rule.gejala.nama_gejala}
                                                </div>
                                                <span className="font-mono text-xs text-text-secondary">
                                                    {rule.gejala.kode_gejala}
                                                </span>
                                            </td>
                                            <td className="p-4 text-center">
                                                <span className="inline-block px-3 py-1 font-mono font-bold text-sm bg-primary/10 text-primary rounded-xl">
                                                    {rule.cf_pakar.toFixed(2)}
                                                </span>
                                            </td>
                                            <td className="p-4 text-center">
                                                <div className="flex items-center justify-center gap-2">
                                                    <button
                                                        onClick={() => openEditModal(rule)}
                                                        className="p-1.5 text-text-secondary hover:text-primary rounded-lg hover:bg-secondary transition-colors"
                                                        title="Ubah Bobot CF"
                                                    >
                                                        <Edit2 className="w-4 h-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(rule.id, rule.penyakit.nama_penyakit, rule.gejala.nama_gejala)}
                                                        className="p-1.5 text-text-secondary hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors"
                                                        title="Hapus Relasi"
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
                                        {editMode ? 'Ubah Nilai CF Pakar' : 'Tambah Hubungan Gejala'}
                                    </h3>
                                    <button
                                        onClick={closeModal}
                                        className="p-1.5 text-text-secondary hover:text-primary rounded-full hover:bg-secondary transition-colors"
                                    >
                                        <X className="w-5 h-5" />
                                    </button>
                                </div>

                                <form onSubmit={handleSubmit} className="space-y-4">
                                    
                                    {/* Penyakit Dropdown (Locked in edit mode) */}
                                    <div className="space-y-1">
                                        <label htmlFor="penyakit_id" className="text-xs font-semibold text-text-secondary uppercase">
                                            Pilih Penyakit Kehamilan
                                        </label>
                                        <select
                                            id="penyakit_id"
                                            value={data.penyakit_id}
                                            onChange={e => setData('penyakit_id', e.target.value)}
                                            className="w-full rounded-xl border border-border px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary font-poppins bg-surface"
                                            required
                                            disabled={editMode}
                                        >
                                            <option value="">-- Pilih Penyakit --</option>
                                            {penyakits.map(p => (
                                                <option key={p.id} value={p.id}>[{p.kode_penyakit}] {p.nama_penyakit}</option>
                                            ))}
                                        </select>
                                    </div>

                                    {/* Gejala Dropdown (Locked in edit mode) */}
                                    <div className="space-y-1">
                                        <label htmlFor="gejala_id" className="text-xs font-semibold text-text-secondary uppercase">
                                            Pilih Gejala Klinis
                                        </label>
                                        <select
                                            id="gejala_id"
                                            value={data.gejala_id}
                                            onChange={e => setData('gejala_id', e.target.value)}
                                            className="w-full rounded-xl border border-border px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary font-poppins bg-surface"
                                            required
                                            disabled={editMode}
                                        >
                                            <option value="">-- Pilih Gejala --</option>
                                            {gejalas.map(g => (
                                                <option key={g.id} value={g.id}>[{g.kode_gejala}] {g.nama_gejala}</option>
                                            ))}
                                        </select>
                                    </div>

                                    {/* CF Pakar Weight Input */}
                                    <div className="space-y-1">
                                        <div className="flex justify-between items-center">
                                            <label htmlFor="cf_pakar" className="text-xs font-semibold text-text-secondary uppercase">
                                                Nilai Keyakinan Pakar (CF Pakar)
                                            </label>
                                            <span className="text-[10px] text-text-secondary font-medium lowercase">Range: -1.0 s/d 1.0</span>
                                        </div>
                                        <input
                                            id="cf_pakar"
                                            type="number"
                                            step="0.01"
                                            min="-1.0"
                                            max="1.0"
                                            value={data.cf_pakar}
                                            onChange={e => setData('cf_pakar', e.target.value)}
                                            placeholder="0.80"
                                            className="w-full rounded-xl border border-border px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary font-mono"
                                            required
                                        />
                                        {errors.cf_pakar && (
                                            <p className="text-xs text-red-500 flex items-center gap-1 mt-1 font-poppins">
                                                <AlertCircle className="w-3.5 h-3.5" />
                                                {errors.cf_pakar}
                                            </p>
                                        )}
                                        {errors.penyakit_id && (
                                            <p className="text-xs text-red-500 flex items-center gap-1 mt-1 font-poppins">
                                                <AlertCircle className="w-3.5 h-3.5" />
                                                Kombinasi penyakit & gejala ini sudah terdaftar.
                                            </p>
                                        )}
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="pt-4 flex gap-3">
                                        <button
                                            type="submit"
                                            className="flex-1 py-2.5 rounded-xl bg-primary text-white font-poppins font-semibold text-sm hover:bg-primary-hover transition-all shadow-sm"
                                        >
                                            {editMode ? 'Simpan Bobot CF' : 'Tambahkan Hubungan'}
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
