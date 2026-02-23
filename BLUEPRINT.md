# Tech Blueprint: GravityCheck | Power Edition

Dokumen ini merinci arsitektur teknis dan aliran data untuk sistem pemantauan token GravityCheck yang telah ditingkatkan.

## 🏗️ Arsitektur Sistem (Phase 3)

GravityCheck menggunakan arsitektur decoupled yang dioptimalkan untuk performa tinggi:

-   **Frontend**: React (Vite) + Tailwind CSS + Framer Motion. Menggunakan sistem tema dinamis berbasis model AI.
-   **Backend**: FastAPI (Python) - Mengimplementasikan pola "Provider" untuk kalkulasi token yang akurat.
-   **Data Persistence**: Menggunakan `history.json` untuk menyimpan riwayat pemindaian lintas akun dan model.

## 🔄 Alur Data

1.  **Inisialisasi**: Frontend mengambil konfigurasi model dari `/api/models`.
2.  **Permintaan**: User memasukkan email dan memilih model. Frontend mengirim GET ke `/api/usage/{email}?model={model_name}`.
3.  **Proses Backend**:
    -   Backend menghitung penggunaan token dengan *multiplier* spesifik model.
    -   Menghasilkan *Action Timeline* (Code, Terminal, Browser, dll).
    -   Menghitung sisa waktu *quota refresh* (siklus 5 jam).
4.  **Penyimpanan**: Data disimpan ke riwayat lokal.
5.  **Rendering**: Frontend menampilkan dasbor dengan animasi fluid, grafik interaktif, dan timer mundur.

## 📡 Dokumentasi API

| Endpoint | Method | Deskripsi |
| :--- | :--- | :--- |
| `/usage/{email}` | GET | Mengambil data penggunaan mendalam untuk email & model tertentu. |
| `/history` | GET | Mengambil daftar riwayat pemindaian (Akun + Model). |
| `/models` | GET | Mengambil daftar model AI yang tersedia dan konfigurasinya. |
| `/health` | GET | Mengecek status kesehatan sistem ("power_online"). |

## 🛠️ Fitur Lanjutan

-   **Model Multipliers**: Kalkulasi biaya berbeda untuk Gemini (1x), Claude (1.25x), GPT-4o (1.5x), dll.
-   **Action Timeline**: Log terperinci per aktivitas (Terminal, Browser, Development).
-   **Countdown Quota**: Visualisasi waktu tunggu hingga quota diperbarui secara sistematis.

---
&copy; 2026 GRAVITYCHECK POWER PROTOCOL.
