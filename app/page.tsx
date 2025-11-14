"use client";
import React, { useState } from 'react';
import { Users, Calendar, Clock, BookOpen, BarChart3, Menu, X, Search, Download, TrendingUp, Award, CheckCircle, Filter, LogOut, User, FileText, Eye, SunDim, SunMedium, Sun } from 'lucide-react';

// Interface types
interface Jurusan {
  kode: string;
  nama: string;
  color: string;
  day: number;
}

interface JadwalSholat {
  id: number;
  nama_sholat: string;
  waktu_mulai: string;
  waktu_selesai: string;
  hari: number[];
  jurusan: string;
  kelas: string;
}

interface Siswa {
  id_siswa: number;
  nis: string;
  nama_siswa: string;
  jenis_kelamin: string;
  kelas: string;
  jurusan: string;
  id_kelas: number;
}

interface Absensi {
  id_absen: number;
  id_siswa: number;
  id_sholat: number;
  status: string;
  deskripsi: string;
  created_at: string;
}

export default function DashboardGuru() {
  const [currentPage, setCurrentPage] = useState<'dashboard' | 'jadwal' | 'siswa' | 'rekap' | 'laporan'>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterKelas, setFilterKelas] = useState('all');
  const [filterJurusan, setFilterJurusan] = useState('all');
  const [filterTanggal, setFilterTanggal] = useState(new Date().toISOString().split('T')[0]);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedSiswa, setSelectedSiswa] = useState<Siswa | null>(null);
  
  // State untuk laporan - HARUS di level komponen utama
  const [tanggalAwal, setTanggalAwal] = useState(new Date().toISOString().split('T')[0]);
  const [tanggalAkhir, setTanggalAkhir] = useState(new Date().toISOString().split('T')[0]);

  // Daftar jurusan di SMKN 2 Singosari
  const jurusanList: Jurusan[] = [
    { kode: 'RPL', nama: 'Rekayasa Perangkat Lunak', color: 'from-blue-500 to-blue-600', day: 1 },
    { kode: 'TKJ', nama: 'Teknik Komputer & Jaringan', color: 'from-green-500 to-green-600', day: 2 },
    { kode: 'DKV', nama: 'Desain Komunikasi Visual', color: 'from-purple-500 to-purple-600', day: 3 },
    { kode: 'ANI', nama: 'Animasi', color: 'from-pink-500 to-pink-600', day: 4 },
    { kode: 'BRC', nama: 'Broadcasting', color: 'from-orange-500 to-orange-600', day: 5 },
    { kode: 'MT', nama: 'Mekatronika', color: 'from-red-500 to-red-600', day: 6 },
    { kode: 'AV', nama: 'Audio Video', color: 'from-indigo-500 to-indigo-600', day: 0 },
    { kode: 'EI', nama: 'Elektronika Industri', color: 'from-teal-500 to-teal-600', day: 1 }
  ];

  // Jadwal sholat
  const jadwalSholat: JadwalSholat[] = [
    { 
      id: 1, 
      nama_sholat: 'Dhuha', 
      waktu_mulai: '07:00', 
      waktu_selesai: '08:00',
      hari: [1, 2, 3, 4, 5],
      jurusan: 'all',
      kelas: '10,11'
    },
    { 
      id: 2, 
      nama_sholat: 'Dhuhr', 
      waktu_mulai: '12:00', 
      waktu_selesai: '13:00',
      hari: [1, 2, 3, 4, 5],
      jurusan: 'all',
      kelas: '10,11'
    },
    { 
      id: 3, 
      nama_sholat: 'Jumat', 
      waktu_mulai: '12:00', 
      waktu_selesai: '13:00',
      hari: [5],
      jurusan: 'all',
      kelas: '10,11'
    }
  ];

  const getJurusanHariIni = (): Jurusan => {
    const today = new Date().getDay();
    const jurusan = jurusanList.find(j => j.day === today);
    return jurusan || jurusanList[0];
  };

  const jurusanHariIni = getJurusanHariIni();

  // Generate data siswa dummy
  const generateSiswaData = (): Siswa[] => {
    const data: Siswa[] = [];
    let id = 1;
    jurusanList.forEach(jurusan => {
      for (let kelas = 10; kelas <= 12; kelas++) {
        for (let i = 1; i <= 33; i++) {
          data.push({
            id_siswa: id++,
            nis: `${2020 + (12 - kelas)}${jurusan.kode}${String(i).padStart(3, '0')}`,
            nama_siswa: `Siswa ${jurusan.kode} ${i}`,
            jenis_kelamin: i % 2 === 0 ? 'Laki-laki' : 'Perempuan',
            kelas: `${kelas} ${jurusan.kode}`,
            jurusan: jurusan.kode,
            id_kelas: id
          });
        }
      }
    });
    return data;
  };

  const siswaData = generateSiswaData();

  // Generate absensi untuk jurusan hari ini dengan seed yang konsisten
  const generateAbsensiHariIni = (): Absensi[] => {
    const siswaJurusanHariIni = siswaData.filter(s => s.jurusan === jurusanHariIni.kode);
    return siswaJurusanHariIni.map((siswa, idx) => {
      // Gunakan ID siswa sebagai seed untuk konsistensi
      const seed = siswa.id_siswa % 100;
      const status = seed > 15 ? 'Hadir' : (seed > 7 ? 'Izin' : 'Sakit');
      
      return {
        id_absen: idx + 1,
        id_siswa: siswa.id_siswa,
        id_sholat: 1,
        status: status,
        deskripsi: '',
        created_at: new Date().toISOString()
      };
    });
  };

  const absensiData = generateAbsensiHariIni();

  // Statistik
  const siswaJurusanHariIni = siswaData.filter(s => s.jurusan === jurusanHariIni.kode);
  const totalSiswaHariIni = siswaJurusanHariIni.length;
  const totalHadirHariIni = absensiData.filter(a => a.status === 'Hadir').length;
  const totalIzinHariIni = absensiData.filter(a => a.status === 'Izin').length;
  const totalSakitHariIni = absensiData.filter(a => a.status === 'Sakit').length;
  const persentaseKehadiran = totalSiswaHariIni > 0 ? ((totalHadirHariIni / totalSiswaHariIni) * 100).toFixed(1) : 0;

  // Fungsi untuk mendapatkan jadwal terdekat
  const getJadwalTerdekat = (): JadwalSholat | null => {
    const now = new Date();
    const currentDay = now.getDay();
    const currentTime = now.getHours() * 60 + now.getMinutes();

    const jadwalHariIni = jadwalSholat.filter(j => j.hari.includes(currentDay));
    const jadwalKelas1011 = jadwalHariIni.filter(j => {
      const kelasArray = j.kelas.split(',').map(k => k.trim());
      return kelasArray.includes('10') || kelasArray.includes('11');
    });

    jadwalKelas1011.sort((a, b) => {
      const [jamA, menitA] = a.waktu_mulai.split(':').map(Number);
      const [jamB, menitB] = b.waktu_mulai.split(':').map(Number);
      return (jamA * 60 + menitA) - (jamB * 60 + menitB);
    });

    const jadwalTerdekat = jadwalKelas1011.find(j => {
      const [jam, menit] = j.waktu_mulai.split(':').map(Number);
      const waktuMulai = jam * 60 + menit;
      return waktuMulai <= currentTime;
    });

    return jadwalTerdekat || null;
  };

  const jadwalTerdekat = getJadwalTerdekat();

  const handleShowDetail = (siswa: Siswa) => {
    setSelectedSiswa(siswa);
    setShowDetailModal(true);
  };

  // Fungsi untuk menghitung statistik laporan
  const hitungStatistikLaporan = () => {
    let filteredAbsensi = absensiData;

    const startFilter = new Date(tanggalAwal);
    const endFilter = new Date(tanggalAkhir);

    if (endFilter < startFilter) {
      return {
        total: 0,
        hadir: 0,
        izin: 0,
        sakit: 0,
        alpha: 0,
        persentaseHadir: 0,
        persentaseIzin: 0,
        persentaseSakit: 0,
        persentaseAlpha: 0
      };
    }

    const startFilterOnly = new Date(startFilter.getFullYear(), startFilter.getMonth(), startFilter.getDate());
    const endFilterOnly = new Date(endFilter.getFullYear(), endFilter.getMonth(), endFilter.getDate());

    filteredAbsensi = filteredAbsensi.filter(a => {
      const absenDate = new Date(a.created_at);
      const absenDateOnly = new Date(absenDate.getFullYear(), absenDate.getMonth(), absenDate.getDate());
      return absenDateOnly >= startFilterOnly && absenDateOnly <= endFilterOnly;
    });

    if (filterJurusan !== 'all') {
      const siswaJurusan = siswaData.filter(s => s.jurusan === filterJurusan);
      const jurusanIds = siswaJurusan.map(s => s.id_siswa);
      filteredAbsensi = filteredAbsensi.filter(a => jurusanIds.includes(a.id_siswa));
    }

    if (filterKelas !== 'all') {
      const siswaKelas = siswaData.filter(s => s.kelas.includes(filterKelas));
      const kelasIds = siswaKelas.map(s => s.id_siswa);
      filteredAbsensi = filteredAbsensi.filter(a => kelasIds.includes(a.id_siswa));
    }

    const total = filteredAbsensi.length;
    const hadir = filteredAbsensi.filter(a => a.status === 'Hadir').length;
    const izin = filteredAbsensi.filter(a => a.status === 'Izin').length;
    const sakit = filteredAbsensi.filter(a => a.status === 'Sakit').length;
    const alpha = total - (hadir + izin + sakit);

    const persentaseHadir = total > 0 ? (hadir / total) * 100 : 0;
    const persentaseIzin = total > 0 ? (izin / total) * 100 : 0;
    const persentaseSakit = total > 0 ? (sakit / total) * 100 : 0;
    const persentaseAlpha = total > 0 ? (alpha / total) * 100 : 0;

    return {
      total,
      hadir,
      izin,
      sakit,
      alpha,
      persentaseHadir,
      persentaseIzin,
      persentaseSakit,
      persentaseAlpha
    };
  };

  // Dashboard
  const renderDashboard = () => (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-green-600 to-teal-600 rounded-2xl p-8 text-white shadow-xl">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold mb-2">Dashboard Guru</h1>
            <p className="text-green-100 text-lg">SMKN 2 Singosari - {new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
            <p className="text-green-200 text-sm mt-2 flex items-center gap-2">
              <User className="w-4 h-4" />
              Mode: <span className="font-bold">Akses Guru (Read Only)</span>
            </p>
          </div>
          <BookOpen className="w-12 h-12 text-white opacity-80" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-lg border-l-4 border-blue-500 hover:shadow-xl transition">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm font-medium">Total Siswa</p>
              <p className="text-3xl font-bold text-gray-800 mt-2">{siswaData.length}</p>
            </div>
            <Users className="w-12 h-12 text-blue-500 opacity-80" />
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-lg border-l-4 border-green-500 hover:shadow-xl transition">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm font-medium">Hadir Hari Ini</p>
              <p className="text-3xl font-bold text-green-600 mt-2">{totalHadirHariIni}</p>
              <p className="text-xs text-green-500 mt-1">Dari {totalSiswaHariIni} siswa</p>
            </div>
            <CheckCircle className="w-12 h-12 text-green-500 opacity-80" />
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-lg border-l-4 border-yellow-500 hover:shadow-xl transition">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm font-medium">Izin / Sakit</p>
              <p className="text-3xl font-bold text-yellow-600 mt-2">{totalIzinHariIni + totalSakitHariIni}</p>
              <p className="text-xs text-gray-400 mt-1">{totalIzinHariIni} Izin, {totalSakitHariIni} Sakit</p>
            </div>
            <Clock className="w-12 h-12 text-yellow-500 opacity-80" />
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-lg border-l-4 border-purple-500 hover:shadow-xl transition">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm font-medium">Persentase Kehadiran</p>
              <p className="text-3xl font-bold text-purple-600 mt-2">{persentaseKehadiran}%</p>
              <p className="text-xs text-gray-400 mt-1">Target: 85%</p>
            </div>
            <TrendingUp className="w-12 h-12 text-purple-500 opacity-80" />
          </div>
        </div>
      </div>

      {/* Jadwal Sholat Terdekat */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <Calendar className="w-6 h-6 text-green-600" />
            Jadwal Sholat Terdekat
          </h2>
        </div>
        {jadwalTerdekat ? (
          <div className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                {jadwalTerdekat.nama_sholat === 'Dhuha' && <SunDim className="w-5 h-5 text-blue-600" />}
                {jadwalTerdekat.nama_sholat === 'Dhuhr' && <SunMedium className="w-5 h-5 text-green-600" />}
                {jadwalTerdekat.nama_sholat === 'Jumat' && <Sun className="w-5 h-5 text-purple-600" />}
                <h3 className="font-bold text-lg text-gray-800">{jadwalTerdekat.nama_sholat}</h3>
              </div>
            </div>
            <p className="text-sm text-gray-600 mb-1">
              <span className="font-medium">Waktu:</span> {jadwalTerdekat.waktu_mulai} - {jadwalTerdekat.waktu_selesai}
            </p>
            <p className="text-sm text-gray-600 mb-1">
              <span className="font-medium">Jurusan:</span> {jadwalTerdekat.jurusan === 'all' ? 'Semua Jurusan' : jadwalTerdekat.jurusan}
            </p>
            <p className="text-sm text-gray-600">
              <span className="font-medium">Kelas:</span> {jadwalTerdekat.kelas}
            </p>
          </div>
        ) : (
          <p className="text-gray-500 text-center py-4">Tidak ada jadwal terdekat untuk hari ini</p>
        )}
      </div>

      {/* Giliran Jurusan Hari Ini */}
      <div className={`bg-gradient-to-r ${jurusanHariIni.color} rounded-2xl p-6 text-white shadow-xl`}>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm opacity-90 mb-1">Giliran Hari Ini</p>
            <h2 className="text-3xl font-bold">{jurusanHariIni.nama}</h2>
            <p className="text-lg mt-1">({jurusanHariIni.kode})</p>
          </div>
          <Award className="w-16 h-16 opacity-80" />
        </div>
      </div>
    </div>
  );

  // Jadwal (Read Only)
  const renderJadwal = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-800">Jadwal Sholat</h1>
        <div className="flex items-center gap-2 bg-green-100 text-green-700 px-4 py-2 rounded-lg">
          <Eye className="w-5 h-5" />
          <span className="font-medium">Mode Lihat</span>
        </div>
      </div>

      {/* Jadwal Sholat Dhuha - Giliran Jurusan */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <Calendar className="w-6 h-6 text-green-600" />
            Jadwal Sholat Dhuha - Giliran Jurusan
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gradient-to-r from-green-50 to-teal-50 border-b-2 border-green-200">
                <th className="text-left p-4 text-sm font-semibold text-gray-700">Hari</th>
                <th className="text-left p-4 text-sm font-semibold text-gray-700">Jurusan 1</th>
                <th className="text-left p-4 text-sm font-semibold text-gray-700">Jurusan 2</th>
              </tr>
            </thead>
            <tbody>
              {['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'].map((hari, index) => {
                const jurusanHariIni = jurusanList.filter(j => j.day === index);
                const jurusan1 = jurusanHariIni[0];
                const jurusan2 = jurusanHariIni[1];

                return (
                  <tr key={index} className="border-b hover:bg-gray-50 transition">
                    <td className="p-4 text-sm font-medium text-gray-800">{hari}</td>
                    <td className="p-4 text-sm text-gray-600">
                      {jurusan1 ? (
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold bg-gradient-to-r ${jurusan1.color} text-white`}>
                          {jurusan1.nama} ({jurusan1.kode})
                        </span>
                      ) : '-'}
                    </td>
                    <td className="p-4 text-sm text-gray-600">
                      {jurusan2 ? (
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold bg-gradient-to-r ${jurusan2.color} text-white`}>
                          {jurusan2.nama} ({jurusan2.kode})
                        </span>
                      ) : '-'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {jadwalSholat.map(jadwal => {
          if (jadwal.nama_sholat === 'Dhuha') return null;

          const hariNames = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
          const hariStr = jadwal.hari.map(d => hariNames[d]).join(', ');

          const iconMap: Record<string, React.FC<{ className?: string }>> = {
            'Dhuhr': SunMedium,
            'Jumat': Sun
          };
          const Icon = iconMap[jadwal.nama_sholat] || Sun;

          return (
            <div key={jadwal.id} className="bg-white rounded-xl shadow-lg p-6 border border-gray-200 hover:shadow-xl transition">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`p-3 rounded-lg ${jadwal.nama_sholat === 'Dhuhr' ? 'bg-green-100 text-green-600' : 'bg-purple-100 text-purple-600'}`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-800">{jadwal.nama_sholat}</h3>
                    <p className="text-sm text-gray-500">{hariStr}</p>
                  </div>
                </div>
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">Waktu:</span>
                  <span className="font-medium">{jadwal.waktu_mulai} - {jadwal.waktu_selesai}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Jurusan:</span>
                  <span className="font-medium">{jadwal.jurusan === 'all' ? 'Semua Jurusan' : jadwal.jurusan}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Kelas:</span>
                  <span className="font-medium">{jadwal.kelas === 'all' ? 'Semua Kelas' : jadwal.kelas}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  // Data Siswa (Read Only)
  const renderSiswa = () => {
    const filteredSiswa = siswaData.filter(s => {
      const matchSearch = s.nama_siswa.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         s.nis.includes(searchTerm);
      const matchJurusan = filterJurusan === 'all' || s.jurusan === filterJurusan;
      const matchKelas = filterKelas === 'all' || s.kelas.includes(filterKelas);
      return matchSearch && matchJurusan && matchKelas;
    });

    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-800">Data Siswa</h1>
          <div className="flex items-center gap-2 bg-green-100 text-green-700 px-4 py-2 rounded-lg">
            <Eye className="w-5 h-5" />
            <span className="font-medium">Mode Lihat</span>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="md:col-span-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Cari siswa berdasarkan nama atau NIS..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>
            </div>
            <div>
              <select
                value={filterJurusan}
                onChange={(e) => setFilterJurusan(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent"
              >
                <option value="all">Semua Jurusan</option>
                {jurusanList.map(j => (
                  <option key={j.kode} value={j.kode}>{j.kode} - {j.nama}</option>
                ))}
              </select>
            </div>
            <div>
              <select
                value={filterKelas}
                onChange={(e) => setFilterKelas(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent"
              >
                <option value="all">Semua Kelas</option>
                <option value="10">Kelas 10</option>
                <option value="11">Kelas 11</option>
                <option value="12">Kelas 12</option>
              </select>
            </div>
          </div>

          <div className="mb-4 text-sm text-gray-600">
            Menampilkan {filteredSiswa.length} dari {siswaData.length} siswa
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gradient-to-r from-green-50 to-teal-50 border-b-2 border-green-200">
                  <th className="text-left p-4 text-sm font-semibold text-gray-700">NIS</th>
                  <th className="text-left p-4 text-sm font-semibold text-gray-700">Nama</th>
                  <th className="text-left p-4 text-sm font-semibold text-gray-700">L/P</th>
                  <th className="text-left p-4 text-sm font-semibold text-gray-700">Kelas</th>
                  <th className="text-left p-4 text-sm font-semibold text-gray-700">Jurusan</th>
                  <th className="text-left p-4 text-sm font-semibold text-gray-700">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filteredSiswa.map(siswa => (
                  <tr key={siswa.id_siswa} className="border-b hover:bg-gray-50 transition">
                    <td className="p-4 text-sm text-gray-600">{siswa.nis}</td>
                    <td className="p-4 text-sm font-medium text-gray-800">{siswa.nama_siswa}</td>
                    <td className="p-4 text-sm text-gray-600">{siswa.jenis_kelamin === 'Laki-laki' ? 'L' : 'P'}</td>
                    <td className="p-4 text-sm text-gray-600">{siswa.kelas}</td>
                    <td className="p-4 text-sm text-gray-600">
                      <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                        {siswa.jurusan}
                      </span>
                    </td>
                    <td className="p-4">
                      <button
                        onClick={() => handleShowDetail(siswa)}
                        className="px-3 py-1 bg-green-500 text-white rounded-lg text-sm hover:bg-green-600 transition"
                      >
                        Detail
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  // Rekap Absensi (Read Only)
  const renderRekap = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-800">Rekap Absensi</h1>
        <div className="flex items-center gap-2 bg-green-100 text-green-700 px-4 py-2 rounded-lg">
          <Eye className="w-5 h-5" />
          <span className="font-medium">Mode Lihat</span>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Tanggal</label>
            <input
              type="date"
              value={filterTanggal}
              onChange={(e) => setFilterTanggal(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Jurusan</label>
            <select
              value={filterJurusan}
              onChange={(e) => setFilterJurusan(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent"
            >
              <option value="all">Semua Jurusan</option>
              {jurusanList.map(j => (
                <option key={j.kode} value={j.kode}>{j.kode} - {j.nama}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Kelas</label>
            <select
              value={filterKelas}
              onChange={(e) => setFilterKelas(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent"
            >
              <option value="all">Semua Kelas</option>
              <option value="10">Kelas 10</option>
              <option value="11">Kelas 11</option>
              <option value="12">Kelas 12</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gradient-to-r from-green-50 to-teal-50 border-b-2 border-green-200">
                <th className="text-left p-4 text-sm font-semibold text-gray-700">NIS</th>
                <th className="text-left p-4 text-sm font-semibold text-gray-700">Nama</th>
                <th className="text-left p-4 text-sm font-semibold text-gray-700">Kelas</th>
                <th className="text-left p-4 text-sm font-semibold text-gray-700">Dhuha</th>
                <th className="text-left p-4 text-sm font-semibold text-gray-700">Dhuhr</th>
                <th className="text-left p-4 text-sm font-semibold text-gray-700">Jumat</th>
                <th className="text-left p-4 text-sm font-semibold text-gray-700">Total</th>
              </tr>
            </thead>
            <tbody>
              {siswaData.slice(0, 20).map(siswa => {
                const absensiSiswa = absensiData.filter(a => a.id_siswa === siswa.id_siswa);
                const dhuha = absensiSiswa.find(a => a.id_sholat === 1)?.status || '-';
                const dhuhr = absensiSiswa.find(a => a.id_sholat === 2)?.status || '-';
                const jumat = absensiSiswa.find(a => a.id_sholat === 3)?.status || '-';
                
                const totalHadir = absensiSiswa.filter(a => a.status === 'Hadir').length;

                return (
                  <tr key={siswa.id_siswa} className="border-b hover:bg-gray-50 transition">
                    <td className="p-4 text-sm text-gray-600">{siswa.nis}</td>
                    <td className="p-4 text-sm font-medium text-gray-800">{siswa.nama_siswa}</td>
                    <td className="p-4 text-sm text-gray-600">{siswa.kelas}</td>
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                        dhuha === 'Hadir' ? 'bg-green-100 text-green-700' :
                        dhuha === 'Izin' ? 'bg-yellow-100 text-yellow-700' :
                        dhuha === 'Sakit' ? 'bg-blue-100 text-blue-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                        {dhuha}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                        dhuhr === 'Hadir' ? 'bg-green-100 text-green-700' :
                        dhuhr === 'Izin' ? 'bg-yellow-100 text-yellow-700' :
                        dhuhr === 'Sakit' ? 'bg-blue-100 text-blue-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                        {dhuhr}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                        jumat === 'Hadir' ? 'bg-green-100 text-green-700' :
                        jumat === 'Izin' ? 'bg-yellow-100 text-yellow-700' :
                        jumat === 'Sakit' ? 'bg-blue-100 text-blue-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                        {jumat}
                      </span>
                    </td>
                    <td className="p-4 text-sm font-medium text-gray-800">{totalHadir}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  // Laporan (Read Only)
  const renderLaporan = () => {
    const statistik = hitungStatistikLaporan();

    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-800">Laporan Absensi</h1>
          <div className="flex items-center gap-2 bg-green-100 text-green-700 px-4 py-2 rounded-lg">
            <Eye className="w-5 h-5" />
            <span className="font-medium">Mode Lihat</span>
          </div>
        </div>

        {/* Filter Section */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Filter Laporan</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Tanggal Awal</label>
              <input
                type="date"
                value={tanggalAwal}
                onChange={(e) => setTanggalAwal(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Tanggal Akhir</label>
              <input
                type="date"
                value={tanggalAkhir}
                onChange={(e) => setTanggalAkhir(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Jurusan</label>
              <select
                value={filterJurusan}
                onChange={(e) => setFilterJurusan(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent"
              >
                <option value="all">Semua Jurusan</option>
                {jurusanList.map(j => (
                  <option key={j.kode} value={j.kode}>{j.kode}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Kelas</label>
              <select
                value={filterKelas}
                onChange={(e) => setFilterKelas(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent"
              >
                <option value="all">Semua Kelas</option>
                <option value="10">Kelas 10</option>
                <option value="11">Kelas 11</option>
                <option value="12">Kelas 12</option>
              </select>
            </div>
          </div>
        </div>

        {/* Statistik Ringkasan */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
              <BarChart3 className="w-6 h-6 text-blue-600" />
              Statistik
            </h3>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-sm text-gray-600">Hadir</span>
                  <span className="text-sm font-medium">{statistik.hadir} ({statistik.persentaseHadir.toFixed(1)}%)</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-green-500 h-2 rounded-full" style={{ width: `${statistik.persentaseHadir}%` }}></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-sm text-gray-600">Izin</span>
                  <span className="text-sm font-medium">{statistik.izin} ({statistik.persentaseIzin.toFixed(1)}%)</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-yellow-500 h-2 rounded-full" style={{ width: `${statistik.persentaseIzin}%` }}></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-sm text-gray-600">Sakit</span>
                  <span className="text-sm font-medium">{statistik.sakit} ({statistik.persentaseSakit.toFixed(1)}%)</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-blue-500 h-2 rounded-full" style={{ width: `${statistik.persentaseSakit}%` }}></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-sm text-gray-600">Alpha</span>
                  <span className="text-sm font-medium">{statistik.alpha} ({statistik.persentaseAlpha.toFixed(1)}%)</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-red-500 h-2 rounded-full" style={{ width: `${statistik.persentaseAlpha}%` }}></div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 lg:col-span-2">
            <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
              <FileText className="w-6 h-6 text-green-600" />
              Ringkasan Periode
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-green-50 p-4 rounded-lg text-center">
                <p className="text-2xl font-bold text-green-600">{statistik.persentaseHadir.toFixed(1)}%</p>
                <p className="text-sm text-gray-600">Kehadiran</p>
              </div>
              <div className="bg-yellow-50 p-4 rounded-lg text-center">
                <p className="text-2xl font-bold text-yellow-600">{statistik.izin}</p>
                <p className="text-sm text-gray-600">Izin</p>
              </div>
              <div className="bg-blue-50 p-4 rounded-lg text-center">
                <p className="text-2xl font-bold text-blue-600">{statistik.sakit}</p>
                <p className="text-sm text-gray-600">Sakit</p>
              </div>
              <div className="bg-red-50 p-4 rounded-lg text-center">
                <p className="text-2xl font-bold text-red-600">{statistik.alpha}</p>
                <p className="text-sm text-gray-600">Alpha</p>
              </div>
            </div>
            
            <div className="mt-6">
              <button className="w-full flex items-center justify-center gap-2 bg-green-500 text-white px-4 py-3 rounded-lg hover:bg-green-600 transition">
                <Download className="w-5 h-5" />
                Unduh Laporan PDF
              </button>
            </div>
          </div>
        </div>

        {/* Tabel Data Absensi */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-bold text-gray-800">Data Absensi ({statistik.total} entri)</h3>
            <button className="flex items-center gap-2 bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition">
              <Download className="w-5 h-5" />
              Export Excel
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gradient-to-r from-green-50 to-teal-50 border-b-2 border-green-200">
                  <th className="text-left p-4 text-sm font-semibold text-gray-700">Tanggal</th>
                  <th className="text-left p-4 text-sm font-semibold text-gray-700">NIS</th>
                  <th className="text-left p-4 text-sm font-semibold text-gray-700">Nama</th>
                  <th className="text-left p-4 text-sm font-semibold text-gray-700">Kelas</th>
                  <th className="text-left p-4 text-sm font-semibold text-gray-700">Sholat</th>
                  <th className="text-left p-4 text-sm font-semibold text-gray-700">Status</th>
                </tr>
              </thead>
              <tbody>
                {absensiData
                  .filter(a => {
                    const absenDate = new Date(a.created_at);
                    const absenDateOnly = new Date(absenDate.getFullYear(), absenDate.getMonth(), absenDate.getDate());
                    const startFilterOnly = new Date(new Date(tanggalAwal).getFullYear(), new Date(tanggalAwal).getMonth(), new Date(tanggalAwal).getDate());
                    const endFilterOnly = new Date(new Date(tanggalAkhir).getFullYear(), new Date(tanggalAkhir).getMonth(), new Date(tanggalAkhir).getDate());

                    let include = absenDateOnly >= startFilterOnly && absenDateOnly <= endFilterOnly;

                    if (include && filterJurusan !== 'all') {
                      const siswa = siswaData.find(s => s.id_siswa === a.id_siswa);
                      include = siswa ? siswa.jurusan === filterJurusan : false;
                    }

                    if (include && filterKelas !== 'all') {
                      const siswa = siswaData.find(s => s.id_siswa === a.id_siswa);
                      include = siswa ? siswa.kelas.includes(filterKelas) : false;
                    }

                    return include;
                  })
                  .slice(0, 10)
                  .map(absen => {
                    const siswa = siswaData.find(s => s.id_siswa === absen.id_siswa);
                    const sholat = jadwalSholat.find(j => j.id === absen.id_sholat);
                    return (
                      <tr key={absen.id_absen} className="border-b hover:bg-gray-50 transition">
                        <td className="p-4 text-sm text-gray-600">
                          {new Date(absen.created_at).toLocaleDateString('id-ID')}
                        </td>
                        <td className="p-4 text-sm text-gray-600">{siswa?.nis}</td>
                        <td className="p-4 text-sm font-medium text-gray-800">{siswa?.nama_siswa}</td>
                        <td className="p-4 text-sm text-gray-600">{siswa?.kelas}</td>
                        <td className="p-4 text-sm text-gray-600">{sholat?.nama_sholat}</td>
                        <td className="p-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            absen.status === 'Hadir' ? 'bg-green-100 text-green-700' :
                            absen.status === 'Izin' ? 'bg-yellow-100 text-yellow-700' :
                            absen.status === 'Sakit' ? 'bg-blue-100 text-blue-700' :
                            'bg-red-100 text-red-700'
                          }`}>
                            {absen.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  // Modal Detail Siswa
  const renderDetailModal = () => {
    if (!selectedSiswa) return null;

    const absensiSiswa = absensiData.filter(a => a.id_siswa === selectedSiswa.id_siswa);
    const totalHadir = absensiSiswa.filter(a => a.status === 'Hadir').length;
    const totalIzin = absensiSiswa.filter(a => a.status === 'Izin').length;
    const totalSakit = absensiSiswa.filter(a => a.status === 'Sakit').length;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
          <div className="p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800">Detail Siswa</h2>
              <button 
                onClick={() => setShowDetailModal(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div className="bg-gray-50 p-4 rounded-xl">
                <h3 className="font-bold text-lg text-gray-800 mb-3">Informasi Siswa</h3>
                <div className="space-y-2">
                  <p><span className="font-medium text-gray-600">NIS:</span> {selectedSiswa.nis}</p>
                  <p><span className="font-medium text-gray-600">Nama:</span> {selectedSiswa.nama_siswa}</p>
                  <p><span className="font-medium text-gray-600">Jenis Kelamin:</span> {selectedSiswa.jenis_kelamin}</p>
                  <p><span className="font-medium text-gray-600">Kelas:</span> {selectedSiswa.kelas}</p>
                  <p><span className="font-medium text-gray-600">Jurusan:</span> {selectedSiswa.jurusan}</p>
                </div>
              </div>

              <div className="bg-gradient-to-r from-green-50 to-teal-50 p-4 rounded-xl">
                <h3 className="font-bold text-lg text-gray-800 mb-3">Statistik Absensi</h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Hadir:</span>
                    <span className="font-bold text-green-600">{totalHadir}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Izin:</span>
                    <span className="font-bold text-yellow-600">{totalIzin}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Sakit:</span>
                    <span className="font-bold text-blue-600">{totalSakit}</span>
                  </div>
                  <div className="pt-2 border-t border-gray-200">
                    <div className="flex justify-between font-bold">
                      <span>Total:</span>
                      <span>{totalHadir + totalIzin + totalSakit}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mb-6">
              <h3 className="font-bold text-lg text-gray-800 mb-3">Riwayat Absensi</h3>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-100">
                      <th className="text-left p-3 text-sm font-semibold text-gray-600">Tanggal</th>
                      <th className="text-left p-3 text-sm font-semibold text-gray-600">Sholat</th>
                      <th className="text-left p-3 text-sm font-semibold text-gray-600">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {absensiSiswa.map((absen, index) => {
                      const sholat = jadwalSholat.find(j => j.id === absen.id_sholat);
                      return (
                        <tr key={index} className="border-b">
                          <td className="p-3 text-sm text-gray-600">
                            {new Date(absen.created_at).toLocaleDateString('id-ID')}
                          </td>
                          <td className="p-3 text-sm text-gray-800">{sholat?.nama_sholat}</td>
                          <td className="p-3">
                            <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                              absen.status === 'Hadir' ? 'bg-green-100 text-green-700' :
                              absen.status === 'Izin' ? 'bg-yellow-100 text-yellow-700' :
                              absen.status === 'Sakit' ? 'bg-blue-100 text-blue-700' :
                              'bg-red-100 text-red-700'
                            }`}>
                              {absen.status}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                    {absensiSiswa.length === 0 && (
                      <tr>
                        <td colSpan={3} className="p-3 text-center text-gray-500">Belum ada data absensi</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                onClick={() => setShowDetailModal(false)}
                className="px-6 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <div className={`${isSidebarOpen ? 'w-64' : 'w-20'} bg-white shadow-xl transition-all duration-300 flex flex-col`}>
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            {isSidebarOpen && (
              <h1 className="text-xl font-bold text-gray-800">SMKN 2 Singosari</h1>
            )}
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 rounded-lg hover:bg-gray-100"
            >
              {isSidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        <nav className="flex-1 p-4">
          <ul className="space-y-2">
            <li>
              <button
                onClick={() => setCurrentPage('dashboard')}
                className={`w-full flex items-center gap-3 p-3 rounded-xl transition ${
                  currentPage === 'dashboard' 
                    ? 'bg-green-100 text-green-700 font-semibold' 
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <BarChart3 className="w-6 h-6" />
                {isSidebarOpen && <span>Dashboard</span>}
              </button>
            </li>
            <li>
              <button
                onClick={() => setCurrentPage('jadwal')}
                className={`w-full flex items-center gap-3 p-3 rounded-xl transition ${
                  currentPage === 'jadwal' 
                    ? 'bg-green-100 text-green-700 font-semibold' 
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <Calendar className="w-6 h-6" />
                {isSidebarOpen && <span>Jadwal</span>}
              </button>
            </li>
            <li>
              <button
                onClick={() => setCurrentPage('siswa')}
                className={`w-full flex items-center gap-3 p-3 rounded-xl transition ${
                  currentPage === 'siswa' 
                    ? 'bg-green-100 text-green-700 font-semibold' 
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <Users className="w-6 h-6" />
                {isSidebarOpen && <span>Siswa</span>}
              </button>
            </li>
            <li>
              <button
                onClick={() => setCurrentPage('rekap')}
                className={`w-full flex items-center gap-3 p-3 rounded-xl transition ${
                  currentPage === 'rekap' 
                    ? 'bg-green-100 text-green-700 font-semibold' 
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <BookOpen className="w-6 h-6" />
                {isSidebarOpen && <span>Rekap</span>}
              </button>
            </li>
            <li>
              <button
                onClick={() => setCurrentPage('laporan')}
                className={`w-full flex items-center gap-3 p-3 rounded-xl transition ${
                  currentPage === 'laporan' 
                    ? 'bg-green-100 text-green-700 font-semibold' 
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <FileText className="w-6 h-6" />
                {isSidebarOpen && <span>Laporan</span>}
              </button>
            </li>
          </ul>
        </nav>

        <div className="p-4 border-t border-gray-200">
          <button className="w-full flex items-center gap-3 p-3 text-red-600 hover:bg-red-50 rounded-xl transition">
            <LogOut className="w-6 h-6" />
            {isSidebarOpen && <span>Keluar</span>}
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto">
        <div className="p-6">
          {currentPage === 'dashboard' && renderDashboard()}
          {currentPage === 'jadwal' && renderJadwal()}
          {currentPage === 'siswa' && renderSiswa()}
          {currentPage === 'rekap' && renderRekap()}
          {currentPage === 'laporan' && renderLaporan()}
        </div>
      </div>

      {/* Detail Modal */}
      {showDetailModal && renderDetailModal()}
    </div>
  );
}