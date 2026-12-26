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
| gl.js | pengolah warna real time (WebGL) untuk foto dan video: shader, kurva, filter |
| latar.js | latar belakang foto/video (blur, warna, gradasi) dan tombol tebal/miring huruf |
| stiker.js | stiker panah dan penunjuk yang bergerak (23 pilihan, termasuk yang bertulisan Beli di sini, dll.) |
| ekspor.js | ekspor MP4 1080x1920 yang halus (frame demi frame, H.264 + AAC) dengan cadangan cara lama |
| klipfx.js | kecepatan klip, transisi masuk/keluar, dan warna subtitle (berlaku untuk semua subtitle) |
| kamus.js | kamus istilah (gorden, internet, elektronik, pertukangan, rumah tangga, kata ajakan beli), koreksi otomatis teks subtitle, layar Periksa dulu, dan belajar dari koreksi |
| efek.js | efek untuk klip video (bersinar, bergetar, blur, dan lainnya) |
| pilihan.js | pilihan kustom (kecil, bisa digulir, ada keterangan) pengganti daftar pilihan bawaan browser |
| animov.js | foto sebagai klip utama (jam virtual), animasi dan efek untuk foto/video overlay |
| crop.js | crop foto utama, klip video utama, serta foto/video tambahan |
| kurva.js | editor kurva warna, kelompok pengaturan Perbaiki, filter siap pakai, posisi foto utama |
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

**Penting:** urutan tag `<script>` di `index.html` tidak boleh diubah, karena file-file itu saling berbagi variabel. Fungsi yang dipanggil langsung saat file dimuat (seperti `swatches` dan `bind`) harus berada di file yang dimuat lebih awal, yaitu `core.js`.

## Memperbarui

Ganti file yang berubah di GitHub (unggah dengan nama sama) lalu Commit. Kalau tampilan lama masih muncul, tutup lalu buka lagi aplikasinya.

## Trim pita

Tekan lama (sekitar 0,3 detik) di ujung kiri atau kanan pita video atau pita suara sampai bergetar, lalu geser untuk memperpendek atau memperpanjang. Ini berbeda dari memindahkan pita (tekan lama di bagian tengah).

## Trim ujung pita (sudah ada)

- **Pita video**: tekan lama (sekitar 0,3 detik) di ujung kiri atau kanan klip, lalu geser. Geser ke arah luar untuk memperpanjang (menampilkan bagian video yang tadinya dipotong), geser ke dalam untuk memperpendek.
- **Pita suara**: sama, tekan lama di ujung kiri atau kanan, lalu geser. Isi suara tetap di tempatnya, hanya panjangnya yang berubah.
- Beda dengan memindah pita: tekan lama di **bagian tengah** pita lalu geser. Ujung yang aktif ditandai warna kuning.
- Kode: `timeline.js` (pita video) dan `subtitle.js` (pita suara).

## Pengaturan warna lengkap (foto dan video)

Tab **Perbaiki** dibagi lima kelompok:
- **Dasar:** ketajaman, kurangi noise, kecerahan, kontras, cahaya terang (highlight), bayangan.
- **Warna:** saturasi, vibrance, hangat (warm), tint, hue, hitam putih.
- **Efek:** pudar (matte), vinyet, butiran (grain).
- **Kurva:** kurva warna seperti di aplikasi edit foto. Pilih Semua, Merah, Hijau, atau Biru. Ketuk kurva untuk menambah titik, seret untuk mengubah, ketuk dua kali titik untuk menghapus. Ada pilihan cepat Lurus, Kontras S, Matte, Cerah, Gelap.
- **Filter:** Normal, Cerah, Hangat, Dingin, Dramatis, Vintage, Hitam putih, Noir, Matte, Sinematik, Pastel. Filter mengatur ulang tampilan warna, tetapi ketajaman dan noise tidak diubah.
- Semua pengaturan berjalan di GPU (real time), ikut tersimpan di proyek, dan bisa di-undo. Proyek lama tetap terbuka dengan pengaturan baru bernilai netral.
- Tombol **Otomatis** memakai pengaturan awal dasar dan mengembalikan pengaturan baru ke netral.
- Perangkat tanpa WebGL memakai cara cadangan yang hanya mendukung pengaturan dasar.

## Pita foto/video tambahan dan subtitle di garis waktu (editor video)

Foto dan video tambahan serta subtitle punya pita sendiri di bawah pita video utama.
- **Pita tambahan muncul sesuai kebutuhan:** di editor video hanya pita video utama yang selalu tampil. Pita voice over muncul saat tab **Suara** aktif, foto/video tambahan saat tab **Foto**, stiker saat tab **Stiker**, dan subtitle saat tab **Sub**. Mengetuk item di layar video juga membuka tab dan pitanya. Dengan begitu gambar video lebih besar.
- **Jalur bertingkat:** foto dan video tambahan tampil sebagai pita ungu berminiatur, masing-masing di barisnya sendiri bila waktunya bertumpuk. Ketuk pita untuk memilihnya: pita pendek otomatis dilebarkan, ujungnya menampilkan pegangan kuning, dan pita yang terpilih langsung bisa digeser tanpa menahan.
- **Titik muncul dan hilang:** tekan lama (sekitar 0,3 detik) di bagian tengah pita, lalu geser kiri atau kanan. Foto tambahan yang baru dimasukkan muncul mulai posisi garis tengah.
- **Trim satu jari:** seret pegangan putih di ujung kiri atau kanan pita (pegangan menonjol keluar dari pita, jadi pita yang pendek tetap mudah ditangkap). Untuk video tambahan, isi videonya tetap pada tempatnya saat ujung kiri digeser. Tombol **+** di kanan atas memperbesar skala garis waktu supaya pita pendek makin lebar.
- **Potong:** pilih pita (ketuk), geser garis tengah ke dalam pita, lalu tekan **✂ Potong**. Berlaku untuk foto tambahan, video tambahan, dan subtitle (teks subtitle dibagi menurut kata).
- **Hapus subtitle:** pilih kalimatnya lalu tekan **Hapus**. Di daftar **Naskah** setiap baris punya tombol **✕**.
- Tab Sub kini lebih ringkas: ukuran subtitle diatur dengan cubit di layar, posisi dengan menyeret, dan waktu lewat pita.

## Stiker panah dan penunjuk yang bergerak

Tab **Stiker** (foto maupun video). Ketuk stiker untuk menambahkannya; stiker baru muncul mulai posisi garis tengah selama 4 detik.
- **23 pilihan:** panah blok (bawah, kanan), panah lengkung, panah putus-putus yang berjalan, panah garis, panah >>> yang berkedip bergantian, tangan menunjuk (kanan, kiri, bawah, atas), keranjang, tas belanja, api, tanda seru, dan 6 lencana bertulisan: **Beli di sini** (dengan panah atau tangan), **Beli di keranjang** (dengan keranjang atau panah), dan **Klik untuk beli** (dengan tangan atau panah). Tulisannya bisa diubah di kolom teks.
- **Gerakan:** Diam, Tunjuk, Lompat, Geser, Denyut, Goyang, dengan pengatur kecepatan. Stiker yang dipilih bergerak sebagai pratinjau; saat video diputar, dipratinjau, atau diekspor, geraknya mengikuti waktu video.
- **Atur seperti foto tambahan:** seret untuk memindah, cubit untuk memperbesar dan memutar, tombol **↻ Putar 90°**, pilihan warna, dan pengatur ukuran.
- **Di garis waktu:** stiker punya pita oranye. Geser titik muncul, trim dengan pegangan kuning, dan **✂ Potong** seperti foto tambahan.

## Ekspor MP4 yang halus dan lebih cepat

Di tab **Simpan** pilih resolusi **1080p (Full HD)** atau **720p (HD)**, lalu tekan **Simpan video**. Hasilnya MP4 (H.264 + AAC), 30 fps. Ukuran mengikuti rasio layar: 9:16 menjadi 1080×1920 (atau 720×1280), 16:9 menjadi 1920×1080, 1:1 menjadi 1080×1080, 4:5 menjadi 1080×1350.
- **Cara kerja:** video diputar pelan dan setiap frame ditangkap tepat pada waktunya, tanpa lompat per frame, sehingga jauh lebih cepat daripada cara lama. Kecepatan putar menyesuaikan otomatis dengan kemampuan HP supaya tidak ada frame yang terlewat. Suara dicampur terpisah, jadi tetap sinkron. Layar dijaga tetap menyala selama proses.
- **Cadangan otomatis:** kalau cara cepat gagal, dicoba cara presisi (lompat ke waktu tepat tiap frame, lebih lambat), lalu cara lama (rekam waktu nyata, 720p).
- Butuh Chrome yang mendukung WebCodecs dan internet sekali untuk memuat pustaka pembuat MP4.

## Kecepatan klip dan transisi

Tab **Klip**, untuk klip yang sedang dipilih (yang berada di garis tengah):
- **Kecepatan:** geser dari 0,25× sampai 3×, atau ketuk 0,5× / 1× / 1,5× / 2× / 3×. Panjang klip di garis waktu ikut berubah, dan angka kecepatan tampil di pita klip. Suara mengikuti kecepatan dengan nada dijaga mendekati asli.
- **Transisi:** pilihan **Masuk** dan **Keluar** untuk tiap klip: Pudar hitam, Pudar putih, Geser (kiri, kanan, atas, bawah), Zoom besar, Zoom kecil, Tirai (kiri, atas), dan Putar. **Lama transisi** diatur dengan slider (0,2 sampai 2 detik). Setelah memilih, transisinya diputar sebentar sebagai pratinjau. Tandanya terlihat sebagai gradasi putih di ujung pita klip. Saat klip dipotong, transisi masuk tetap di potongan pertama dan transisi keluar di potongan kedua.
- Kecepatan dan transisi ikut terekam di undo, proyek tersimpan, hasil ekspor, dan subtitle otomatis.

## Warna subtitle

Di tab **Sub** ada tiga kotak warna: **Huruf**, **Sorot**, dan **Tepi**. Ketuk kotaknya untuk memilih warna. Perubahan berlaku untuk **semua subtitle**.

## Foto sebagai klip utama, dan efek untuk overlay

- **Foto sebagai klip utama:** tombol **+** di ujung pita klip (dan pilihan galeri di menu awal) menerima video **dan foto**. Foto menjadi klip bertanda "Foto" dengan lama bawaan 5 detik. Atur lama dengan slider **Lama foto** di tab Klip, atau tarik ujung pita klip. Foto bisa dipotong, digeser urutannya, diberi keyframe, crop, transisi, efek, dan ikut ekspor.
- **Tab Overlay** (dulu bernama Foto di editor video): tempat menambah foto dan video yang ditumpuk di atas video utama.
- **Animasi dan Efek untuk overlay:** pilih overlay (ketuk di layar atau pita), lalu buka tab **Animasi** atau **Efek**. Tulisan "Berlaku untuk" di bagian atas tab menunjukkan sasarannya. Tanpa overlay terpilih, pengaturan berlaku untuk klip utama.

## Tab Animasi, tab Efek, dan pilihan kustom

- **Animasi:** transisi **Masuk** dan **Keluar** untuk klip yang dipilih, plus **Lama transisi**. Kecepatan klip tetap di tab **Klip**.
- **Efek:** daftar kecil yang bisa digulir; setiap efek punya keterangan singkat. Kekuatan dan kecepatan diatur dengan slider.
- **Pilihan kustom:** semua daftar pilihan (transisi, rasio layar, isi penuh/muat semua, kualitas ekspor, resolusi foto, grid) memakai daftar kecil buatan aplikasi, bukan daftar hitam besar bawaan browser, lengkap dengan keterangan.
- **Pemeriksaan versi:** di menu awal, bagian bawah, tertulis nomor versi. Kalau ada berkas yang belum diganti saat pembaruan, tertulis berkas apa yang perlu diganti.

## Pembaruan tanpa berkas yang tertinggal

- **Service worker selalu memeriksa versi terbaru ke server** (bukan salinan lama dari cache browser), sehingga berkas yang baru diunggah tidak lagi tercampur dengan versi lama.
- **Pemeriksaan versi** di menu awal menyebut berkas yang belum terganti. Berkas tambahan (animov.js) tetap aman walaupun efek.js belum terganti, dan bagian tampilan tidak lagi bisa memutus pemutaran atau pemotongan.
- **Video yang gagal dibaca** (kesalahan media) dibuka ulang otomatis dari berkas asalnya satu kali.

## Subtitle: satu layar edit, dua model sorot

- Setelah menekan **Pakai**, hanya layar **Periksa teks dulu** yang muncul (Edit keterangan tidak lagi ikut terbuka). Untuk mengedit lagi kapan saja, tekan tombol **Naskah** di tab Sub. Layar itu kini selebar layar, dengan kolom teks besar yang menyesuaikan tinggi, sama seperti layar periksa.
- **Dua model sorot** (tab Sub, di bawah pilihan warna): **Sorot satu per satu** (kata yang diucapkan menyala, kata sebelumnya kembali ke warna semula) dan **Sorot menumpuk** (kata yang sudah diucapkan tetap berwarna sorot). Pilihan berlaku untuk semua subtitle dan ikut tersalin ke subtitle baru.

## Peralihan klip tanpa jeda

- Klip yang dipotong dan bersambung tetap diputar tanpa loncatan. Kalau ada bagian yang dibuang (klip berikutnya bukan lanjutan persis), aplikasi menyiapkan lebih dulu elemen video cadangan di posisi klip berikutnya, lalu beralih ke sana saat titik potong tiba, sehingga tidak tersendat. Klip dari video lain juga disiapkan sebelum titik potong.
- Penjaga pemutaran melanjutkan video yang berhenti sendiri, termasuk setelah loncat ke bagian yang lebih awal.
- Saat ekspor, cara biasa (tanpa elemen cadangan) dipakai supaya hasil ekspor tetap tepat.

## Pita yang diketuk menjadi sasaran tombol

Tombol Potong/Hapus/Bisukan/Geser mengikuti **pita yang terakhir diketuk**, tidak harus membuka tabnya: ketuk pita klip utama untuk mengatur klip, ketuk pita suara untuk voice over, ketuk pita teks/overlay/subtitle/stiker untuk item itu. Membuka tab juga menentukan sasaran, sesuai tab.

## Tombol potong, hapus, bisukan, dan geser mengikuti pita aktif

Baris tombol di bawah garis waktu (**Potong, Hapus, Bisukan, ← Geser, Geser →**) bekerja untuk pita yang sedang aktif, sesuai tab yang terbuka:
- **Klip, Animasi, Efek, Perbaiki, Simpan:** klip utama.
- **Suara:** voice over yang dipilih. **Teks:** teks. **Sub:** subtitle. **Overlay:** foto/video overlay. **Stiker:** stiker.
- Tulisan kecil di atas tombol menunjukkan sasarannya. Kalau belum ada pita yang dipilih di tab itu, aplikasi meminta Anda mengetuk pitanya dulu.
- **Geser** untuk klip utama menukar urutan klip. Untuk pita lain, tombol menggeser waktunya 0,1 detik per ketukan (tahan untuk bergeser terus). **Bisukan** hanya muncul untuk klip, voice over, dan video overlay.
- **Teks** sekarang punya pita sendiri di tab Teks, sehingga lama munculnya bisa dipotong, digeser, dan dibelah. Teks baru muncul selama 4 detik dari posisi garis tengah.

## Penjaga dan catatan galat

- Kalau satu bingkai gagal digambar, pemutaran tidak lagi berhenti; galatnya dicatat dan bingkai berikutnya tetap berjalan.
- Kalau konteks WebGL (untuk penajaman dan koreksi warna) hilang karena memori HP penuh, aplikasi membuatnya ulang otomatis. Sebelumnya, kondisi ini membuat layar hitam sampai aplikasi dibuka ulang.
- Kegagalan memutar video, kesalahan media, dan berhentinya aplikasi mendadak saat dipakai dicatat di HP. Di menu awal, ketuk tulisan **Catatan galat** untuk menyalinnya, lalu tempel di chat agar penyebabnya bisa dianalisis.

## Efek klip

Tab **Efek** (khusus editor video) memberi satu efek pada klip yang sedang dipilih (yang berada di garis tengah): **Bersinar**, **Bersinar denyut**, **Bergetar**, **Gempa**, **Blur**, **Blur bergetar**, **Getar RGB**, **Glitch**, **Zoom denyut**, **Goyang**, **Kilat**, **Mosaik**, **Cermin**, dan **Film lama**. Atur **Kekuatan** dan **Kecepatan** dengan slider. Efek berlaku untuk seluruh klip; untuk sebagian video saja, potong klipnya dulu. Klip berefek ditandai ✦ di pita. Efek tampil di pratinjau, hasil, dan ekspor, serta ikut tersimpan di proyek dan undo.

## Kamus dan periksa teks subtitle

Hasil suara-ke-teks disaring dulu sebelum masuk video (untuk suara video maupun voice over). Semuanya berjalan di HP, gratis, dan tanpa internet.
- **Koreksi otomatis:** kata yang salah dengar diperbaiki memakai kamus bawaan (sekitar 460 istilah: gorden, internet/modem, elektronik, pertukangan, alat rumah tangga, merek, dan kata ajakan beli) serta daftar salah-dengar umum, misalnya gordon menjadi gorden, smoking menjadi smokring, check out menjadi checkout. Kata umum tidak diubah.
- **Layar Periksa dulu:** setelah menekan **Pakai**, muncul daftar kalimat. Kalimat yang diubah otomatis diberi warna kuning dan keterangan perubahannya. Tombol ↩ mengembalikan teks asli dari mesin, tombol ✕ membuang kalimat. **Ganti semua** mengganti satu kata di semua kalimat. Tekan **Masukkan ke video** bila sudah benar.
- **Belajar dari koreksi:** perbaikan yang Anda ketik diingat dan dipakai otomatis lain kali.
- **Kamus saya** (tombol 📖 Kamus di tab Sub): tambah istilah, tambah koreksi (salah = benar), matikan koreksi otomatis atau layar periksa, serta ekspor/impor ke berkas `kamus-saya.json` untuk cadangan atau pindah HP. Data kamus tersimpan di HP dan tidak terhapus oleh pembaruan aplikasi.

## Model suara offline tidak terhapus saat pembaruan

Sebelumnya, setiap pembaruan aplikasi ikut menghapus semua cache, termasuk model suara yang sudah diunduh. Sekarang service worker hanya menghapus cache aplikasinya sendiri (yang berawalan `studio-`). Aplikasi juga meminta browser menjaga data situs agar tidak dibersihkan sendiri. Tombol **Hapus cache** di menu awal tetap menyimpan model.

## Subtitle mengikuti posisi

Saat posisi satu subtitle digeser, semua subtitle ikut pindah ke posisi baru itu.

## Font Parfumerie Script

Parfumerie Script adalah font berlisensi (bawaan Canva), jadi tidak bisa disertakan di sini. Pilihan **Parfumerie Script** di aplikasi memakai font **Ballet** yang mirip. Kalau Anda punya berkas font itu dan berhak memakainya, simpan di folder `fonts/` repositori dengan nama `ParfumerieScript.woff2`, `ParfumerieScript.otf`, atau `ParfumerieScript.ttf`, maka aplikasi otomatis memakainya. Ada juga pilihan Ballet, Pinyon Script, Luxurious Script, Monsieur La Doulaise, dan Imperial Script.

## Latar belakang saat foto/video diperkecil

Di tab **Perbaiki > Latar**: **Warna** (satu warna solid), **Blur dari foto/video** (latar dibuat dari gambar yang sedang dikerjakan, lalu dikaburkan, dengan pengatur kekuatan blur), atau **Gradasi** (dua warna dan arah). Latar muncul saat foto atau video dicubit mengecil, digeser, diputar, atau tampil dengan mode Muat semua. Pilihan ikut tersimpan di proyek dan bisa di-undo. Bawaannya hitam seperti sebelumnya.

## Crop

- **Foto utama / klip video utama:** tombol **✂ Crop** di tab Perbaiki. Untuk video, yang di-crop adalah klip yang sedang berada di garis tengah, dan gambarnya diambil dari frame saat itu.
- **Foto atau video tambahan:** pilih lalu tekan **✂ Crop** di tab Foto.
- Seret sudut atau sisi kotak untuk mengubah ukuran, seret bagian dalam untuk memindah. Pilihan rasio: Bebas, 1:1, 4:3, 3:4, 16:9, 9:16. **Reset crop** mengembalikan ke utuh. Crop bisa di-undo dan tersimpan di proyek.

## Font tebal dan miring

Tombol **B** (tebal) dan **I** (miring) ada di tab Teks dan tab Sub. Untuk font yang tidak punya versi tebal atau miring resmi, browser membuat tampilan tiruan.

## Foto utama bisa dicubit

Di editor foto, saat tidak ada teks atau foto kecil yang dipilih: seret satu jari untuk menggeser foto utama, cubit dua jari untuk memperbesar, memperkecil, dan memutar. Tombol **↺ Posisi foto** di tab Perbaiki mengembalikan ke posisi awal. Posisi ikut tersimpan dan bisa di-undo. (Di editor video, cubit video utama sudah ada sebelumnya, lengkap dengan keyframe.)

## Font

Sekarang ada 40 pilihan font: serif elegan tegak dan miring, tulisan tangan (script), serta huruf tebal modern. Font dimuat dari Google Fonts, jadi butuh internet saat pertama dipakai.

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
