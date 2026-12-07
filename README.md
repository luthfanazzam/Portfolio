# Luthfan Azzam Portfolio

Portofolio Product Designer dengan antarmuka desktop, galeri Playground, lima studi kasus, halaman About, dan Contact. Website menggunakan HTML, CSS, dan JavaScript statis.

## Jalankan di komputer lokal

Clone repository ini melalui GitHub Desktop atau Git, lalu buka folder project di editor. Dari root repository, jalankan perintah berikut dengan Python 3.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Buka [http://localhost:8000/](http://localhost:8000/). Server lokal memastikan navigasi, data JSON, gambar, dan halaman studi kasus menggunakan alamat aset yang sama seperti saat dihosting.

## Edit portofolio

| Bagian | File atau folder |
| --- | --- |
| Halaman utama | `dist/index.html` |
| Tampilan dan interaksi desktop | `dist/portfolio-desktop.css`, `dist/portfolio-desktop.js` |
| Katalog proyek | `dist/portfolio-projects.json` |
| Studi kasus | `dist/work/<slug>/index.html` |
| Galeri Playground | `dist/playground-items.json` |
| About dan Contact | `dist/about/index.html`, `dist/contact/index.html` |
| Ikon macOS dan pintasan desktop | `dist/assets/desktop-icons/` |
| Aset dan komponen studi kasus | `dist/assets/`, `dist/case-resources/` |

Gunakan **Pull origin** sebelum mulai mengedit dari komputer lain. Setelah perubahan diperiksa di browser, buat commit dan pilih **Push origin** agar versi terbaru tersimpan di GitHub.

## Buat salinan HTML offline

Jalankan perintah berikut dengan Node.js dari root repository. Buka file hasilnya di Chrome atau Safari.

```sh
node build-offline.mjs Luthfan-Portfolio-Workspace.html
```

## Hosting

Untuk menerbitkan website, gunakan folder `dist/` sebagai root situs statis. Untuk GitHub Pages, workflow `Publish portfolio preview` menyiapkan alamat aset sesuai path repository. Luaran deploy dibuat terpisah dari source di `dist/`.
