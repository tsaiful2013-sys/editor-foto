# Studio Foto dan Video

Editor foto dan video yang berjalan di browser HP (Chrome). Tanpa instal dan tanpa server. Proyek tersimpan di browser perangkat.

## Cara memasang di GitHub Pages

1. Buka github.com, masuk, lalu buat repositori baru (misalnya `studio-foto-video`, tipe Public).
2. Tekan **Add file > Upload files**, pilih **semua file** dari folder ini (ekstrak zip dulu), lalu **Commit changes**. File `index.html` harus ada di bagian paling atas repositori.
3. Buka **Settings > Pages**. Di *Build and deployment* pilih **Deploy from a branch**, branch `main`, folder `/ (root)`, lalu **Save**.
4. Tunggu 1 sampai 2 menit. Alamatnya: `https://NAMA-GITHUB-ANDA.github.io/studio-foto-video/`
5. Buka alamat itu di Chrome HP. Menu titik tiga lalu **Tambahkan ke layar utama** untuk memasang dengan ikon matahari.

Kamera, mikrofon, penyimpanan proyek, dan pemasangan butuh alamat aman (https). GitHub Pages sudah menyediakannya.

## Menjalankan di komputer

```
python3 -m http.server 8000
```
Lalu buka http://localhost:8000

## Peta file (supaya perubahan hemat: cukup buka file yang relevan)

| File | Isi |
|---|---|
| index.html | kerangka layar dan tombol |
| styles.css | seluruh tampilan |
| core.js | variabel dasar, tombol Back, konfirmasi keluar, mulai dan reset proyek |
| foto.js | muat foto, penajaman foto cadangan (CPU) |
| gl.js | penajaman real time (WebGL) untuk foto dan video |
| media.js | audio, muat video, pemutaran |
| timeline.js | garis waktu video: klip, potong, hapus, geser, zoom |
| suara.js | pita suara voice over: belah, 3 lapis, geser, volume |
| overlay.js | overlay video |
| subtitle.js | subtitle dengan sorotan kata |
| kanvas.js | kanvas, teks, foto tambahan, sentuhan (geser, cubit) |
| panel.js | menu kanan, tab, font, warna, bingkai |
| hasil.js | hasil, bagikan, ekspor |
| menu-awal.js | layar pembuka dan gambar alam |
| keyframe.js | fungsi bantu umum, cubit dan keyframe video |
| undo.js | urungkan dan ulangi |
| proyek.js | penyimpanan proyek (IndexedDB), daftar proyek, simpan ke perangkat |
| rekam.js | popup rekam voice over (juga mode Dari suara video) |
| autosub.js | subtitle otomatis (Web Speech API id-ID) dan kotak Naskah |
| folder.js | folder penyimpanan, awalan nama file, file proyek, bersihkan cache |
| pratinjau.js | pratinjau layar penuh |
| pwa.js, sw.js, manifest.webmanifest, icon-* | pemasangan di layar utama dan mode offline |

**Penting:** urutan tag `<script>` di `index.html` tidak boleh diubah, karena file-file itu saling berbagi variabel.

## Memperbarui

Ganti file yang berubah di GitHub (unggah dengan nama sama) lalu Commit. Kalau tampilan lama masih muncul, tutup lalu buka lagi aplikasinya.

## Trim pita

Tekan lama (sekitar 0,3 detik) di ujung kiri atau kanan pita video atau pita suara sampai bergetar, lalu geser untuk memperpendek atau memperpanjang. Ini berbeda dari memindahkan pita (tekan lama di bagian tengah).

## Trim ujung pita (sudah ada)

- **Pita video**: tekan lama (sekitar 0,3 detik) di ujung kiri atau kanan klip, lalu geser. Geser ke arah luar untuk memperpanjang (menampilkan bagian video yang tadinya dipotong), geser ke dalam untuk memperpendek.
- **Pita suara**: sama, tekan lama di ujung kiri atau kanan, lalu geser. Isi suara tetap di tempatnya, hanya panjangnya yang berubah.
- Beda dengan memindah pita: tekan lama di **bagian tengah** pita lalu geser. Ujung yang aktif ditandai warna kuning.
- Kode: `timeline.js` (pita video) dan `subtitle.js` (pita suara).

## Subtitle otomatis (bahasa Indonesia)

- **Saat rekam suara:** tombol Rekam suara, lalu centang **Subtitle otomatis (id-ID)** (aktif secara bawaan), dan tekan Mulai. Teks yang terdengar tampil langsung di popup. Saat tekan **Pakai**, suara masuk ke pita suara dan teksnya menjadi subtitle beserta waktu tampilnya. **Buang** membatalkan keduanya.
- **Dari suara video:** tab **Sub**, tombol **Dari suara video**. Video diputar dengan suara asli dan mikrofon mendengarnya, jadi putar lewat speaker (bukan headset) dan dekatkan mikrofon. Tekan Stop lalu **Pakai**.
- **Koreksi:** tombol **Naskah** di tab Sub membuka satu kotak berisi semua subtitle (satu baris satu subtitle). Edit, atau tempel naskah panjang, lalu **Terapkan**. Kalau jumlah baris sama, waktu lama dipertahankan. Kalau berbeda, waktu dibagi otomatis.
- Semua pengaturan subtitle tetap ada: 1/2/3 baris, sorotan kata, font, warna, rata teks. Subtitle baru memakai gaya subtitle yang terakhir dipilih.
- Batasan: butuh Chrome dan **internet** (pengenalan suara dikerjakan server Google). Di sebagian HP mikrofon tidak bisa dipakai bersamaan dengan rekaman, dan akurasi bergantung pada kejelasan suara. Pakai Naskah bila hasilnya kurang tepat.

## Folder penyimpanan dan pembersih cache

- **Pilih Folder Penyimpanan** (tab Simpan, atau di menu awal): file hasil dan file proyek (`.svproj`) ditulis ke folder pilihan. Hanya berfungsi di browser yang mendukung (Chrome komputer). Di HP umumnya tidak didukung.
- Jika tidak didukung, file diunduh dengan awalan otomatis **`StudioVideo_Hasil_`** (hasil foto/video) dan **`StudioVideo_Proyek_`** (file proyek), supaya mudah dicari dan dihapus di File Manager.
- **Simpan file proyek** membuat file `.svproj` berisi data proyek dan semua medianya. **Buka file proyek** memasukkannya kembali sebagai proyek baru.
- **Bersihkan Cache** membuang sisa data kerja yang tidak terpakai (data media yatim di IndexedDB dan cache aplikasi) dan menampilkan perkiraan ruang yang dibebaskan. **Proyek yang tersimpan tidak dihapus.**
