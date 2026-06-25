<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Laporan Riwayat Konsultasi - BundaCare</title>
    <style>
        body {
            font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
            color: #333333;
            margin: 0;
            padding: 20px;
            font-size: 12px;
            line-height: 1.5;
        }

        .header {
            text-align: center;
            border-bottom: 2px solid #F48FB1;
            padding-bottom: 15px;
            margin-bottom: 20px;
        }

        .header h1 {
            color: #EC4899;
            font-size: 22px;
            margin: 0 0 5px 0;
            font-weight: 700;
            letter-spacing: 0.5px;
        }

        .header p {
            margin: 0;
            color: #666666;
            font-size: 11px;
        }

        .metadata {
            margin-bottom: 20px;
            display: flex;
            justify-content: space-between;
            background-color: #FFF5F7;
            padding: 12px 15px;
            border-radius: 8px;
            border: 1px solid #F3E8EE;
        }

        .metadata div p {
            margin: 3px 0;
        }

        .metadata strong {
            color: #EC4899;
        }

        table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 30px;
        }

        th {
            background-color: #FFF5F7;
            color: #EC4899;
            font-weight: 600;
            text-transform: uppercase;
            font-size: 10px;
            border-bottom: 2px solid #F3E8EE;
            padding: 10px;
            text-align: left;
        }

        td {
            padding: 10px;
            border-bottom: 1px solid #F3E8EE;
            font-size: 11px;
        }

        tr:nth-child(even) {
            background-color: #FAF5F7/20;
        }

        .text-center {
            text-align: center;
        }

        .badge {
            display: inline-block;
            padding: 3px 8px;
            border-radius: 12px;
            font-size: 10px;
            font-weight: 600;
            border: 1px solid transparent;
        }

        .badge-high {
            background-color: #FEF2F2;
            color: #EF4444;
            border-color: #FEE2E2;
        }

        .badge-medium {
            background-color: #FFFBEB;
            color: #D97706;
            border-color: #FEF3C7;
        }

        .badge-low {
            background-color: #ECFDF5;
            color: #059669;
            border-color: #D1FAE5;
        }

        .footer-sig {
            margin-top: 50px;
            display: flex;
            justify-content: flex-end;
            page-break-inside: avoid;
        }

        .sig-box {
            text-align: center;
            width: 200px;
        }

        .sig-space {
            height: 70px;
        }

        .sig-line {
            border-bottom: 1px solid #333;
            margin-bottom: 5px;
        }

        @media print {
            body {
                padding: 0;
                font-size: 11px;
            }
            .no-print {
                display: none;
            }
            .metadata {
                background-color: transparent !important;
                border: none;
                padding: 0;
            }
            th {
                background-color: #F3F4F6 !important;
                color: #333 !important;
            }
        }
    </style>
</head>
<body>

    <div class="header">
        <h1>BundaCare</h1>
        <p>Laporan Riwayat Skrining Kesehatan Ibu Hamil (Sistem Pakar Certainty Factor)</p>
        <p>Telepon: +62 812-3456-7890 | Website: bundacare.my.id</p>
    </div>

    <div class="metadata">
        <div>
            <p><strong>Laporan:</strong> Rekapitulasi Riwayat Skrining</p>
            <p><strong>Tanggal Cetak:</strong> {{ now()->format('d M Y H:i') }} WIB</p>
        </div>
        <div style="text-align: right;">
            <p><strong>Periode Laporan:</strong> 
                @if($startDate && $endDate)
                    {{ \Carbon\Carbon::parse($startDate)->format('d M Y') }} s/d {{ \Carbon\Carbon::parse($endDate)->format('d M Y') }}
                @elseif($startDate)
                    Mulai {{ \Carbon\Carbon::parse($startDate)->format('d M Y') }}
                @elseif($endDate)
                    Hingga {{ \Carbon\Carbon::parse($endDate)->format('d M Y') }}
                @else
                    Semua Periode (Keseluruhan)
                @endif
            </p>
            <p><strong>Total Data:</strong> {{ count($data) }} Sesi Konsultasi</p>
        </div>
    </div>

    <table>
        <thead>
            <tr>
                <th style="width: 5%;" class="text-center">No</th>
                <th style="width: 15%;">ID Konsultasi</th>
                <th style="width: 25%;">Nama Ibu Hamil</th>
                <th style="width: 20%;">Tanggal Sesi</th>
                <th style="width: 23%;">Hasil Diagnosis Utama</th>
                <th style="width: 12%;" class="text-center">Tingkat Cocok</th>
            </tr>
        </thead>
        <tbody>
            @if(count($data) === 0)
                <tr>
                    <td colSpan="6" class="text-center" style="padding: 20px; color: #777;">
                        Tidak ada riwayat konsultasi yang cocok pada periode ini.
                    </td>
                </tr>
            @else
                @foreach($data as $index => $row)
                    <tr>
                        <td class="text-center">{{ $index + 1 }}</td>
                        <td style="font-family: monospace; font-weight: bold;">KONS-{{ str_pad($row->id, 5, '0', STR_PAD_LEFT) }}</td>
                        <td>
                            <div><strong>{{ $row->user ? $row->user->name : 'Bunda Umum (Guest)' }}</strong></div>
                            <div style="font-size: 9px; color: #777;">{{ $row->user ? $row->user->email : 'Guest Session' }}</div>
                        </td>
                        <td>{{ $row->tanggal_konsultasi ? $row->tanggal_konsultasi->format('d M Y, H:i') : '-' }}</td>
                        <td style="font-weight: 500;">{{ $row->hasil_utama ?? 'Tidak terdeteksi' }}</td>
                        <td class="text-center">
                            @php
                                $cf = $row->cf_hasil;
                                $badgeClass = 'badge-low';
                                if ($cf >= 0.8) {
                                    $badgeClass = 'badge-high';
                                } elseif ($cf >= 0.5) {
                                    $badgeClass = 'badge-medium';
                                }
                            @endphp
                            <span class="badge {{ $badgeClass }}">
                                {{ number_format($cf * 100, 1) }}%
                            </span>
                        </td>
                    </tr>
                @endforeach
            @endif
        </tbody>
    </table>

    <div class="footer-sig">
        <div class="sig-box">
            <p>Bandung, {{ now()->format('d F Y') }}</p>
            <p>Mengetahui,</p>
            <p><strong>Bidan Pelaksana</strong></p>
            <div class="sig-space"></div>
            <div class="sig-line"></div>
            <p style="font-size: 10px; color: #777;">NIP. ....................................</p>
        </div>
    </div>

    <script>
        window.onload = function() {
            window.print();
        }
    </script>
</body>
</html>
