<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class PenyakitDanGejalaSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // 1. Seed Users
        DB::table('users')->insert([
            [
                'name' => 'Admin BundaCare',
                'email' => 'admin@bundacare.com',
                'password' => Hash::make('password'),
                'role' => 'admin',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'name' => 'Bunda Maria',
                'email' => 'bunda@bundacare.com',
                'password' => Hash::make('password'),
                'role' => 'user',
                'created_at' => now(),
                'updated_at' => now(),
            ]
        ]);

        // 2. Seed Gejala (G001 - G060)
        $gejalas = [
            ['kode_gejala' => 'G001', 'nama_gejala' => 'Mual'],
            ['kode_gejala' => 'G002', 'nama_gejala' => 'Muntah'],
            ['kode_gejala' => 'G003', 'nama_gejala' => 'Mudah lelah'],
            ['kode_gejala' => 'G004', 'nama_gejala' => 'Pusing (sakit kepala)'],
            ['kode_gejala' => 'G005', 'nama_gejala' => 'Sesak nafas'],
            ['kode_gejala' => 'G006', 'nama_gejala' => 'Kenaikan tekanan darah'],
            ['kode_gejala' => 'G007', 'nama_gejala' => 'Demam'],
            ['kode_gejala' => 'G008', 'nama_gejala' => 'Wajah pucat'],
            ['kode_gejala' => 'G009', 'nama_gejala' => 'Lemas/letih lesu yang berkelanjutan'],
            ['kode_gejala' => 'G010', 'nama_gejala' => 'Mimisan (keluar darah dari hidung)'],
            ['kode_gejala' => 'G011', 'nama_gejala' => 'Pertambahan berat badan lebih besar'],
            ['kode_gejala' => 'G012', 'nama_gejala' => 'Terdapat bercak darah (spotting)'],
            ['kode_gejala' => 'G013', 'nama_gejala' => 'Tegangnya payudara'],
            ['kode_gejala' => 'G014', 'nama_gejala' => 'Kejang'],
            ['kode_gejala' => 'G015', 'nama_gejala' => 'Rasa haus/lapar yang berlebihan'],
            ['kode_gejala' => 'G016', 'nama_gejala' => 'Mata berkunang-kunang'],
            ['kode_gejala' => 'G017', 'nama_gejala' => 'Kehilangan nafsu makan'],
            ['kode_gejala' => 'G018', 'nama_gejala' => 'Sering buang air kecil'],
            ['kode_gejala' => 'G019', 'nama_gejala' => 'Rahim ibu tumbuh lebih cepat daripada yang seharusnya'],
            ['kode_gejala' => 'G020', 'nama_gejala' => 'Kesadaran menurun (lemah)'],
            ['kode_gejala' => 'G021', 'nama_gejala' => 'Penglihatan menjadi kabur'],
            ['kode_gejala' => 'G022', 'nama_gejala' => 'Sakit di perut bagian kanan atas'],
            ['kode_gejala' => 'G023', 'nama_gejala' => 'Keluarnya cairan disertai bau yang khas'],
            ['kode_gejala' => 'G024', 'nama_gejala' => 'Nyeri kepala di daerah frontal'],
            ['kode_gejala' => 'G025', 'nama_gejala' => 'Sering gelisah'],
            ['kode_gejala' => 'G026', 'nama_gejala' => 'Wajah merah'],
            ['kode_gejala' => 'G027', 'nama_gejala' => 'Tengkuk terasa pegal'],
            ['kode_gejala' => 'G028', 'nama_gejala' => 'Mudah marah'],
            ['kode_gejala' => 'G029', 'nama_gejala' => 'Telinga berdengung'],
            ['kode_gejala' => 'G030', 'nama_gejala' => 'Sukar tidur'],
            ['kode_gejala' => 'G031', 'nama_gejala' => 'Rasa berat di tengkuk'],
            ['kode_gejala' => 'G032', 'nama_gejala' => 'Nyeri di daerah organ hati'],
            ['kode_gejala' => 'G033', 'nama_gejala' => 'Tidak menstruasi'],
            ['kode_gejala' => 'G034', 'nama_gejala' => 'Nyeri pada seluruh bagian perut'],
            ['kode_gejala' => 'G035', 'nama_gejala' => 'Syok'],
            ['kode_gejala' => 'G036', 'nama_gejala' => 'Nyeri bahu'],
            ['kode_gejala' => 'G037', 'nama_gejala' => 'Nyeri perut yang disertai perut menegang.'],
            ['kode_gejala' => 'G038', 'nama_gejala' => 'Tidak enak badan'],
            ['kode_gejala' => 'G039', 'nama_gejala' => 'Merasa lemas (tidak fit)'],
            ['kode_gejala' => 'G040', 'nama_gejala' => 'Perut tidak nyaman'],
            ['kode_gejala' => 'G041', 'nama_gejala' => 'Tubuh terasa loyo'],
            ['kode_gejala' => 'G042', 'nama_gejala' => 'Nyeri di bagian tengah perut'],
            ['kode_gejala' => 'G043', 'nama_gejala' => 'Perut mulas/tegang yang teramat sangat'],
            ['kode_gejala' => 'G044', 'nama_gejala' => 'Keluarnya bercak-bercak darah terus-menerus'],
            ['kode_gejala' => 'G045', 'nama_gejala' => 'Mengeluarkan gumpalan berwarna keabuan-abuan dari vagina'],
            ['kode_gejala' => 'G046', 'nama_gejala' => 'Punya riwayat keguguran'],
            ['kode_gejala' => 'G047', 'nama_gejala' => 'Saat hamil mengalami perdarahan'],
            ['kode_gejala' => 'G048', 'nama_gejala' => 'Pembesaran kelenjar limfa dileher bagian belakang'],
            ['kode_gejala' => 'G049', 'nama_gejala' => 'Rasa sakit di otot'],
            ['kode_gejala' => 'G050', 'nama_gejala' => 'Gangguan penglihatan'],
            ['kode_gejala' => 'G051', 'nama_gejala' => 'Pembengkakan kelanjar getah bening di bagian belakang leher'],
            ['kode_gejala' => 'G052', 'nama_gejala' => 'Bintik-bintik (ruam) muncul di wajah'],
            ['kode_gejala' => 'G053', 'nama_gejala' => 'Gatal'],
            ['kode_gejala' => 'G054', 'nama_gejala' => 'Kulit mengelupas halus'],
            ['kode_gejala' => 'G055', 'nama_gejala' => 'Pendarahan dari liang sanggama'],
            ['kode_gejala' => 'G056', 'nama_gejala' => 'Terjadi pembesaran perut'],
            ['kode_gejala' => 'G057', 'nama_gejala' => 'Bertambahnya ukuran rahim yang lambat'],
            ['kode_gejala' => 'G058', 'nama_gejala' => 'Tidak dapat melihat cahaya yang terang'],
            ['kode_gejala' => 'G059', 'nama_gejala' => 'Sedikit buang air kecil (BAK)'],
            ['kode_gejala' => 'G060', 'nama_gejala' => 'Cenderung mudah cedera']
        ];

        foreach ($gejalas as $gejala) {
            DB::table('gejalas')->insert(array_merge($gejala, [
                'created_at' => now(),
                'updated_at' => now()
            ]));
        }

        // 3. Seed Penyakit (P01 - P12)
        $penyakits = [
            [
                'kode_penyakit' => 'P01',
                'nama_penyakit' => 'Kehamilan Ektopik',
                'deskripsi' => 'Kehamilan ektopik adalah kehamilan yang terjadi di luar rongga rahim, paling sering terjadi di dalam saluran telur (tuba falopi). Ini adalah kondisi gawat darurat yang dapat mengancam nyawa jika saluran telur pecah dan memicu perdarahan hebat.',
                'penyebab' => 'Penyebab utama meliputi kerusakan atau penyumbatan saluran tuba falopi akibat radang panggul (PID), endometriosis, operasi panggul sebelumnya, atau cacat bawaan.',
                'pencegahan' => 'Pencegahan mencakup menghindari infeksi menular seksual (IMS) dengan seks aman, tidak merokok, dan segera mengobati infeksi panggul.',
                'solusi' => 'Penanganan segera di rumah sakit, baik melalui obat-obatan khusus (methotrexate) jika terdeteksi sangat awal dan belum pecah, atau operasi bedah (laparoskopi/laparotomi) jika terjadi perdarahan aktif.'
            ],
            [
                'kode_penyakit' => 'P02',
                'nama_penyakit' => 'Anemia Kehamilan',
                'deskripsi' => 'Anemia kehamilan adalah kondisi di mana jumlah sel darah merah atau hemoglobin (Hb) dalam darah berada di bawah normal (< 11 g/dL), sehingga tidak mampu membawa oksigen yang cukup ke jaringan tubuh dan janin.',
                'penyebab' => 'Kekurangan zat besi (penyebab paling sering), kekurangan asam folat atau vitamin B12, serta peningkatan volume darah selama hamil yang mengencerkan sel darah merah.',
                'pencegahan' => 'Mengkonsumsi makanan tinggi zat besi (daging merah, bayam, kacang-kacangan), mengkonsumsi suplemen zat besi dan asam folat sejak awal kehamilan, serta minum vitamin C untuk membantu penyerapan zat besi.',
                'solusi' => 'Mengkonsumsi tablet tambah darah (TTD) secara teratur dengan dosis yang disesuaikan oleh bidan atau dokter, serta perbaikan gizi dengan makanan kaya protein dan zat besi.'
            ],
            [
                'kode_penyakit' => 'P03',
                'nama_penyakit' => 'Kehamilan Ganda (Gemelli)',
                'deskripsi' => 'Kehamilan ganda (Gemelli) adalah kehamilan dengan dua janin atau lebih di dalam rahim sekaligus.',
                'penyebab' => 'Faktor genetik (keturunan kembar dari pihak ibu), usia ibu di atas 30 tahun saat hamil, atau penggunaan teknologi reproduksi berbantuan (seperti IVF/bayi tabung).',
                'pencegahan' => 'Tidak dapat dicegah secara alami, melainkan memerlukan pemantauan ketat melalui USG secara berkala guna mengantisipasi risiko kelahiran prematur.',
                'solusi' => 'Meningkatkan porsi nutrisi dan istirahat, kontrol kehamilan lebih sering (ANC intensif), dan mempersiapkan persalinan yang aman (biasanya di rumah sakit rujukan karena risiko tinggi).'
            ],
            [
                'kode_penyakit' => 'P04',
                'nama_penyakit' => 'Premature Rupture of Membranes (PROM)',
                'deskripsi' => 'Premature Rupture of Membranes (PROM) atau Ketuban Pecah Dini (KPD) adalah kondisi pecahnya selaput ketuban sebelum tanda-tanda persalinan dimulai.',
                'penyebab' => 'Infeksi pada rahim atau vagina, peregangan rahim berlebih (seperti air ketuban banyak atau hamil kembar), kebiasaan merokok, atau riwayat PROM sebelumnya.',
                'pencegahan' => 'Mengobati infeksi saluran kemih dan vagina sejak dini, menghindari asap rokok, serta menjaga higienitas area intim selama kehamilan.',
                'solusi' => 'Segera ke rumah sakit. Penanganan tergantung usia kehamilan, meliputi pemberian antibiotik untuk mencegah infeksi janin, tirah baring, atau induksi persalinan segera jika usia kehamilan sudah matang.'
            ],
            [
                'kode_penyakit' => 'P05',
                'nama_penyakit' => 'Gestational Diabetes',
                'deskripsi' => 'Diabetes gestasional adalah kondisi kadar gula darah tinggi yang terjadi pertama kali selama masa kehamilan dan biasanya akan kembali normal setelah melahirkan.',
                'penyebab' => 'Perubahan hormon selama kehamilan yang membuat sel-sel tubuh menjadi resisten terhadap insulin, sehingga tubuh kesulitan mengubah gula darah menjadi energi.',
                'pencegahan' => 'Menerapkan pola makan sehat rendah gula dan tinggi serat, rutin berolahraga ringan (seperti jalan kaki), dan menjaga kenaikan berat badan selama hamil agar tetap dalam batas normal.',
                'solusi' => 'Memantau kadar gula darah mandiri secara rutin, konseling gizi dan perencanaan menu makanan sehat, olahraga teratur, dan jika kadar gula tetap tinggi, dokter mungkin akan memberikan terapi suntik insulin.'
            ],
            [
                'kode_penyakit' => 'P06',
                'nama_penyakit' => 'Pregnancy Induced Hypertension (PIH)',
                'deskripsi' => 'Pregnancy Induced Hypertension (PIH) atau Hipertensi Gestasional adalah kondisi tekanan darah tinggi (>140/90 mmHg) yang berkembang setelah usia kehamilan 20 minggu pada wanita yang sebelumnya memiliki tekanan darah normal, tanpa disertai proteinuria.',
                'penyebab' => 'Belum diketahui pasti, diduga terkait dengan faktor vaskular plasenta, riwayat keluarga, usia ibu ekstrem, atau obesitas.',
                'pencegahan' => 'Pemeriksaan rutin tekanan darah, pola makan seimbang rendah garam, istirahat cukup, dan menjaga berat badan.',
                'solusi' => 'Tirah baring (bed rest) miring kiri, pembatasan aktivitas fisik berat, obat antihipertensi aman bagi janin, dan pemantauan berkala guna mencegah berkembang menjadi preeklampsia.'
            ],
            [
                'kode_penyakit' => 'P07',
                'nama_penyakit' => 'Eklampsia',
                'deskripsi' => 'Eklampsia adalah komplikasi preeklampsia yang parah dan darurat, ditandai dengan munculnya kejang-kejang pada ibu hamil, yang dapat memicu koma atau kematian pada ibu maupun janin.',
                'penyebab' => 'Eklampsia berkembang dari preeklampsia yang tidak terkontrol atau terlambat dideteksi, memicu pembengkakan otak dan gangguan saraf pusat.',
                'pencegahan' => 'Deteksi dini preeklampsia, pemberian Magnesium Sulfat (MgSO4) profilaksis pada preeklampsia berat, dan kontrol rutin tekanan darah.',
                'solusi' => 'Penanganan kegawatdaruratan di rumah sakit (ICU), pemberian MgSO4 intravena untuk menghentikan kejang, kontrol tekanan darah agresif, dan persalinan segera tanpa memandang usia kehamilan.'
            ],
            [
                'kode_penyakit' => 'P08',
                'nama_penyakit' => 'Preeklampsia',
                'deskripsi' => 'Preeklampsia adalah komplikasi kehamilan yang ditandai oleh tekanan darah tinggi dan tanda-tanda kerusakan pada organ lain, paling sering ginjal (ditunjukkan dengan adanya protein dalam urin). Biasanya terjadi setelah usia kehamilan 20 minggu.',
                'penyebab' => 'Penyebab pastinya belum diketahui sepenuhnya, namun diduga berkaitan dengan perkembangan plasenta yang tidak sempurna, gangguan pembuluh darah, faktor genetik, dan masalah sistem kekebalan tubuh.',
                'pencegahan' => 'Pencegahan dapat dilakukan dengan kontrol kehamilan rutin (ANC), konsumsi aspirin dosis rendah sesuai anjuran dokter bagi yang berisiko tinggi, menjaga berat badan ideal, dan membatasi asupan garam jika dianjurkan.',
                'solusi' => 'Istirahat total, pemantauan ketat tekanan darah dan kondisi janin, obat antihipertensi, serta persalinan (melahirkan bayi) yang merupakan satu-satunya cara menyembuhkan preeklampsia jika usia kehamilan sudah cukup matang.'
            ],
            [
                'kode_penyakit' => 'P09',
                'nama_penyakit' => 'Blighted Ovum',
                'deskripsi' => 'Blighted ovum (hamil kosong) adalah kondisi di mana sel telur yang telah dibuahi menempel di dinding rahim dan membentuk kantung kehamilan, namun embrio tidak berkembang.',
                'penyebab' => 'Kelainan kromosom atau genetik pada sel telur atau sel sperma saat pembuahan berlangsung.',
                'pencegahan' => 'Tidak dapat dicegah secara spesifik karena merupakan masalah kromosom alami. Konseling genetik dianjurkan jika terjadi berulang.',
                'solusi' => 'Pemeriksaan USG transvaginal untuk diagnosis pasti, menunggu pengeluaran jaringan secara alami, obat-obatan perangsang kontraksi, atau tindakan kuretase (D&C) untuk membersihkan rahim.'
            ],
            [
                'kode_penyakit' => 'P10',
                'nama_penyakit' => 'Keguguran (Abortus)',
                'deskripsi' => 'Keguguran (abortus) adalah berakhirnya kehamilan secara spontan sebelum janin dapat bertahan hidup di luar kandungan (biasanya sebelum usia kehamilan 20 minggu).',
                'penyebab' => 'Kelainan kromosom janin, penyakit kronis pada ibu (seperti diabetes atau tiroid), infeksi, kelainan struktur rahim, atau gaya hidup tidak sehat.',
                'pencegahan' => 'Menjaga pola makan sehat, menghindari merokok dan alkohol, mengendalikan penyakit bawaan ibu, dan tidak mengonsumsi obat sembarangan tanpa petunjuk dokter.',
                'solusi' => 'Penanganan tergantung pada jenis keguguran (mengancam atau sudah terjadi), meliputi bed rest total, pemberian penguat kandungan (progesteron), atau tindakan kuretase guna membersihkan jaringan yang tersisa.'
            ],
            [
                'kode_penyakit' => 'P11',
                'nama_penyakit' => 'Toxoplasmosis',
                'deskripsi' => 'Toxoplasmosis adalah penyakit infeksi yang disebabkan oleh parasit Toxoplasma gondii, yang dapat ditularkan ke janin melalui plasenta dan berisiko memicu kecacatan bawaan, keguguran, atau bayi lahir mati.',
                'penyebab' => 'Mengonsumsi daging mentah/kurang matang, air yang terkontaminasi, atau kontak langsung dengan feses kucing yang terinfeksi.',
                'pencegahan' => 'Memastikan daging dimasak hingga matang sempurna, mencuci tangan setelah berkebun atau membersihkan kotoran hewan, dan menghindari memelihara kucing liar saat hamil.',
                'solusi' => 'Pemberian obat antibiotik khusus (spiramisin atau kombinasi pirimetamin-sulfadiazin) oleh dokter spesialis untuk menekan risiko penularan ke janin.'
            ],
            [
                'kode_penyakit' => 'P12',
                'nama_penyakit' => 'Rubella (Campak Jerman)',
                'deskripsi' => 'Rubella (campak Jerman) adalah infeksi virus menular yang sangat berbahaya jika menyerang ibu hamil pada trimester pertama, karena dapat menyebabkan Congenital Rubella Syndrome (CRS) berupa tuli, katarak, kerusakan jantung bawaan, hingga keterbelakangan mental pada bayi.',
                'penyebab' => 'Virus Rubella yang menyebar melalui tetesan udara (droplet) pernapasan dari orang yang terinfeksi.',
                'pencegahan' => 'Melakukan vaksinasi MMR sebelum merencanakan kehamilan (vaksinasi tidak boleh diberikan saat sudah hamil), dan menghindari kontak dengan penderita campak.',
                'solusi' => 'Tidak ada pengobatan spesifik yang dapat menyembuhkan rubella atau mencegah CRS secara total. Penanganan bersifat suportif untuk meredakan gejala ibu hamil dan pemantauan ketat janin.'
            ]
        ];

        foreach ($penyakits as $penyakit) {
            DB::table('penyakits')->insert(array_merge($penyakit, [
                'created_at' => now(),
                'updated_at' => now()
            ]));
        }

        // 4. Seed Basis Pengetahuan (CF Pakar dari Jurnal Medis)
        $rules = [
            // Kehamilan Ektopik (P01)
            ['kode_penyakit' => 'P01', 'kode_gejala' => 'G012', 'cf_pakar' => 0.7], // Terdapat bercak darah (spotting)
            ['kode_penyakit' => 'P01', 'kode_gejala' => 'G034', 'cf_pakar' => 0.8], // Nyeri pada seluruh bagian perut
            ['kode_penyakit' => 'P01', 'kode_gejala' => 'G035', 'cf_pakar' => 0.9], // Syok
            ['kode_penyakit' => 'P01', 'kode_gejala' => 'G036', 'cf_pakar' => 0.6], // Nyeri bahu
            ['kode_penyakit' => 'P01', 'kode_gejala' => 'G047', 'cf_pakar' => 0.8], // Perdarahan saat hamil

            // Anemia Kehamilan (P02)
            ['kode_penyakit' => 'P02', 'kode_gejala' => 'G003', 'cf_pakar' => 0.7], // Mudah lelah
            ['kode_penyakit' => 'P02', 'kode_gejala' => 'G008', 'cf_pakar' => 0.9], // Wajah pucat
            ['kode_penyakit' => 'P02', 'kode_gejala' => 'G009', 'cf_pakar' => 0.7], // Lemas/letih lesu yang berkelanjutan
            ['kode_penyakit' => 'P02', 'kode_gejala' => 'G004', 'cf_pakar' => 0.5], // Pusing (sakit kepala)
            ['kode_penyakit' => 'P02', 'kode_gejala' => 'G005', 'cf_pakar' => 0.6], // Sesak nafas

            // Kehamilan Ganda (Gemelli) (P03)
            ['kode_penyakit' => 'P03', 'kode_gejala' => 'G001', 'cf_pakar' => 0.6], // Mual
            ['kode_penyakit' => 'P03', 'kode_gejala' => 'G002', 'cf_pakar' => 0.6], // Muntah
            ['kode_penyakit' => 'P03', 'kode_gejala' => 'G011', 'cf_pakar' => 0.7], // Pertambahan berat badan lebih besar
            ['kode_penyakit' => 'P03', 'kode_gejala' => 'G019', 'cf_pakar' => 0.8], // Rahim tumbuh lebih cepat
            ['kode_penyakit' => 'P03', 'kode_gejala' => 'G056', 'cf_pakar' => 0.7], // Pembesaran perut

            // Premature Rupture of Membranes (PROM) (P04)
            ['kode_penyakit' => 'P04', 'kode_gejala' => 'G023', 'cf_pakar' => 0.9], // Cairan disertai bau yang khas
            ['kode_penyakit' => 'P04', 'kode_gejala' => 'G043', 'cf_pakar' => 0.6], // Perut mulas/tegang sangat

            // Gestational Diabetes (P05)
            ['kode_penyakit' => 'P05', 'kode_gejala' => 'G015', 'cf_pakar' => 0.8], // Rasa haus/lapar berlebihan
            ['kode_penyakit' => 'P05', 'kode_gejala' => 'G018', 'cf_pakar' => 0.7], // Sering buang air kecil
            ['kode_penyakit' => 'P05', 'kode_gejala' => 'G003', 'cf_pakar' => 0.5], // Mudah lelah

            // Pregnancy Induced Hypertension (PIH) (P06)
            ['kode_penyakit' => 'P06', 'kode_gejala' => 'G006', 'cf_pakar' => 0.9], // Kenaikan tekanan darah
            ['kode_penyakit' => 'P06', 'kode_gejala' => 'G004', 'cf_pakar' => 0.5], // Pusing (sakit kepala)
            ['kode_penyakit' => 'P06', 'kode_gejala' => 'G026', 'cf_pakar' => 0.4], // Wajah merah
            ['kode_penyakit' => 'P06', 'kode_gejala' => 'G027', 'cf_pakar' => 0.6], // Tengkuk terasa pegal
            ['kode_penyakit' => 'P06', 'kode_gejala' => 'G031', 'cf_pakar' => 0.6], // Rasa berat di tengkuk

            // Eklampsia (P07)
            ['kode_penyakit' => 'P07', 'kode_gejala' => 'G006', 'cf_pakar' => 0.9], // Kenaikan tekanan darah
            ['kode_penyakit' => 'P07', 'kode_gejala' => 'G014', 'cf_pakar' => 0.95], // Kejang
            ['kode_penyakit' => 'P07', 'kode_gejala' => 'G020', 'cf_pakar' => 0.8], // Kesadaran menurun
            ['kode_penyakit' => 'P07', 'kode_gejala' => 'G021', 'cf_pakar' => 0.7], // Penglihatan kabur

            // Preeklampsia (P08)
            ['kode_penyakit' => 'P08', 'kode_gejala' => 'G006', 'cf_pakar' => 0.8], // Kenaikan tekanan darah
            ['kode_penyakit' => 'P08', 'kode_gejala' => 'G004', 'cf_pakar' => 0.6], // Pusing (sakit kepala)
            ['kode_penyakit' => 'P08', 'kode_gejala' => 'G021', 'cf_pakar' => 0.7], // Penglihatan kabur
            ['kode_penyakit' => 'P08', 'kode_gejala' => 'G022', 'cf_pakar' => 0.6], // Sakit di perut kanan atas
            ['kode_penyakit' => 'P08', 'kode_gejala' => 'G058', 'cf_pakar' => 0.5], // Tidak dapat melihat cahaya terang
            ['kode_penyakit' => 'P08', 'kode_gejala' => 'G059', 'cf_pakar' => 0.6], // Sedikit buang air kecil
            ['kode_penyakit' => 'P08', 'kode_gejala' => 'G024', 'cf_pakar' => 0.7], // Nyeri kepala frontal

            // Blighted Ovum (P09)
            ['kode_penyakit' => 'P09', 'kode_gejala' => 'G012', 'cf_pakar' => 0.6], // Bercak darah (spotting)
            ['kode_penyakit' => 'P09', 'kode_gejala' => 'G033', 'cf_pakar' => 0.7], // Tidak menstruasi
            ['kode_penyakit' => 'P09', 'kode_gejala' => 'G040', 'cf_pakar' => 0.4], // Perut tidak nyaman
            ['kode_penyakit' => 'P09', 'kode_gejala' => 'G057', 'cf_pakar' => 0.8], // Pertambahan ukuran rahim lambat

            // Keguguran (Abortus) (P10)
            ['kode_penyakit' => 'P10', 'kode_gejala' => 'G012', 'cf_pakar' => 0.6], // Bercak darah (spotting)
            ['kode_penyakit' => 'P10', 'kode_gejala' => 'G043', 'cf_pakar' => 0.7], // Perut mulas/tegang sangat
            ['kode_penyakit' => 'P10', 'kode_gejala' => 'G044', 'cf_pakar' => 0.8], // Perdarahan bercak terus menerus
            ['kode_penyakit' => 'P10', 'kode_gejala' => 'G045', 'cf_pakar' => 0.9], // Mengeluarkan gumpalan keabuan

            // Toxoplamosis (P11)
            ['kode_penyakit' => 'P11', 'kode_gejala' => 'G007', 'cf_pakar' => 0.5], // Demam
            ['kode_penyakit' => 'P11', 'kode_gejala' => 'G048', 'cf_pakar' => 0.8], // Pembesaran kelenjar limfa leher belakang
            ['kode_penyakit' => 'P11', 'kode_gejala' => 'G049', 'cf_pakar' => 0.6], // Sakit di otot
            ['kode_penyakit' => 'P11', 'kode_gejala' => 'G003', 'cf_pakar' => 0.4], // Mudah lelah

            // Rubella (Campak Jerman) (P12)
            ['kode_penyakit' => 'P12', 'kode_gejala' => 'G007', 'cf_pakar' => 0.6], // Demam
            ['kode_penyakit' => 'P12', 'kode_gejala' => 'G051', 'cf_pakar' => 0.8], // Pembengkakan kelenjar getah bening leher belakang
            ['kode_penyakit' => 'P12', 'kode_gejala' => 'G052', 'cf_pakar' => 0.9], // Bintik-bintik (ruam) di wajah
            ['kode_penyakit' => 'P12', 'kode_gejala' => 'G053', 'cf_pakar' => 0.5], // Gatal
            ['kode_penyakit' => 'P12', 'kode_gejala' => 'G054', 'cf_pakar' => 0.6], // Kulit mengelupas halus
        ];

        foreach ($rules as $rule) {
            $penyakitId = DB::table('penyakits')->where('kode_penyakit', $rule['kode_penyakit'])->value('id');
            $gejalaId = DB::table('gejalas')->where('kode_gejala', $rule['kode_gejala'])->value('id');

            if ($penyakitId && $gejalaId) {
                DB::table('basis_pengetahuans')->insert([
                    'penyakit_id' => $penyakitId,
                    'gejala_id' => $gejalaId,
                    'cf_pakar' => $rule['cf_pakar'],
                    'created_at' => now(),
                    'updated_at' => now()
                ]);
            }
        }
    }
}
