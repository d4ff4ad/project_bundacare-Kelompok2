import React, { useEffect, useRef, useState } from 'react';
import AuthenticatedLayout from '@/layouts/AuthenticatedLayout';
import { Head, router } from '@inertiajs/react';
import { ArrowLeft, Send, Sparkles, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

interface Gejala {
    id: number;
    kode_gejala: string;
    nama_gejala: string;
}

interface Status {
    stage: 'screening' | 'validation' | 'diagnosis';
    answers: Record<number, number>;
    asked: number[];
    screening_asked: number[];
    candidate_diseases: Array<{ id: number; kode_penyakit: string; nama_penyakit: string }>;
    next_question: Gejala | null;
    cf_results: Array<{
        penyakit: { id: number; kode_penyakit: string; nama_penyakit: string };
        cf_hasil: number;
        percentage: number;
    }>;
    should_stop: boolean;
    progress: number;
}

interface ChatProps {
    status: Status;
    gejalas: Gejala[];
}

// Convert CF User values to Indonesian text labels
const getLabelFromCf = (cf: number | string, isScreening: boolean) => {
    const val = parseFloat(String(cf));
    if (isScreening) {
        return val > 0 ? 'Ya' : 'Tidak';
    }
    if (val === 0) return 'Tidak';
    if (val === 0.25) return 'Kurang Yakin';
    if (val === 0.5) return 'Cukup Yakin';
    if (val === 0.75) return 'Yakin';
    if (val === 1.0) return 'Sangat Yakin';
    return 'Tidak Tahu';
};

export default function Chat({ status, gejalas }: ChatProps) {
    const chatEndRef = useRef<HTMLDivElement>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Symptoms map for fast lookup
    const symptomsMap = React.useMemo(() => {
        const map: Record<number, string> = {};
        gejalas.forEach(g => {
            map[g.id] = g.nama_gejala;
        });
        return map;
    }, [gejalas]);

    // Auto scroll to bottom
    const scrollToBottom = () => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [status.asked, status.should_stop, status.next_question]);

    // Handle answer submission
    const handleAnswer = (cfUser: number) => {
        if (!status.next_question || isSubmitting) return;

        setIsSubmitting(true);
        router.post(route('consultation.answer'), {
            gejala_id: status.next_question.id,
            cf_user: cfUser
        }, {
            preserveScroll: true,
            onFinish: () => setIsSubmitting(false)
        });
    };

    // Handle back rollback
    const handleBack = () => {
        if (status.asked.length === 0 || isSubmitting) return;

        setIsSubmitting(true);
        router.post(route('consultation.back'), {}, {
            preserveScroll: true,
            onFinish: () => setIsSubmitting(false)
        });
    };

    // Handle finalize submission
    const handleSubmit = () => {
        setIsSubmitting(true);
        router.post(route('consultation.submit'), {}, {
            onFinish: () => setIsSubmitting(false)
        });
    };

    // CF Answers options list for validation
    const validationOptions = [
        { label: 'Sangat Yakin', value: 1.0, color: 'bg-emerald-50 hover:bg-emerald-100 text-emerald-600 border-emerald-200 focus:ring-emerald-400 dark:bg-emerald-950/30 dark:hover:bg-emerald-950/50 dark:text-emerald-400 dark:border-emerald-900/50' },
        { label: 'Yakin', value: 0.75, color: 'bg-teal-50 hover:bg-teal-100 text-teal-600 border-teal-200 focus:ring-teal-400 dark:bg-teal-950/30 dark:hover:bg-teal-950/50 dark:text-teal-400 dark:border-teal-900/50' },
        { label: 'Cukup Yakin', value: 0.5, color: 'bg-blue-50 hover:bg-blue-100 text-blue-600 border-blue-200 focus:ring-blue-400 dark:bg-blue-950/30 dark:hover:bg-blue-950/50 dark:text-blue-400 dark:border-blue-900/50' },
        { label: 'Kurang Yakin', value: 0.25, color: 'bg-amber-50 hover:bg-amber-100 text-amber-600 border-amber-200 focus:ring-amber-400 dark:bg-amber-950/30 dark:hover:bg-amber-950/50 dark:text-amber-400 dark:border-amber-900/50' },
        { label: 'Tidak', value: 0.0, color: 'bg-red-50 hover:bg-red-100 text-red-600 border-red-200 focus:ring-red-400 dark:bg-red-950/30 dark:hover:bg-red-950/50 dark:text-red-400 dark:border-red-900/50' },
    ];

    // Options for screening
    const screeningOptions = [
        { label: 'TIDAK', value: 0.0, color: 'bg-red-50 hover:bg-red-100 text-red-600 border-red-200 text-sm py-4 dark:bg-red-950/30 dark:hover:bg-red-950/50 dark:text-red-400 dark:border-red-900/50' },
        { label: 'YA', value: 1.0, color: 'bg-emerald-50 hover:bg-emerald-100 text-emerald-600 border-emerald-200 text-sm py-4 dark:bg-emerald-950/30 dark:hover:bg-emerald-950/50 dark:text-emerald-400 dark:border-emerald-900/50' }
    ];

    return (
        <AuthenticatedLayout header="Mulai Skrining">
            <Head title="Skrining Interaktif - BundaCare" />

            <div className="flex flex-col h-[calc(100vh-12rem)] md:h-[calc(100vh-10rem)] max-w-2xl mx-auto rounded-3xl border border-border bg-surface shadow-sm overflow-hidden">
                {/* Chat Top Header & Progress */}
                <div className="px-6 py-4 border-b border-border bg-secondary/30">
                    <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                            <Sparkles className="w-4 h-4 text-primary animate-pulse" />
                            <span className="font-poppins font-semibold text-text-primary text-sm mr-1">
                                Asisten BundaCare
                            </span>
                            {status.stage === 'screening' && (
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-100 text-blue-700 border border-blue-200">
                                    Tahap 1: Screening
                                </span>
                            )}
                            {status.stage === 'validation' && (
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-pink-100 text-pink-700 border border-pink-200 animate-pulse">
                                    Tahap 2: Validasi CF
                                </span>
                            )}
                            {status.stage === 'diagnosis' && (
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-100 text-emerald-700 border border-emerald-200">
                                    Tahap 3: Diagnosis
                                </span>
                            )}
                        </div>
                        <span className="text-xs text-text-secondary font-medium">
                            Pertanyaan ke-{status.asked.length + (status.should_stop ? 0 : 1)}
                        </span>
                    </div>
                    {/* Progress Bar */}
                    <div className="w-full bg-border h-2 rounded-full overflow-hidden">
                        <div 
                            className="bg-primary h-full transition-all duration-300 ease-out"
                            style={{ width: `${status.progress}%` }}
                        />
                    </div>
                </div>

                {/* Chat Area Scroll Container */}
                <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
                    {/* Welcome Bot Bubble */}
                    <div className="flex justify-start">
                        <div className="max-w-[85%] rounded-2xl rounded-tl-none bg-secondary/80 text-text-primary p-4 text-sm leading-relaxed shadow-sm">
                            Halo Bunda. Mari mulai melakukan skrining kesehatan kehamilan Bunda. 
                            Saya akan menanyakan beberapa gejala klinis. Mohon dijawab sejujurnya sesuai kondisi Bunda saat ini.
                        </div>
                    </div>

                    {/* Reconstruct chat history */}
                    {status.asked.map((gejalaId, index) => {
                        const symptomName = symptomsMap[gejalaId] || 'Gejala tidak dikenal';
                        const userAnswer = status.answers[gejalaId];
                        const isScreeningQuestion = status.screening_asked.includes(gejalaId);
                        return (
                            <React.Fragment key={index}>
                                {/* Bot message */}
                                <div className="flex justify-start">
                                    <div className="max-w-[85%] rounded-2xl rounded-tl-none bg-secondary/80 text-text-primary p-4 text-sm leading-relaxed shadow-sm">
                                        Apakah Bunda mengalami gejala: <strong className="text-primary font-semibold">{symptomName}</strong>?
                                    </div>
                                </div>
                                {/* User answer message */}
                                <div className="flex justify-end">
                                    <div className="max-w-[80%] rounded-2xl rounded-tr-none bg-primary text-white p-4 text-sm font-poppins leading-relaxed shadow-sm">
                                        {getLabelFromCf(userAnswer, isScreeningQuestion)}
                                    </div>
                                </div>
                            </React.Fragment>
                        );
                    })}

                    {/* Next Question / Stop Condition */}
                    {isSubmitting ? (
                        <div className="flex justify-start">
                            <div className="flex items-center gap-2 max-w-[85%] rounded-2xl rounded-tl-none bg-secondary/80 text-text-secondary p-4 text-sm shadow-sm">
                                <Loader2 className="w-4 h-4 animate-spin text-primary" />
                                <span>Menyinkronkan jawaban...</span>
                            </div>
                        </div>
                    ) : (
                        <>
                            {!status.should_stop && status.next_question && (
                                <motion.div 
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="flex justify-start"
                                >
                                    <div className="max-w-[85%] rounded-2xl rounded-tl-none bg-secondary/80 text-text-primary p-4 text-sm leading-relaxed shadow-sm">
                                        {status.stage === 'screening' ? (
                                            <>
                                                Apakah Bunda mengalami gejala: <strong className="text-primary font-semibold">{status.next_question.nama_gejala}</strong>?
                                            </>
                                        ) : (
                                            <>
                                                Seberapa yakin Bunda mengalami gejala: <strong className="text-primary font-semibold">{status.next_question.nama_gejala}</strong>?
                                            </>
                                        )}
                                    </div>
                                </motion.div>
                            )}

                            {status.should_stop && (
                                <motion.div 
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="flex justify-start"
                                >
                                    <div className="max-w-[85%] rounded-2xl rounded-tl-none bg-secondary/80 text-text-primary p-4 text-sm leading-relaxed shadow-sm border border-emerald-100">
                                        Terima kasih Bunda. Data gejala yang Bunda rasakan sudah cukup bagi sistem Certainty Factor kami untuk membuat analisis risiko awal. Silakan klik tombol di bawah untuk melihat hasil lengkapnya.
                                    </div>
                                </motion.div>
                            )}
                        </>
                    )}

                    <div ref={chatEndRef} />
                </div>

                {/* Chat Controls Footer */}
                <div className="p-4 border-t border-border bg-surface">
                    {/* Back Button (Only if user has answered at least 1 question) */}
                    {status.asked.length > 0 && !status.should_stop && (
                        <button
                            onClick={handleBack}
                            disabled={isSubmitting}
                            className="flex items-center gap-1.5 text-xs text-text-secondary hover:text-primary transition-colors mb-3 px-1 disabled:opacity-50"
                        >
                            <ArrowLeft className="w-3.5 h-3.5" />
                            <span>Koreksi jawaban sebelumnya</span>
                        </button>
                    )}

                    {/* Answer Options / Finalize */}
                    {!status.should_stop ? (
                        status.stage === 'screening' ? (
                            <div className="grid grid-cols-2 gap-3">
                                {screeningOptions.map((opt, idx) => (
                                    <button
                                        key={idx}
                                        onClick={() => handleAnswer(opt.value)}
                                        disabled={isSubmitting || !status.next_question}
                                        className={cn(
                                            "py-3.5 px-4 rounded-2xl font-poppins font-bold border text-center transition-all shadow-sm hover:-translate-y-0.5 disabled:opacity-50 disabled:pointer-events-none active:scale-95",
                                            opt.color
                                        )}
                                    >
                                        {opt.label}
                                    </button>
                                ))}
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
                                {validationOptions.map((opt, idx) => (
                                    <button
                                        key={idx}
                                        onClick={() => handleAnswer(opt.value)}
                                        disabled={isSubmitting || !status.next_question}
                                        className={cn(
                                            "py-3 px-2 rounded-xl text-xs font-poppins font-semibold border text-center transition-all shadow-sm hover:-translate-y-0.5 disabled:opacity-50 disabled:pointer-events-none active:scale-95",
                                            opt.color
                                        )}
                                    >
                                        {opt.label}
                                    </button>
                                ))}
                            </div>
                        )
                    ) : (
                        <div className="flex gap-3">
                            {status.asked.length > 0 && (
                                <button
                                    onClick={handleBack}
                                    disabled={isSubmitting}
                                    className="inline-flex items-center justify-center p-3 rounded-2xl border border-border text-text-secondary hover:bg-secondary hover:text-primary transition-all disabled:opacity-50"
                                    title="Koreksi jawaban sebelumnya"
                                >
                                    <ArrowLeft className="w-5 h-5" />
                                </button>
                            )}
                            <button
                                onClick={handleSubmit}
                                disabled={isSubmitting}
                                className="flex-1 inline-flex items-center justify-center py-3.5 rounded-2xl bg-primary text-white font-poppins font-semibold hover:bg-primary-hover transition-all shadow-sm hover:shadow-md disabled:opacity-50"
                            >
                                {isSubmitting ? (
                                    <>
                                        <Loader2 className="w-5 h-5 animate-spin mr-2" />
                                        Menganalisis Gejala...
                                    </>
                                ) : (
                                    <>
                                        <Send className="w-4 h-4 mr-2" />
                                        Lihat Hasil Diagnosis
                                    </>
                                )}
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
