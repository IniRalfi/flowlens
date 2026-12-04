export interface FeatureMetadata {
  key: string;
  friendlyName: string;
  category: "identitas" | "kecepatan" | "jeda" | "tcp";
  unit: string;
  shortHint: string;
  plainExplanation: string;
}

export const FEATURE_CATALOG: Record<string, FeatureMetadata> = {
  "Dst Port": {
    key: "Dst Port",
    friendlyName: "Port Tujuan",
    category: "identitas",
    unit: "port",
    shortHint: "Layanan tujuan: 21=FTP, 22=SSH, 80=HTTP, 443=HTTPS",
    plainExplanation:
      "Nomor pintu layanan di server tujuan. Serangan Brute Force sering menyasar port 21 (FTP) atau 22 (SSH), sedangkan web attack menyasar port 80/443.",
  },
  "Flow Duration": {
    key: "Flow Duration",
    friendlyName: "Durasi Koneksi",
    category: "identitas",
    unit: "µs",
    shortHint: "Lama sesi komunikasi berlangsung (mikrodetik, 1 detik = 1.000.000 µs)",
    plainExplanation:
      "Total waktu dari paket pertama hingga paket terakhir dalam satu sesi koneksi. Serangan banjir paket sering berdurasi sangat singkat atau justru menggantung lama (Slowloris).",
  },
  "Flow Pkts/s": {
    key: "Flow Pkts/s",
    friendlyName: "Total Paket per Detik",
    category: "kecepatan",
    unit: "pkt/s",
    shortHint: "Kecepatan seluruh paket (kirim + terima) per detik",
    plainExplanation:
      "Mengukur seberapa padat paket yang dikirim dan diterima setiap detik. Lonjakan sangat tinggi menandakan trafik banjir seperti DDoS.",
  },
  "Fwd Pkts/s": {
    key: "Fwd Pkts/s",
    friendlyName: "Paket Pengirim per Detik",
    category: "kecepatan",
    unit: "pkt/s",
    shortHint: "Kecepatan paket dari klien ke server per detik",
    plainExplanation:
      "Seberapa cepat pihak pengirim (klien) menembakkan paket ke server. Berguna untuk mendeteksi trafik satu arah yang agresif.",
  },
  "Bwd Pkts/s": {
    key: "Bwd Pkts/s",
    friendlyName: "Paket Balasan per Detik",
    category: "kecepatan",
    unit: "pkt/s",
    shortHint: "Kecepatan paket balasan dari server ke klien per detik",
    plainExplanation:
      "Seberapa cepat server membalas permintaan klien. Jika pengirim sangat tinggi tetapi balasan 0, bisa jadi server kewalahan atau port tertutup.",
  },
  "Flow Byts/s": {
    key: "Flow Byts/s",
    friendlyName: "Kecepatan Data",
    category: "kecepatan",
    unit: "B/s",
    shortHint: "Total volume data yang mengalir per detik (Bytes/detik)",
    plainExplanation:
      "Besar data dalam byte yang lewat tiap detik. Trafik normal seperti streaming atau unduhan besar memiliki pola berbeda dibanding serangan paket kosong.",
  },
  "TotLen Fwd Pkts": {
    key: "TotLen Fwd Pkts",
    friendlyName: "Total Ukuran Data Pengirim",
    category: "kecepatan",
    unit: "bytes",
    shortHint: "Jumlah total ukuran payload yang dikirim klien",
    plainExplanation:
      "Total ukuran isi data yang dikirim dari klien ke server selama sesi berlangsung. Nilai 0 berarti hanya ada paket sinyal koneksi tanpa isi.",
  },
  "Flow IAT Mean": {
    key: "Flow IAT Mean",
    friendlyName: "Rata-rata Jeda Antar Paket",
    category: "jeda",
    unit: "µs",
    shortHint: "Rata-rata waktu tunggu di antara dua paket berurutan",
    plainExplanation:
      "IAT (Inter-Arrival Time) adalah jarak waktu antar paket. Nilai rata-rata yang sangat kecil berarti paket datang bertubi-tubi hampir bersamaan.",
  },
  "Flow IAT Min": {
    key: "Flow IAT Min",
    friendlyName: "Jeda Terpendek Antar Paket",
    category: "jeda",
    unit: "µs",
    shortHint: "Jarak waktu paling singkat antar dua paket dalam sesi",
    plainExplanation:
      "Menunjukkan seberapa rapat ledakan paket tercepat dalam satu koneksi.",
  },
  "Flow IAT Max": {
    key: "Flow IAT Max",
    friendlyName: "Jeda Terlama Antar Paket",
    category: "jeda",
    unit: "µs",
    shortHint: "Jarak waktu paling lama antar dua paket dalam sesi",
    plainExplanation:
      "Jeda terpanjang saat koneksi diam sebelum ada paket berikutnya. Serangan SlowHTTP/Slowloris sengaja membuat jeda panjang agar server menunggu.",
  },
  "Flow IAT Std": {
    key: "Flow IAT Std",
    friendlyName: "Variasi Jeda Antar Paket",
    category: "jeda",
    unit: "µs",
    shortHint: "Seberapa konsisten atau acak jeda waktu antar paket",
    plainExplanation:
      "Standar deviasi jeda waktu. Bot otomatis sering memiliki jeda yang sangat seragam (variasi kecil) dibanding aktivitas manusia.",
  },
  "Fwd IAT Tot": {
    key: "Fwd IAT Tot",
    friendlyName: "Total Jeda Paket Pengirim",
    category: "jeda",
    unit: "µs",
    shortHint: "Akumulasi waktu jeda khusus untuk paket dari pengirim",
    plainExplanation:
      "Jumlah seluruh jarak waktu antar paket yang dikirim oleh klien dari awal hingga akhir sesi.",
  },
  "Fwd IAT Min": {
    key: "Fwd IAT Min",
    friendlyName: "Jeda Terpendek Pengirim",
    category: "jeda",
    unit: "µs",
    shortHint: "Jarak waktu tersingkat antar dua paket dari klien",
    plainExplanation:
      "Mengukur seberapa cepat klien bisa mengirim dua paket berturut-turut.",
  },
  "Fwd IAT Std": {
    key: "Fwd IAT Std",
    friendlyName: "Variasi Jeda Pengirim",
    category: "jeda",
    unit: "µs",
    shortHint: "Tingkat kestabilan ritme pengiriman paket oleh klien",
    plainExplanation:
      "Jika nilainya 0 atau sangat kecil, klien mengirim paket dengan ritme mesin yang sangat teratur.",
  },
  "Bwd IAT Min": {
    key: "Bwd IAT Min",
    friendlyName: "Jeda Terpendek Balasan Server",
    category: "jeda",
    unit: "µs",
    shortHint: "Jarak waktu tersingkat antar dua paket balasan server",
    plainExplanation:
      "Mengukur seberapa cepat server merespons secara beruntun.",
  },
  "Init Fwd Win Byts": {
    key: "Init Fwd Win Byts",
    friendlyName: "Buffer Awal Pengirim (TCP Window)",
    category: "tcp",
    unit: "bytes",
    shortHint: "Kapasitas terima awal klien (-1 jika bukan TCP)",
    plainExplanation:
      "Ukuran buffer (window size) yang diumumkan klien saat memulai koneksi TCP. Sistem operasi atau tool serangan sering memakai ukuran window khas (mis. 8192, 65535, atau -1 pada UDP).",
  },
  "Init Bwd Win Byts": {
    key: "Init Bwd Win Byts",
    friendlyName: "Buffer Awal Server (TCP Window)",
    category: "tcp",
    unit: "bytes",
    shortHint: "Kapasitas terima awal server (-1 jika tidak ada/UDP)",
    plainExplanation:
      "Ukuran buffer awal yang diumumkan server saat membalas koneksi TCP.",
  },
  "Fwd Seg Size Min": {
    key: "Fwd Seg Size Min",
    friendlyName: "Ukuran Segmen Minimum Pengirim",
    category: "tcp",
    unit: "bytes",
    shortHint: "Ukuran header/segmen terkecil paket klien (umumnya 20–40 bytes)",
    plainExplanation:
      "Ukuran segmen minimum pada paket yang dikirim klien. Berguna membedakan trafik TCP standar (minimal 20 byte) vs UDP (8 byte).",
  },
  "Fwd Header Len": {
    key: "Fwd Header Len",
    friendlyName: "Total Panjang Header Pengirim",
    category: "tcp",
    unit: "bytes",
    shortHint: "Total ukuran kepala paket (metadata alamat/kontrol) dari klien",
    plainExplanation:
      "Akumulasi ukuran header seluruh paket pengirim. Header yang besar tanpa isi data (payload) sering menjadi ciri pemindaian atau banjir koneksi.",
  },
  "URG Flag Cnt": {
    key: "URG Flag Cnt",
    friendlyName: "Jumlah Penanda Urgent (URG Flag)",
    category: "tcp",
    unit: "count",
    shortHint: "Berapa kali flag darurat TCP aktif (normalnya 0)",
    plainExplanation:
      "Penanda prioritas darurat pada protokol TCP. Pada trafik modern nilainya hampir selalu 0; kemunculan nilai tidak wajar sering berkaitan dengan manipulasi paket.",
  },
};

export const FEATURE_CATEGORIES: {
  id: FeatureMetadata["category"];
  title: string;
  description: string;
}[] = [
  {
    id: "identitas",
    title: "1. Identitas & Durasi Koneksi",
    description:
      "Menunjukkan layanan apa yang dituju dan berapa lama sesi komunikasi berlangsung.",
  },
  {
    id: "kecepatan",
    title: "2. Kecepatan & Volume Lalu Lintas",
    description:
      "Mengukur seberapa padat paket dan data yang mengalir per detik dari pengirim (Fwd) maupun server (Bwd).",
  },
  {
    id: "jeda",
    title: "3. Pola Jeda Waktu Antar Paket (IAT)",
    description:
      "IAT (Inter-Arrival Time) mencatat jarak waktu antar paket—penting untuk membedakan ritme manusia vs bot otomatis atau serangan pelambatan koneksi.",
  },
  {
    id: "tcp",
    title: "4. Ukuran Header, Buffer & Sinyal TCP",
    description:
      "Karakteristik teknis paket jaringan seperti ukuran buffer awal (Window) dan flag kontrol TCP.",
  },
];
