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
| autosub.js | subtitle otomatis dari suara video (tanpa mikrofon), dialog unduh model, kotak Naskah |
| whisper-worker.js | pekerja latar belakang untuk model suara offline (Whisper) |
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

## Subtitle otomatis (bahasa Indonesia, tanpa mikrofon)

Aplikasi membaca suara dari video langsung, bukan lewat mikrofon.

- **Tab Sub > Dari suara video:** subtitle dibuat dari seluruh suara di garis waktu. **Tab Suara > pilih pita suara > Subtitle:** dari satu pita suara.
- **Cara 1 (tanpa unduhan):** Chrome yang mendukung membaca jalur audio langsung. Video diputar dan dibaca bersamaan, jadi prosesnya sepanjang durasi video. Butuh internet. Belum semua browser HP mendukung.
- **Cara 2 (model offline):** kalau cara 1 tidak tersedia atau gagal, aplikasi menawarkan model suara. Sebelum mengunduh, aplikasi menampilkan perkiraan ukuran (sekitar 40, 80, atau 250 MB), ruang kosong, dan pilihan **Unduh sekarang** atau **Nanti saja**. Pilihan itu bisa dilanjutkan kapan saja lewat tombol **Model offline** di tab Sub. Setelah diunduh, model dipakai tanpa internet. Di HP, prosesnya bisa beberapa kali lebih lama dari durasi video.
- Hasil muncul di jendela dengan tombol **Pakai** atau **Buang**. Setelah dipakai, koreksi lewat tombol **Naskah** (satu baris satu subtitle, atau tempel naskah panjang lalu Terapkan).
- **Edit keterangan:** tombol **Naskah** (dan otomatis setelah **Pakai**) membuka daftar seperti di CapCut: tiap baris punya waktu ucap (▶ untuk memutar dari baris itu, ⌖ untuk menyetel waktu mulai ke posisi garis tengah), teks bisa diedit, ada pratinjau kecil dengan sorotan kata, dan tombol **Hapus kata pengisi** (eh, hmm, anu, dan sejenisnya).
- **Sorotan kata mengikuti waktu ucap:** model offline mencatat waktu tiap kata. Cara 1 mencatat saat tiap kata muncul. Kalau kata tidak punya waktu sendiri, sorotan dibagi menurut panjang kata dalam satu kalimat.
- Semua pengaturan subtitle tetap ada: 1/2/3 baris, sorotan kata, font, warna, rata teks.
- Pilihan mendengarkan lewat mikrofon sudah dihapus.

## Folder penyimpanan dan pembersih cache

- **Pilih Folder Penyimpanan** (tab Simpan, atau di menu awal): file hasil dan file proyek (`.svproj`) ditulis ke folder pilihan. Hanya berfungsi di browser yang mendukung (Chrome komputer). Di HP umumnya tidak didukung.
- Jika tidak didukung, file diunduh dengan awalan otomatis **`StudioVideo_Hasil_`** (hasil foto/video) dan **`StudioVideo_Proyek_`** (file proyek), supaya mudah dicari dan dihapus di File Manager.
- **Simpan file proyek** membuat file `.svproj` berisi data proyek dan semua medianya. **Buka file proyek** memasukkannya kembali sebagai proyek baru.
- **Bersihkan Cache** membuang sisa data kerja yang tidak terpakai (data media yatim di IndexedDB dan cache aplikasi, tetapi model suara offline tidak ikut dihapus) dan menampilkan perkiraan ruang yang dibebaskan. **Proyek yang tersimpan tidak dihapus.**
