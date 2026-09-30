# Form Checklist Pertamina Balongan RU VI

Sistem Informasi **Form Checklist Kegiatan** berbasis Web untuk Pertamina Balongan RU VI. Sistem ini memfasilitasi pembuatan template form checklist oleh Admin, pengisian hasil pemeriksaan fisik/teknis oleh Teknisi, serta pemeriksaan dan persetujuan (approval/revisi) oleh Pekerja.

---

## 1. Arsitektur & Teknologi

* **Backend**: ASP.NET Core Web API (.NET 10)
* **ORM**: Entity Framework Core 10
* **Database**: SQL Server 2025 (`Database: FormChecklistPertamina`)
* **API Documentation**: Swagger UI (`http://localhost:5119/swagger`)
* **Frontend**: React.js 19 + Vite + Tailwind CSS + Lucide Icons
* **Running Ports**:
  * Backend API: `http://localhost:5119`
  * Frontend App: `http://localhost:5173`

---

## 2. Role & Alur Utama Sistem

```text
                ┌──────────────┐
                │    ADMIN     │
                │              │
                │ Create Form  │
                │ Manage Form  │
                └──────┬───────┘
                       │
                       ▼
              ┌─────────────────┐
              │ CHECKLIST FORM  │
              └────────┬────────┘
                       │
                       ▼
                ┌──────────────┐
                │   TEKNISI    │
                │              │
                │ Fill Form    │
                │ Submit       │
                └──────┬───────┘
                       │
                       ▼
              ┌──────────────────┐
              │ WAITING APPROVAL │
              └────────┬─────────┘
                       │
                       ▼
                ┌──────────────┐
                │   PEKERJA     │
                │              │
                │ Review       │
                │ Approve      │
                │ Revision     │
                └──────┬───────┘
                       │
              ┌────────┴─────────┐
              │                  │
           APPROVED           REVISION
              │                  │
              ▼                  ▼
       ┌─────────────┐      ┌──────────┐
       │ ADMIN       │      │ TEKNISI  │
       │ HISTORY     │      │ REVISI   │
       └─────────────┘      └──────────┘
```

### Tanggung Jawab Role:
1. **Admin**:
   - Membuat, mengubah, nonaktifkan Form Checklist.
   - Menambah, mengubah, dan menghapus butir pertanyaan checklist (Checklist Items).
   - Mengelola User & Role (`Admin`, `Teknisi`, `Pekerja`).
   - Melihat Riwayat Checklist yang telah berhasil melalui proses persetujuan (Status `Approved`).
2. **Teknisi**:
   - Melihat daftar Form Checklist aktif.
   - Mengisi hasil pemeriksaan (`Baik`, `Tidak Baik`, `Tidak Diperiksa`) dan catatan per butir item.
   - Menyimpan sebagai `Draft` atau melakukan `Submit` ke Pekerja (`WaitingApproval`).
   - Menerima catatan revisi dari Pekerja, memperbaiki hasil checklist, dan mengirim ulang (`Submit Kembali`).
3. **Pekerja**:
   - Memeriksa detail hasil checklist yang dikirimkan Teknisi.
   - Menyetujui (`Setujui / Approve`) sehingga status menjadi `Approved` dan masuk ke Riwayat Admin.
   - Meminta revisi (`Minta Revisi`) dengan mengisi **catatan revisi wajib**.

---

## 3. Akun Pengujian Default (Seeded Users)

Aplikasi telah dilengkapi dengan data *seed* otomatis saat pertama kali dijalankan:

| Username | Password | Role | Nama Lengkap | Akses / Fungsi |
| :--- | :--- | :--- | :--- | :--- |
| **`admin`** | `123` | **Admin** | Administrator Pertamina | Pengelola Form, User, & Riwayat Admin |
| **`teknisi1`** | `123` | **Teknisi** | Budi Santoso (Teknisi) | Pengisi Form & Penanganan Revisi |
| **`pekerja1`** | `123` | **Pekerja** | Andi Wijaya (Pekerja) | Pemeriksa & Penyetuju Checklist |

> *Catatan: Pada tampilan header aplikasi, tersedia tombol **"Switch Role"** untuk mempermudah pengujian alur 3 role secara langsung.*

---

## 4. Cara Menjalankan Aplikasi

### Persyaratan:
- .NET 10 SDK
- Node.js (v18+)
- SQL Server

### A. Menjalankan Backend API

```bash
cd D:\FormchecklistPertamina\backend

# Jalankan migrasi database
dotnet ef database update

# Jalankan backend API
dotnet run
```
Backend akan aktif di `http://localhost:5119` (Swagger UI: `http://localhost:5119/swagger`).

### B. Menjalankan Frontend React

```bash
cd D:\FormchecklistPertamina\frontend

# Install dependencies jika belum
npm install

# Jalankan server pengembangan Vite
npm run dev
```
Frontend akan aktif di `http://localhost:5173`.

---

## 5. Ringkasan API Endpoint

### Auth & Users:
* `POST /api/Auth/login` - Authentikasi user.
* `GET /api/Auth/me/{userId}` - Informasi user aktif.
* `GET /api/Users` - Daftar seluruh user.
* `POST /api/Users` - Menambahkan user baru.

### Checklist Forms (Admin):
* `GET /api/ChecklistForms` - Daftar form checklist (Filter `activeOnly=true` untuk Teknisi).
* `GET /api/ChecklistForms/{id}` - Detail form & butir pertanyaan.
* `POST /api/ChecklistForms` - Buat form checklist baru.
* `PUT /api/ChecklistForms/{id}` - Update nama/deskripsi form.
* `PUT /api/ChecklistForms/{id}/toggle-active` - Aktifkan / Nonaktifkan form.

### Checklist Items (Admin):
* `GET /api/ChecklistItems/form/{formId}` - Butir pertanyaan per form.
* `POST /api/ChecklistItems` - Tambah pertanyaan baru.
* `PUT /api/ChecklistItems/{id}` - Ubah pertanyaan.
* `DELETE /api/ChecklistItems/{id}` - Hapus pertanyaan.

### Checklist Submissions (Teknisi & Pekerja):
* `GET /api/ChecklistSubmissions` - Daftar submission.
* `GET /api/ChecklistSubmissions/{id}` - Detail submission & respon item.
* `POST /api/ChecklistSubmissions` - Buat submission / draft.
* `PUT /api/ChecklistSubmissions/{id}` - Update draft / revisi.
* `POST /api/ChecklistSubmissions/{id}/submit` - Submit ke Pekerja (`WaitingApproval`).
* `POST /api/ChecklistSubmissions/{id}/approve` - Approval oleh Pekerja (`Approved`).
* `POST /api/ChecklistSubmissions/{id}/revision` - Request revisi oleh Pekerja (`Revision`).
* `GET /api/ChecklistSubmissions/technician/{userId}` - Submisisi milik Teknisi.
* `GET /api/ChecklistSubmissions/worker/pending` - Submisisi menunggu persetujuan Pekerja.
* `GET /api/ChecklistSubmissions/admin/history` - Riwayat checklist yang disetujui untuk Admin.
* `GET /api/ChecklistSubmissions/dashboard-summary` - Ringkasan statistik dashboard.
