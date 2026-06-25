import React, { useState, useEffect } from 'react';
import AuthenticatedLayout from '@/layouts/AuthenticatedLayout';
import { Head, useForm } from '@inertiajs/react';
import { Plus, Edit2, Trash2, X, AlertCircle, Settings, Search, Filter, BookOpen, Layers, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import TablePagination from '@/components/shared/TablePagination';
import SearchableSelect from '@/components/shared/SearchableSelect';

interface Disease {
    id: number;
    kode_penyakit: string;
    nama_penyakit: string;
    is_active: boolean;
}

interface Symptom {
    id: number;
    kode_gejala: string;
    nama_gejala: string;
    priority_score?: number;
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
    // Layout and View States
    const [activeTab, setActiveTab] = useState<'disease' | 'table'>('disease');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [selectedId, setSelectedId] = useState<number | null>(null);

    // Tab 1: Disease-Centric States
    const [diseaseSearch, setDiseaseSearch] = useState('');
    const [selectedDiseaseId, setSelectedDiseaseId] = useState<number | null>(
        penyakits.length > 0 ? penyakits[0].id : null
    );

    // Tab 2: Flat Table States
    const [tableSearchQuery, setTableSearchQuery] = useState('');
    const [tableDiseaseFilter, setTableDiseaseFilter] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [perPage, setPerPage] = useState(10);

    // Form instance for main Modal (Create / Edit rule)
    const { data, setData, post, put, delete: destroy, errors, reset, clearErrors } = useForm({
        penyakit_id: '',
        gejala_id: '',
        cf_pakar: ''
    });

    // Form instance for quick add inline in Disease-Centric view
    const quickAddForm = useForm({
        penyakit_id: '',
        gejala_id: '',
        cf_pakar: ''
    });

    // Set selected disease id to first item if it becomes null and we have diseases
    useEffect(() => {
        if (selectedDiseaseId === null && penyakits.length > 0) {
            setSelectedDiseaseId(penyakits[0].id);
        }
    }, [penyakits]);

    // Keep quick add form disease_id synced with selected disease in tab
    useEffect(() => {
        if (selectedDiseaseId !== null) {
            quickAddForm.setData('penyakit_id', String(selectedDiseaseId));
        }
    }, [selectedDiseaseId]);

    // Helper options for SearchableSelect
    const diseaseOptions = penyakits.map(p => ({
        value: p.id,
        label: `[${p.kode_penyakit}] ${p.nama_penyakit}`
    }));

    const allSymptomOptions = gejalas.map(g => ({
        value: g.id,
        label: `[${g.kode_gejala}] ${g.nama_gejala}`
    }));

    // Calculate unlinked symptoms for the selected disease (for quick add list)
    const linkedRulesForSelectedDisease = rules.filter(r => r.penyakit_id === selectedDiseaseId);
    const linkedSymptomIds = linkedRulesForSelectedDisease.map(r => r.gejala_id);
    const unlinkedSymptoms = gejalas.filter(g => !linkedSymptomIds.includes(g.id));
    const quickAddSymptomOptions = unlinkedSymptoms.map(g => ({
        value: g.id,
        label: `[${g.kode_gejala}] ${g.nama_gejala}`
    }));

    // Filtered diseases for Left Sidebar in Disease-Centric view
    const filteredDiseases = penyakits.filter(p => {
        const query = diseaseSearch.toLowerCase();
        return p.nama_penyakit.toLowerCase().includes(query) || p.kode_penyakit.toLowerCase().includes(query);
    });

    // Filter rules for Tab 2 (Flat Table)
    const filteredRules = rules.filter(rule => {
        if (tableDiseaseFilter && String(rule.penyakit_id) !== tableDiseaseFilter) {
            return false;
        }
        if (tableSearchQuery) {
            const query = tableSearchQuery.toLowerCase();
            return (
                rule.penyakit.nama_penyakit.toLowerCase().includes(query) ||
                rule.penyakit.kode_penyakit.toLowerCase().includes(query) ||
                rule.gejala.nama_gejala.toLowerCase().includes(query) ||
                rule.gejala.kode_gejala.toLowerCase().includes(query)
            );
        }
        return true;
    });

    // Pagination calculations for Tab 2
    const totalPages = Math.ceil(filteredRules.length / perPage);
    const activePage = Math.min(currentPage, Math.max(1, totalPages));
    const paginatedRules = filteredRules.slice((activePage - 1) * perPage, activePage * perPage);

    // Modal control actions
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

    // Form handlers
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

    const handleQuickAddSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        quickAddForm.post(route('admin.knowledge.store'), {
            onSuccess: () => {
                quickAddForm.reset('gejala_id', 'cf_pakar');
                quickAddForm.clearErrors();
            }
        });
    };

    const handleDelete = (id: number, diseaseName: string, symptomName: string) => {
        if (confirm(`Apakah Anda yakin ingin menghapus hubungan antara ${diseaseName} dan ${symptomName}?`)) {
            destroy(route('admin.knowledge.destroy', { id }), {
                onSuccess: () => {
                    // Adjust current page if last item on page is deleted
                    const newTotal = filteredRules.length - 1;
                    const newTotalPages = Math.ceil(newTotal / perPage);
                    if (currentPage > newTotalPages && newTotalPages > 0) {
                        setCurrentPage(newTotalPages);
                    }
                }
            });
        }
    };

    const selectedDisease = penyakits.find(p => p.id === selectedDiseaseId);

    return (
        <AuthenticatedLayout header="Basis Pengetahuan">
            <Head title="Kelola CF Pakar - Admin BundaCare" />

            <div className="space-y-6 max-w-6xl mx-auto py-2 px-2 sm:px-0">
                {/* Page Title & Add Button */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h2 className="font-poppins font-bold text-xl sm:text-2xl text-text-primary flex items-center gap-2">
                            <Settings className="w-6 h-6 text-primary animate-spin-slow" />
                            Relasi Basis Pengetahuan & CF Pakar
                        </h2>
                        <p className="text-xs sm:text-sm text-text-secondary font-light">
                            Tentukan gejala klinis penyusun penyakit beserta nilai Certainty Factor (CF Pakar).
                        </p>
                    </div>
                    <button
                        onClick={openCreateModal}
                        className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-primary text-white font-poppins font-semibold text-sm hover:bg-primary-hover transition-all shadow-sm hover:shadow-md shrink-0 self-start sm:self-auto"
                    >
                        <Plus className="w-4 h-4 mr-1.5" />
                        Tambah Aturan
                    </button>
                </div>

                {/* Navigation Tabs */}
                <div className="flex border-b border-border gap-2">
                    <button
                        onClick={() => setActiveTab('disease')}
                        className={`px-4 py-2.5 font-poppins font-semibold text-sm border-b-2 transition-all flex items-center gap-2 ${
                            activeTab === 'disease'
                                ? 'border-primary text-primary'
                                : 'border-transparent text-text-secondary hover:text-text-primary'
                        }`}
                    >
                        <Layers className="w-4 h-4" />
                        Mode Per Penyakit
                    </button>
                    <button
                        onClick={() => setActiveTab('table')}
                        className={`px-4 py-2.5 font-poppins font-semibold text-sm border-b-2 transition-all flex items-center gap-2 ${
                            activeTab === 'table'
                                ? 'border-primary text-primary'
                                : 'border-transparent text-text-secondary hover:text-text-primary'
                        }`}
                    >
                        <BookOpen className="w-4 h-4" />
                        Semua Relasi (Tabel)
                    </button>
                </div>

                {/* TAB 1: DISEASE-CENTRIC VIEW */}
                {activeTab === 'disease' && (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:items-stretch">
                        {/* Sidebar: Disease List (col-span-5) */}
                        <div className="lg:col-span-5 rounded-2xl border border-border bg-surface shadow-sm overflow-hidden flex flex-col lg:h-[700px] max-h-[700px]">
                            {/* Search bar inside sidebar */}
                            <div className="p-4 border-b border-border bg-secondary/10 flex items-center gap-2">
                                <Search className="w-4 h-4 text-text-secondary" />
                                <input
                                    type="text"
                                    placeholder="Cari penyakit..."
                                    value={diseaseSearch}
                                    onChange={e => setDiseaseSearch(e.target.value)}
                                    className="w-full bg-transparent border-none text-sm p-0 focus:ring-0 focus:outline-none text-text-primary placeholder:text-text-secondary font-poppins"
                                />
                                {diseaseSearch && (
                                    <button
                                        onClick={() => setDiseaseSearch('')}
                                        className="text-text-secondary hover:text-text-primary"
                                    >
                                        <X className="w-4 h-4" />
                                    </button>
                                )}
                            </div>

                            {/* Disease List Items */}
                            <div className="overflow-y-auto divide-y divide-secondary/15 flex-1 no-scrollbar">
                                {filteredDiseases.length === 0 ? (
                                    <div className="p-6 text-center text-xs text-text-secondary font-poppins">
                                        Penyakit tidak ditemukan.
                                    </div>
                                ) : (
                                    filteredDiseases.map(disease => {
                                        const count = rules.filter(r => r.penyakit_id === disease.id).length;
                                        const isActive = selectedDiseaseId === disease.id;
                                        return (
                                            <button
                                                key={disease.id}
                                                onClick={() => setSelectedDiseaseId(disease.id)}
                                                className={`w-full text-left p-4 transition-all flex items-center justify-between gap-3 ${
                                                    isActive
                                                        ? 'bg-primary/10 border-l-4 border-primary'
                                                        : 'hover:bg-secondary/10 border-l-4 border-transparent'
                                                }`}
                                            >
                                                <div className="min-w-0 flex-1">
                                                    <span className="font-mono text-xs font-bold text-primary block">
                                                        {disease.kode_penyakit}
                                                    </span>
                                                    <span className={`font-poppins font-medium text-sm block break-words whitespace-normal ${isActive ? 'text-primary font-semibold' : 'text-text-primary'}`}>
                                                        {disease.nama_penyakit} {!disease.is_active && <span className="text-[9px] text-red-500 font-normal ml-1 bg-red-50 px-1.5 py-0.5 rounded border border-red-150 shrink-0 inline-block align-middle">Nonaktif</span>}
                                                    </span>
                                                </div>
                                                <span className={`px-2.5 py-1 text-xs font-semibold rounded-full shrink-0 ${
                                                    isActive ? 'bg-primary text-white' : 'bg-secondary text-text-secondary'
                                                }`}>
                                                    {count} Gejala
                                                </span>
                                            </button>
                                        );
                                    })
                                )}
                            </div>
                        </div>

                        {/* Detail Panel: Connected Symptoms & Quick Add (col-span-7) */}
                        <div className="lg:col-span-7 space-y-6 flex flex-col lg:h-[700px]">
                            {selectedDisease ? (
                                <>
                                    {/* Quick Add Symptom Form Card */}
                                    <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm space-y-4 shrink-0">
                                        <div className="flex items-center gap-2 border-b border-border pb-3">
                                            <CheckCircle2 className="w-5 h-5 text-primary shrink-0" />
                                            <h4 className="font-poppins font-bold text-sm text-text-primary">
                                                Hubungkan Gejala Baru ke {selectedDisease.nama_penyakit}
                                            </h4>
                                        </div>

                                        <form onSubmit={handleQuickAddSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
                                            {/* Gejala Autocomplete */}
                                            <div className="md:col-span-6 space-y-1">
                                                <label className="text-xs font-semibold text-text-secondary uppercase">
                                                    Pilih Gejala
                                                </label>
                                                <SearchableSelect
                                                    options={quickAddSymptomOptions}
                                                    value={quickAddForm.data.gejala_id}
                                                    onChange={val => quickAddForm.setData('gejala_id', val)}
                                                    placeholder="Ketik/Cari Gejala..."
                                                    disabled={quickAddSymptomOptions.length === 0}
                                                />
                                            </div>

                                            {/* CF Pakar */}
                                            <div className="md:col-span-3 space-y-1">
                                                <label className="text-xs font-semibold text-text-secondary uppercase flex justify-between">
                                                    <span>CF Pakar</span>
                                                    <span className="text-[9px] lowercase font-light">[-1 s/d 1]</span>
                                                </label>
                                                <input
                                                    type="number"
                                                    step="0.01"
                                                    min="-1.0"
                                                    max="1.0"
                                                    placeholder="0.8"
                                                    value={quickAddForm.data.cf_pakar}
                                                    onChange={e => quickAddForm.setData('cf_pakar', e.target.value)}
                                                    className="w-full rounded-xl border border-border px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary font-mono bg-surface"
                                                    required
                                                />
                                            </div>

                                            {/* Submit Button */}
                                            <div className="md:col-span-3">
                                                <button
                                                    type="submit"
                                                    disabled={!quickAddForm.data.gejala_id || !quickAddForm.data.cf_pakar || quickAddForm.processing}
                                                    className="w-full py-2.5 rounded-xl bg-primary text-white font-poppins font-semibold text-sm hover:bg-primary-hover disabled:opacity-40 transition-all shadow-sm flex items-center justify-center gap-1.5"
                                                >
                                                    <Plus className="w-4 h-4" />
                                                    Hubungkan
                                                </button>
                                            </div>
                                        </form>

                                        {quickAddForm.errors.cf_pakar && (
                                            <p className="text-xs text-red-500 flex items-center gap-1 font-poppins">
                                                <AlertCircle className="w-3.5 h-3.5" />
                                                {quickAddForm.errors.cf_pakar}
                                            </p>
                                        )}
                                        {unlinkedSymptoms.length === 0 && (
                                            <p className="text-xs text-emerald-500 font-poppins">
                                                Semua gejala klinis yang tersedia sudah dihubungkan ke penyakit ini.
                                            </p>
                                        )}
                                    </div>

                                    {/* Linked Symptoms Card */}
                                    <div className="rounded-2xl border border-border bg-surface shadow-sm overflow-hidden flex-1 flex flex-col min-h-0">
                                        <div className="p-4 sm:p-5 border-b border-border bg-secondary/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2 shrink-0">
                                            <div>
                                                <span className="font-mono text-xs font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-md">
                                                    {selectedDisease.kode_penyakit}
                                                </span>
                                                <h3 className="font-poppins font-bold text-lg text-text-primary mt-1">
                                                    Gejala Klinis: {selectedDisease.nama_penyakit}
                                                </h3>
                                            </div>
                                            <div className="text-xs text-text-secondary font-light">
                                                Total terhubung: {linkedRulesForSelectedDisease.length} gejala
                                            </div>
                                        </div>

                                        <div className="overflow-x-auto flex-1 overflow-y-auto relative no-scrollbar">
                                            <table className="w-full text-left text-sm">
                                                <thead className="sticky top-0 bg-surface z-10 shadow-sm">
                                                    <tr className="bg-secondary/20 border-b border-border font-poppins font-semibold text-text-primary">
                                                        <th className="p-4">Gejala Klinis (Kode)</th>
                                                        <th className="p-4 text-center w-28">CF Pakar</th>
                                                        <th className="p-4 text-center w-24">Aksi</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-secondary/15">
                                                    {linkedRulesForSelectedDisease.length === 0 ? (
                                                        <tr>
                                                            <td colSpan={3} className="p-8 text-center text-xs text-text-secondary font-poppins">
                                                                Belum ada gejala yang dihubungkan ke penyakit ini.
                                                            </td>
                                                        </tr>
                                                    ) : (
                                                        linkedRulesForSelectedDisease.map(rule => (
                                                            <tr key={rule.id} className="hover:bg-secondary/5 transition-colors">
                                                                <td className="p-4">
                                                                    <div className="font-medium text-text-primary text-sm">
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
                                                                    <div className="flex items-center justify-center gap-1">
                                                                        <button
                                                                            onClick={() => openEditModal(rule)}
                                                                            className="p-1.5 text-text-secondary hover:text-primary rounded-lg hover:bg-secondary transition-colors"
                                                                            title="Ubah Bobot CF"
                                                                        >
                                                                            <Edit2 className="w-4 h-4" />
                                                                        </button>
                                                                        <button
                                                                            onClick={() => handleDelete(rule.id, selectedDisease.nama_penyakit, rule.gejala.nama_gejala)}
                                                                            className="p-1.5 text-text-secondary hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors"
                                                                            title="Hapus Hubungan"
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
                                </>
                            ) : (
                                <div className="rounded-2xl border border-border bg-surface p-12 text-center text-text-secondary font-poppins shadow-sm lg:h-[700px] flex items-center justify-center">
                                    Silakan buat data penyakit terlebih dahulu di menu Kelola Penyakit.
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* TAB 2: FLAT TABLE VIEW */}
                {activeTab === 'table' && (
                    <div className="space-y-4">
                        {/* Search & Filter bar */}
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-2xl border border-border bg-surface shadow-sm">
                            {/* Text search */}
                            <div className="flex items-center gap-2 px-3 py-2 rounded-xl border border-border bg-surface md:w-80">
                                <Search className="w-4 h-4 text-text-secondary shrink-0" />
                                <input
                                    type="text"
                                    placeholder="Cari penyakit / gejala..."
                                    value={tableSearchQuery}
                                    onChange={e => {
                                        setTableSearchQuery(e.target.value);
                                        setCurrentPage(1);
                                    }}
                                    className="w-full bg-transparent border-none text-xs p-0 focus:ring-0 focus:outline-none text-text-primary font-poppins"
                                />
                                {tableSearchQuery && (
                                    <button
                                        onClick={() => setTableSearchQuery('')}
                                        className="text-text-secondary hover:text-text-primary"
                                    >
                                        <X className="w-4 h-4" />
                                    </button>
                                )}
                            </div>

                            {/* Disease Filter */}
                            <div className="flex items-center gap-2 text-xs text-text-secondary font-poppins">
                                <Filter className="w-4 h-4 text-text-secondary shrink-0" />
                                <span>Filter Penyakit:</span>
                                <select
                                    value={tableDiseaseFilter}
                                    onChange={e => {
                                        setTableDiseaseFilter(e.target.value);
                                        setCurrentPage(1);
                                    }}
                                    className="rounded-lg border border-border bg-surface px-3 py-1.5 text-xs text-text-primary focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer font-medium"
                                >
                                    <option value="">Semua Penyakit</option>
                                    {penyakits.map(p => (
                                        <option key={p.id} value={p.id}>[{p.kode_penyakit}] {p.nama_penyakit}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {/* Flat Table */}
                        <div className="rounded-2xl border border-border bg-surface overflow-hidden shadow-sm">
                            <div className="overflow-x-auto">
                                <table className="w-full border-collapse text-left text-sm">
                                    <thead>
                                        <tr className="bg-secondary/40 border-b border-border font-poppins font-semibold text-text-primary">
                                            <th className="p-4">Penyakit (Kode)</th>
                                            <th className="p-4">Gejala (Kode)</th>
                                            <th className="p-4 text-center w-28">CF Pakar</th>
                                            <th className="p-4 w-32 text-center">Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border">
                                        {filteredRules.length === 0 ? (
                                            <tr>
                                                <td colSpan={4} className="p-8 text-center text-xs text-text-secondary font-poppins">
                                                    Tidak ada relasi aturan basis pengetahuan yang cocok.
                                                </td>
                                            </tr>
                                        ) : (
                                            paginatedRules.map(rule => (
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
                            <TablePagination
                                currentPage={activePage}
                                totalPages={totalPages}
                                perPage={perPage}
                                totalItems={filteredRules.length}
                                onPageChange={setCurrentPage}
                                onPerPageChange={val => {
                                    setPerPage(val);
                                    setCurrentPage(1);
                                }}
                            />
                        </div>
                    </div>
                )}

                {/* DIALOG MODAL (Create / Edit rule) */}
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
                                className="relative w-full max-w-md rounded-3xl border border-border bg-surface p-6 shadow-xl z-10"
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
                                    
                                    {/* Penyakit Select (Searchable & Locked in edit mode) */}
                                    <div className="space-y-1">
                                        <label className="text-xs font-semibold text-text-secondary uppercase">
                                            Pilih Penyakit Kehamilan
                                        </label>
                                        <SearchableSelect
                                            options={diseaseOptions}
                                            value={data.penyakit_id}
                                            onChange={val => setData('penyakit_id', val)}
                                            placeholder="Ketik/Cari Penyakit..."
                                            disabled={editMode}
                                        />
                                    </div>

                                    {/* Gejala Select (Searchable & Locked in edit mode) */}
                                    <div className="space-y-1">
                                        <label className="text-xs font-semibold text-text-secondary uppercase">
                                            Pilih Gejala Klinis
                                        </label>
                                        <SearchableSelect
                                            options={allSymptomOptions}
                                            value={data.gejala_id}
                                            onChange={val => setData('gejala_id', val)}
                                            placeholder="Ketik/Cari Gejala..."
                                            disabled={editMode}
                                        />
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
                                            className="w-full rounded-xl border border-border px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary font-mono bg-surface"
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
