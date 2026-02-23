# Cara Penggunaan GravityCheck (Power Edition)

Panduan lengkap untuk mengoperasikan sistem pemantauan token GravityCheck versi terbaru.

## 🚀 Persiapan Cepat

1.  **Backend**: `cd backend` -> `uvicorn main:app --port 8000`
2.  **Frontend**: `cd frontend` -> `npm run dev`
3.  **Akses**: Buka `http://localhost:5173`

## 🍱 Fitur Utama

### 1. Pemilihan Model AI
Gunakan dropdown di sebelah kolom pencarian untuk memilih model (misal: **Gemini 2.0 Pro** atau **Claude 3.5 Sonnet**). Setiap model memiliki tarif token dan limit yang berbeda.

### 2. Log Aktivitas (Action Timeline)
Setelah pemindaian, gulir ke bawah untuk melihat **LOG AKTIVITAS TERKINI**. Ini menunjukkan rincian aktivitas seperti:
-   **Terminal Execution**: Menjalankan perintah shell.
-   **Browser Research**: Melakukan pencarian web.
-   **Code Implementation**: Menulis atau mengedit kode.

### 3. Estimasi Biaya (USD)
Kartu biaya akan menunjukkan pengeluaran simbolis dalam USD berdasarkan jumlah token dan pengali (*multiplier*) model yang dipilih.

### 4. Countdown Refresh Quota
Di bar navigasi atas, Anda dapat melihat sisa waktu hingga kuota Antigravity Anda diperbarui kembali secara otomatis.

### 5. Ekspor Data
Klik tombol **EKSPOR JSON** untuk mengunduh laporan pemindaian lengkap dalam format file yang profesional.

## 💡 Tips
-   Gunakan sidebar **RIWAYAT PEMINDAIAN** untuk beralih cepat antar akun yang pernah diperiksa.
-   Status **OPTIMAL** menunjukkan penggunaan di bawah 85%, sedangkan **KRITIS** berarti Anda sudah mendekati limit.

---
&copy; 2026 GRAVITYCHECK PROTOCOL.
