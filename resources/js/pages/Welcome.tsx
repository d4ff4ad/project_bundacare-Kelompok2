import { PageProps } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { 
    HeartPulse, 
    ArrowRight, 
    ShieldAlert, 
    BookOpen, 
    Activity, 
    Clock, 
    Sparkles 
} from 'lucide-react';
import AppLogo from '@/components/shared/AppLogo';
import { motion } from 'framer-motion';

export default function Welcome({ auth }: PageProps) {
    const features = [
        {
            icon: <Activity className="w-6 h-6 text-pink-500" />,
            title: "Skrining Cepat & Adaptif",
            description: "Sistem tanya-jawab pintar yang menyesuaikan gejala Anda untuk meminimalkan pertanyaan dan memaksimalkan akurasi."
        },
        {
            icon: <HeartPulse className="w-6 h-6 text-pink-500" />,
            title: "Certainty Factor Pakar",
            description: "Menggunakan pembobotan klinis dari pakar obstetri untuk menghitung tingkat keyakinan (CF) diagnosis."
        },
        {
            icon: <BookOpen className="w-6 h-6 text-pink-500" />,
            title: "Direktori Edukasi",
            description: "Akses info lengkap seputar penyakit kehamilan, gejala, pencegahan, dan kapan harus segera ke dokter."
        },
        {
            icon: <Clock className="w-6 h-6 text-pink-500" />,
            title: "Riwayat Konsultasi",
            description: "Simpan riwayat deteksi awal Anda untuk memantau perkembangan kesehatan kehamilan dari waktu ke waktu."
        }
    ];

    const steps = [
        {
            step: "01",
            title: "Pilih Gejala",
            description: "Pilih gejala awal yang Anda rasakan pada menu skrining."
        },
        {
            step: "02",
            title: "Jawab Pertanyaan",
            description: "Jawab beberapa pertanyaan lanjutan tentang tingkat keparahan gejala."
        },
        {
            step: "03",
            title: "Lihat Hasil Analisis",
            description: "Dapatkan persentase kemungkinan diagnosis beserta rekomendasi tindakan."
        }
    ];

    return (
        <>
            <Head title="Sistem Pakar Kehamilan" />
            <div className="min-h-screen bg-gradient-to-br from-[#FFF0F3] via-[#FFF8F9] to-[#FFE5EC] dark:from-[#1F1318] dark:via-[#0F090B] dark:to-[#2D1B24] selection:bg-primary selection:text-white overflow-hidden">
                
                {/* Header/Navigation */}
                <header className="sticky top-0 z-50 backdrop-blur-md bg-white/45 dark:bg-[#0F090B]/45 border-b border-border">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                        <AppLogo />
                        
                        <nav className="flex items-center gap-4">
                            {auth.user ? (
                                <Link
                                    href={route('dashboard')}
                                    className="inline-flex items-center justify-center px-4 py-2 rounded-full text-sm font-semibold text-white bg-primary hover:bg-primary-hover shadow-md shadow-primary/20 transition-all duration-200"
                                >
                                    Dashboard
                                    <ArrowRight className="ml-1.5 w-4 h-4" />
                                </Link>
                            ) : (
                                <>
                                    <Link
                                        href={route('login')}
                                        className="text-sm font-medium text-text-secondary hover:text-primary transition-colors px-3 py-2"
                                    >
                                        Masuk
                                    </Link>
                                    <Link
                                        href={route('register')}
                                        className="inline-flex items-center justify-center px-4 py-2 rounded-full text-sm font-semibold text-white bg-primary hover:bg-primary-hover shadow-md shadow-primary/20 transition-all duration-200"
                                    >
                                        Daftar
                                    </Link>
                                </>
                            )}
                        </nav>
                    </div>
                </header>

                {/* Hero Section */}
                <section className="relative py-20 lg:py-28">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="grid lg:grid-cols-12 gap-12 items-center">
                            
                            {/* Hero Text */}
                            <div className="lg:col-span-7 flex flex-col items-start space-y-6 text-left">
                                <motion.div 
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.5 }}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary/10 text-primary-hover text-xs font-semibold tracking-wide uppercase"
                                >
                                    <Sparkles className="w-3.5 h-3.5" />
                                    Deteksi Dini Kehamilan Sehat
                                </motion.div>
                                
                                <motion.h1 
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.5, delay: 0.1 }}
                                    className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-gray-900 leading-tight"
                                >
                                    Ayo Cek Kesehatan Bunda <br />
                                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-hover to-pink-500">
                                        Penyakit Kehamilan
                                    </span>
                                </motion.h1>

                                <motion.p 
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.5, delay: 0.2 }}
                                    className="text-lg text-text-secondary max-w-xl leading-relaxed"
                                >
                                    BundaCare adalah sistem pakar interaktif berbasis Certainty Factor untuk mendeteksi risiko komplikasi kehamilan sejak dini secara aman, rahasia, dan terpercaya.
                                </motion.p>

                                <motion.div 
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.5, delay: 0.3 }}
                                    className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto"
                                >
                                    <Link
                                        href={auth.user ? route('consultation.index') : route('register')}
                                        className="inline-flex items-center justify-center px-8 py-3.5 rounded-full text-base font-bold text-white bg-primary hover:bg-primary-hover shadow-lg shadow-primary/30 transform hover:-translate-y-0.5 transition-all duration-200"
                                    >
                                        Mulai Skrining Gratis
                                        <ArrowRight className="ml-2 w-5 h-5" />
                                    </Link>
                                    <Link
                                        href={route('diseases.index')}
                                        className="inline-flex items-center justify-center px-8 py-3.5 rounded-full text-base font-bold text-text-primary bg-white hover:bg-secondary/40 border border-border hover:border-primary/30 transform hover:-translate-y-0.5 transition-all duration-200"
                                    >
                                        Edukasi Penyakit
                                    </Link>
                                </motion.div>
                            </div>

                            {/* Hero Image / Illustration */}
                            <div className="lg:col-span-5 relative flex justify-center">
                                <motion.div 
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ duration: 0.6, delay: 0.2 }}
                                    className="relative w-full max-w-md aspect-square rounded-3xl bg-gradient-to-tr from-primary/20 to-pink-100 p-8 flex items-center justify-center overflow-hidden border border-white/60 shadow-xl shadow-pink-100/50"
                                >
                                    {/* Decorative circles */}
                                    <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 rounded-full blur-2xl" />
                                    <div className="absolute bottom-0 left-0 w-32 h-32 bg-pink-300/30 rounded-full blur-2xl" />
                                    
                                    <div className="z-10 text-center space-y-6">
                                        <motion.div 
                                            animate={{ 
                                                y: [0, -10, 0] 
                                            }}
                                            transition={{ 
                                                duration: 3, 
                                                repeat: Infinity, 
                                                ease: "easeInOut" 
                                            }}
                                            className="inline-flex p-4 rounded-full bg-white shadow-lg text-primary transform hover:rotate-6 transition-transform duration-300"
                                        >
                                            <HeartPulse className="w-16 h-16" />
                                        </motion.div>
                                        <div className="space-y-2">
                                            <h3 className="font-bold text-lg text-gray-800">Sistem Pakar Certainty Factor</h3>
                                            <p className="text-sm text-text-secondary px-4">Mengintegrasikan pengetahuan bidan pakar untuk mendeteksi dini Anemia, Hipertensi, Preeklamsia, hingga Diabetes Gestasional.</p>
                                        </div>
                                        <div className="flex justify-center gap-2">
                                            <span className="px-2.5 py-1 rounded-full bg-white text-xs text-primary font-medium border border-pink-100 shadow-sm">Adaptif</span>
                                            <span className="px-2.5 py-1 rounded-full bg-white text-xs text-primary font-medium border border-pink-100 shadow-sm">Klinis</span>
                                            <span className="px-2.5 py-1 rounded-full bg-white text-xs text-primary font-medium border border-pink-100 shadow-sm">Responsif</span>
                                        </div>
                                    </div>
                                </motion.div>
                            </div>

                        </div>
                    </div>
                </section>

                {/* Features Section */}
                <section className="py-20 bg-white border-y border-border">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
                            <h2 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">
                                Keunggulan BundaCare
                            </h2>
                            <p className="text-lg text-text-secondary">
                                Dirancang secara khusus untuk memberikan pengalaman skrining awal yang nyaman, cepat, dan edukatif bagi ibu hamil.
                            </p>
                        </div>

                        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
                            {features.map((feat, idx) => (
                                <motion.div 
                                    key={idx}
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ duration: 0.5, delay: idx * 0.1 }}
                                    className="p-6 rounded-2xl bg-secondary/30 border border-transparent hover:border-primary/20 hover:bg-white hover:shadow-xl hover:shadow-pink-100/30 transition-all duration-300 group"
                                >
                                    <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center shadow-md shadow-pink-100 text-primary mb-5 group-hover:scale-110 transition-transform duration-300">
                                        {feat.icon}
                                    </div>
                                    <h3 className="font-bold text-lg text-gray-900 mb-2">{feat.title}</h3>
                                    <p className="text-sm text-text-secondary leading-relaxed">{feat.description}</p>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Midwife Profile Section */}
                <section className="py-20 bg-gradient-to-tr from-[#FFF5F7] to-[#FFF] border-b border-border">
                    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="grid md:grid-cols-12 gap-12 items-center">
                            
                            {/* Profile Image with modern frame */}
                            <div className="md:col-span-5 flex justify-center relative">
                                <div className="absolute inset-0 bg-primary/10 rounded-full blur-3xl transform -translate-x-4 -translate-y-4" />
                                <motion.div 
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    whileInView={{ opacity: 1, scale: 1 }}
                                    viewport={{ once: true }}
                                    transition={{ duration: 0.5 }}
                                    className="relative z-10 group"
                                >
                                    <div className="absolute -inset-4 rounded-3xl bg-gradient-to-tr from-primary/30 to-pink-300 opacity-30 blur-lg group-hover:opacity-50 transition-opacity duration-300" />
                                    <img 
                                        src="/images/bidan-neneng.png" 
                                        alt="Bidan Neneng Lendarmiyani"
                                        className="relative z-10 w-full max-w-[280px] sm:max-w-[320px] aspect-[4/5] object-cover rounded-2xl shadow-xl border-4 border-white transform group-hover:scale-[1.02] transition-transform duration-300"
                                    />
                                    {/* Small icon overlay */}
                                    <div className="absolute bottom-4 right-4 z-20 bg-white dark:bg-[#1F1318] p-3 rounded-2xl shadow-lg border border-pink-100 dark:border-pink-900/30 flex items-center justify-center text-primary">
                                        <HeartPulse className="w-6 h-6 animate-pulse" />
                                    </div>
                                </motion.div>
                            </div>

                            {/* Profile Text Details */}
                            <div className="md:col-span-7 flex flex-col items-start text-left space-y-6">
                                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary/10 text-primary-hover text-xs font-semibold tracking-wide uppercase">
                                    <Sparkles className="w-3.5 h-3.5" />
                                    Pakar Praktisi Kebidanan
                                </div>

                                <div className="space-y-3">
                                    <h2 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">
                                        Neneng Lendarmiyani, A.Md.Keb.
                                    </h2>
                                    <p className="text-sm text-primary font-medium tracking-wide uppercase">
                                        Bidan Mitra Utama BundaCare
                                    </p>
                                </div>

                                <p className="text-sm text-text-secondary leading-relaxed italic">
                                    "Kesehatan ibu hamil dan janin adalah kebahagiaan sejati saya. Melalui platform BundaCare, saya ingin memastikan setiap ibu memiliki akses skrining awal yang cepat dan andal, guna mewujudkan kehamilan yang sehat dan persalinan yang aman."
                                </p>

                                <div className="w-full border-t border-border pt-6 space-y-4">
                                    <div className="flex items-start gap-3">
                                        <div className="p-2.5 rounded-xl bg-pink-50 text-primary mt-0.5 border border-pink-100">
                                            <HeartPulse className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-sm text-gray-900">Alamat Praktik Mandiri Bidan (PMB)</h4>
                                            <p className="text-xs text-text-secondary mt-1 leading-relaxed">
                                                Kp. Hujung RT/RW 2, Desa Sukamukti, Kec. Cilawu
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                        </div>
                    </div>
                </section>

                {/* How it works Section */}
                <section className="py-20">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
                            <h2 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">
                                Cara Kerja Skrining
                            </h2>
                            <p className="text-lg text-text-secondary">
                                Tiga langkah mudah mendeteksi risiko komplikasi kehamilan Anda.
                            </p>
                        </div>

                        <div className="grid md:grid-cols-3 gap-8 relative">
                            {steps.map((st, idx) => (
                                <div key={idx} className="relative p-8 rounded-2xl bg-white border border-border shadow-sm flex flex-col items-start text-left">
                                    <span className="text-4xl font-extrabold text-primary/30 mb-4">{st.step}</span>
                                    <h3 className="font-bold text-xl text-gray-900 mb-2">{st.title}</h3>
                                    <p className="text-sm text-text-secondary leading-relaxed">{st.description}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Medical Disclaimer Banner */}
                <section className="max-w-5xl mx-auto px-4 pb-20">
                    <div className="p-6 sm:p-8 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 flex flex-col sm:flex-row items-start gap-4 shadow-sm">
                        <div className="p-3 bg-amber-100 text-amber-700 rounded-xl">
                            <ShieldAlert className="w-6 h-6" />
                        </div>
                        <div className="space-y-2">
                            <h4 className="font-bold text-base">Pemberitahuan Penting (Disclaimer Medis)</h4>
                            <p className="text-sm text-amber-800 leading-relaxed">
                                BundaCare adalah instrumen skrining dini berbasis sistem pakar, <strong>bukan pengganti pemeriksaan medis profesional</strong> dari dokter kandungan atau bidan. Hasil skrining ini hanya indikasi awal untuk membantu kesiapsiagaan Anda. Selalu konsultasikan kesehatan kehamilan Anda ke dokter secara rutin.
                            </p>
                        </div>
                    </div>
                </section>

                {/* Footer */}
                <footer className="bg-gray-900 text-gray-400 py-12 border-t border-gray-800">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-6">
                        <div className="flex items-center gap-2">
                            <HeartPulse className="text-primary w-6 h-6" />
                            <span className="font-bold text-white text-lg font-poppins">BundaCare</span>
                        </div>
                        <p className="text-xs text-gray-500">
                            &copy; {new Date().getFullYear()} BundaCare. Dibuat dengan cinta untuk kesehatan Ibu Hamil Indonesia.
                        </p>
                    </div>
                </footer>

            </div>
        </>
    );
}
