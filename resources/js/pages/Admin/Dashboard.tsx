import React from 'react';
import AuthenticatedLayout from '@/layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { Shield, Users, HeartPulse, BookOpen, ClipboardList, Clock, ArrowUpRight, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import DashboardCard from '@/components/shared/DashboardCard';
import axios from 'axios';

interface MonthlyChartData {
    name: number;
    consultations: number;
}

interface MonthsList {
    key: string;
    label: string;
}

interface DiseaseChartData {
    name: string;
    value: number;
}

interface RecentConsultation {
    id: number;
    user_name: string;
    tanggal: string;
    hasil: string;
    cf: number;
}

interface AdminDashboardProps {
    stats: {
        stats: {
            total_consultations: number;
            total_users: number;
            total_diseases: number;
            total_symptoms: number;
        };
        charts: {
            monthly: MonthlyChartData[];
            diseases: DiseaseChartData[];
            months_list: MonthsList[];
            selected_month: string;
        };
        recent: RecentConsultation[];
    };
}

const COLORS = ['#F48FB1', '#EC4899', '#A78BFA', '#60A5FA', '#34D399'];

export default function Dashboard({ stats }: AdminDashboardProps) {
    const kpis = stats.stats;
    const diseaseData = stats.charts.diseases;
    const recentConsults = stats.recent;

    // Local state for the daily chart filtering
    const [selectedMonth, setSelectedMonth] = React.useState(stats.charts.selected_month);
    const [chartData, setChartData] = React.useState<MonthlyChartData[]>(stats.charts.monthly);
    const [isLoading, setIsLoading] = React.useState(false);

    const handleMonthChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const month = e.target.value;
        setSelectedMonth(month);
        setIsLoading(true);
        axios.get(route('admin.dashboard.daily-chart'), { params: { month } })
            .then((response: any) => {
                setChartData(response.data.data);
            })
            .catch((err: any) => {
                console.error(err);
            })
            .finally(() => {
                setIsLoading(false);
            });
    };

    const getTicks = () => {
        const lastDay = chartData.length;
        const baseTicks = [1, 5, 10, 15, 20, 25];
        if (lastDay > 25) {
            baseTicks.push(30);
        }
        if (lastDay > 0 && !baseTicks.includes(lastDay)) {
            baseTicks.push(lastDay);
        }
        return baseTicks;
    };

    const getMonthLabel = () => {
        const monthObj = stats.charts.months_list.find(m => m.key === selectedMonth);
        return monthObj ? monthObj.label : '';
    };

    const kpiCards = [
        {
            title: 'Total Konsultasi',
            value: kpis.total_consultations,
            icon: HeartPulse,
            color: 'text-primary bg-primary/10',
            url: route('admin.history.index')
        },
        {
            title: 'Total Pengguna (Bunda)',
            value: kpis.total_users,
            icon: Users,
            color: 'text-blue-500 bg-blue-50',
            url: '#'
        },
        {
            title: 'Total Penyakit',
            value: kpis.total_diseases,
            icon: BookOpen,
            color: 'text-amber-500 bg-amber-50',
            url: route('admin.penyakit.index')
        },
        {
            title: 'Total Gejala Klinis',
            value: kpis.total_symptoms,
            icon: ClipboardList,
            color: 'text-emerald-500 bg-emerald-50',
            url: route('admin.gejala.index')
        }
    ];

    return (
        <AuthenticatedLayout header="Dashboard Admin">
            <Head title="Dashboard Admin - BundaCare" />

            <div className="space-y-8">
                {/* Greeting banner */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h2 className="font-poppins font-bold text-xl sm:text-2xl text-text-primary flex items-center gap-2">
                            <Shield className="w-6 h-6 text-primary" />
                            Selamat Datang Ibu Bidan 👋
                        </h2>
                        <p className="text-xs sm:text-sm text-text-secondary font-light">
                            Pantau riwayat hasil skrining Certainty Factor, statistik pengguna, dan kelola basis pengetahuan medis BundaCare.
                        </p>
                    </div>
                </div>

                {/* KPI Grid */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {kpiCards.map((kpi, idx) => {
                        const Icon = kpi.icon;
                        const CardContent = (
                            <motion.div
                                key={idx}
                                initial={{ opacity: 0, y: 15 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: idx * 0.05 }}
                                className={`rounded-2xl border border-border bg-surface p-6 shadow-sm flex items-center justify-between h-full transition-all duration-300 ${
                                    kpi.url !== '#'
                                        ? 'hover:border-primary/50 hover:shadow-md cursor-pointer group'
                                        : 'cursor-default'
                                }`}
                            >
                                <div className="space-y-1">
                                    <span className={`text-xs text-text-secondary font-medium tracking-wide uppercase transition-colors ${
                                        kpi.url !== '#' ? 'group-hover:text-primary' : ''
                                    }`}>
                                        {kpi.title}
                                    </span>
                                    <h3 className="font-poppins font-extrabold text-2xl text-text-primary">
                                        {kpi.value}
                                    </h3>
                                </div>
                                <div className={`flex items-center justify-center p-3 rounded-xl transition-all duration-300 ${kpi.color} ${
                                    kpi.url !== '#' ? 'group-hover:scale-110' : ''
                                }`}>
                                    <Icon className="w-6 h-6" />
                                </div>
                            </motion.div>
                        );

                        if (kpi.url === '#') {
                            return (
                                <div key={idx}>
                                    {CardContent}
                                </div>
                            );
                        }

                        return (
                            <Link key={idx} href={kpi.url} className="block no-underline">
                                {CardContent}
                            </Link>
                        );
                    })}
                </div>

                {/* Charts Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Area Chart Daily Trend */}
                    <div className="lg:col-span-2 rounded-2xl border border-border bg-surface p-5 shadow-sm space-y-4">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                            <h3 className="font-poppins font-semibold text-text-primary text-base flex items-center gap-2">
                                <Clock className="w-5 h-5 text-primary" />
                                Aktivitas Konsultasi Harian
                            </h3>
                            
                            {/* Dropdown Filter */}
                            <div className="flex items-center gap-2">
                                <label htmlFor="month-select" className="text-xs text-text-secondary font-medium">Bulan:</label>
                                <select
                                    id="month-select"
                                    value={selectedMonth}
                                    onChange={handleMonthChange}
                                    disabled={isLoading}
                                    className="text-xs rounded-xl border-border bg-surface text-text-primary py-1 px-3 focus:border-primary focus:ring-primary disabled:opacity-50"
                                >
                                    {stats.charts.months_list.map((m) => (
                                        <option key={m.key} value={m.key}>
                                            {m.label}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>
                        
                        <div className={`h-72 w-full transition-opacity duration-200 ${isLoading ? 'opacity-50 pointer-events-none' : 'opacity-100'}`}>
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 25 }}>
                                    <defs>
                                        <linearGradient id="colorConsults" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#F48FB1" stopOpacity={0.4}/>
                                            <stop offset="95%" stopColor="#F48FB1" stopOpacity={0}/>
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F3E8EE" />
                                    <XAxis 
                                        dataKey="name" 
                                        stroke="#6B7280" 
                                        fontSize={11} 
                                        tickLine={false} 
                                        ticks={getTicks()}
                                        label={{ 
                                            value: getMonthLabel(), 
                                            position: 'insideBottom', 
                                            offset: -10, 
                                            style: { fontSize: '11px', fill: '#6B7280', fontWeight: 500, fontFamily: 'Poppins' } 
                                        }}
                                    />
                                    <YAxis stroke="#6B7280" fontSize={11} tickLine={false} allowDecimals={false} />
                                    <Tooltip labelFormatter={(label) => `Tanggal ${label}`} />
                                    <Area type="monotone" dataKey="consultations" stroke="#EC4899" strokeWidth={2} fillOpacity={1} fill="url(#colorConsults)" name="Konsultasi" />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Pie Chart detected diseases */}
                    <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm space-y-4">
                        <h3 className="font-poppins font-semibold text-text-primary text-base flex items-center gap-2">
                            <HeartPulse className="w-5 h-5 text-primary" />
                            Penyakit Paling Sering Terdeteksi
                        </h3>
                        <div className="h-72 w-full flex flex-col justify-between items-center">
                            {diseaseData.length === 0 ? (
                                <div className="flex-1 flex items-center justify-center text-xs text-text-secondary">
                                    Belum ada data diagnosis.
                                </div>
                            ) : (
                                <>
                                    <div className="h-52 w-full">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <PieChart>
                                                <Pie
                                                    data={diseaseData}
                                                    cx="50%"
                                                    cy="50%"
                                                    innerRadius={50}
                                                    outerRadius={75}
                                                    paddingAngle={3}
                                                    dataKey="value"
                                                >
                                                    {diseaseData.map((entry, index) => (
                                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                                    ))}
                                                </Pie>
                                                <Tooltip />
                                            </PieChart>
                                        </ResponsiveContainer>
                                    </div>
                                    <div className="flex flex-wrap gap-x-3 gap-y-1.5 justify-center text-[10px] text-text-secondary font-medium">
                                        {diseaseData.map((entry, index) => (
                                            <div key={index} className="flex items-center gap-1">
                                                <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                                                <span>{entry.name} ({entry.value})</span>
                                            </div>
                                        ))}
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </div>

                {/* Recent Consultations Table */}
                <div className="rounded-2xl border border-border bg-surface overflow-hidden shadow-sm space-y-4 p-5">
                    <div className="flex items-center justify-between">
                        <h3 className="font-poppins font-semibold text-text-primary text-base flex items-center gap-2">
                            <Clock className="w-5 h-5 text-primary" />
                            Aktivitas Konsultasi Terbaru
                        </h3>
                        <Link
                            href={route('admin.history.index')}
                            className="flex items-center gap-1 text-xs font-semibold text-primary hover:text-primary-hover transition-colors"
                        >
                            <span>Lihat Semua</span>
                            <ArrowUpRight className="w-4 h-4" />
                        </Link>
                    </div>

                    <div className="overflow-x-auto border border-border rounded-xl">
                        <table className="w-full border-collapse text-left text-sm">
                            <thead>
                                <tr className="bg-secondary/40 border-b border-border font-poppins font-semibold text-text-primary">
                                    <th className="p-4">Tanggal</th>
                                    <th className="p-4">Nama Pengguna</th>
                                    <th className="p-4">Hasil Diagnosis</th>
                                    <th className="p-4 text-right">Nilai CF</th>
                                    <th className="p-4 text-center">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {recentConsults.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="p-6 text-center text-xs text-text-secondary">
                                            Belum ada aktivitas konsultasi.
                                        </td>
                                    </tr>
                                ) : (
                                    recentConsults.map((consult, idx) => (
                                        <tr key={idx} className="hover:bg-secondary/10 transition-colors">
                                            <td className="p-4 text-text-secondary text-xs">
                                                {consult.tanggal}
                                            </td>
                                            <td className="p-4 text-text-primary font-medium">
                                                {consult.user_name}
                                            </td>
                                            <td className="p-4 text-text-primary">
                                                {consult.hasil}
                                            </td>
                                            <td className="p-4 text-right font-mono font-bold text-primary">
                                                {consult.cf.toFixed(3)}
                                            </td>
                                            <td className="p-4 text-center">
                                                <Link
                                                    href={route('admin.history.show', { id: consult.id })}
                                                    className="inline-flex items-center gap-0.5 text-xs font-semibold text-primary hover:text-primary-hover"
                                                >
                                                    <span>Detail</span>
                                                    <ChevronRight className="w-3.5 h-3.5" />
                                                </Link>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
