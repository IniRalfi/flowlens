# Tugas Besar Analisis Big Data — Kelompok 10
## Analisis Lalu Lintas Jaringan dan Klasifikasi Pola Intrusi Siber Skala Besar Menggunakan Apache Spark (Studi Kasus CSE-CIC-IDS2018)

### Pendahuluan Proyek
Notebook ini merupakan bagian dari alur kerja **Kelompok 10** untuk memproses dan menganalisis *dataset* lalu lintas jaringan (*network flow*) berskala besar dari **CSE-CIC-IDS2018** (`solarmainframe/ids-intrusion-csv`)[cite: 1]. Karena data terdiri dari beberapa file CSV multi-tanggal dengan ukuran yang besar, perbedaan kolom pada file tertentu, nilai ekstrem (`Infinity`/`NaN`), serta ketimpangan distribusi kelas (`class imbalance`), tahap awal difokuskan pada penyeragaman skema, pembersihan data, dan penyimpanan ke format **Parquet** agar dapat diproses lebih efisien untuk analisis eksploratif, pemodelan klasifikasi intrusi, hingga integrasi ke *dashboard* dan simulasi prediksi *machine learning*.

### Pembagian Peran Tim
* **Rafli Pratama:** *Ingestion* awal, standarisasi & pembersihan data ke Parquet, serta arsitektur *frontend* & *backend* (dashboard, simulasi ML, dan *model package*).
* **Radika:** *Pipeline* pemrosesan & pelatihan/evaluasi model klasifikasi intrusi serta pengemasan *model package* dan dokumentasi teknis.
* **Iqlima:** *Exploratory Data Analysis* (EDA), *insight* pola trafik vs serangan, bahan visualisasi *dashboard*, serta *slide* presentasi & laporan akhir.

### Struktur Folder & Aturan Kerja di Google Colab
* **Folder Data Mentah:** `My Drive > BigData > raw`[cite: 2]
* **Folder Notebook:** `My Drive > BigData > src`
* **Folder Hasil Olahan:** `My Drive > BigData > processed`
* **Runtime:** Gunakan **CPU standar** (tidak perlu mengaktifkan GPU T4 untuk *ingestion*, Parquet, dan EDA tabular), serta hindari mengedit file `.ipynb` yang sama secara bersamaan agar tidak saling menimpa.