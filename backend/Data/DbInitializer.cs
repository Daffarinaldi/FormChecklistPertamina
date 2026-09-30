using Backend.Models;
using Microsoft.EntityFrameworkCore;

namespace Backend.Data;

public static class DbInitializer
{
    public static async Task SeedDataAsync(ApplicationDbContext context)
    {
        await context.Database.EnsureCreatedAsync();

        // Ensure Admin user exists
        if (!await context.Users.AnyAsync(u => u.Username.ToLower() == "admin"))
        {
            context.Users.Add(new User
            {
                Username = "admin",
                Password = "123",
                NamaLengkap = "Administrator Pertamina",
                Role = "Admin",
                IsActive = true,
                CreatedAt = DateTime.Now
            });
        }

        // Ensure Teknisi user exists
        if (!await context.Users.AnyAsync(u => u.Username.ToLower() == "teknisi1"))
        {
            context.Users.Add(new User
            {
                Username = "teknisi1",
                Password = "123",
                NamaLengkap = "Budi Santoso (Teknisi)",
                Role = "Teknisi",
                IsActive = true,
                CreatedAt = DateTime.Now
            });
        }

        // Ensure Pekerja user exists
        if (!await context.Users.AnyAsync(u => u.Username.ToLower() == "pekerja1"))
        {
            context.Users.Add(new User
            {
                Username = "pekerja1",
                Password = "123",
                NamaLengkap = "Andi Wijaya (Pekerja)",
                Role = "Pekerja",
                IsActive = true,
                CreatedAt = DateTime.Now
            });
        }

        await context.SaveChangesAsync();

        // Seed Sample ChecklistForm if empty
        if (!await context.ChecklistForms.AnyAsync())
        {
            var adminUser = await context.Users.FirstOrDefaultAsync(u => u.Role == "Admin");
            int adminId = adminUser?.Id ?? 1;

            var cctvForm = new ChecklistForm
            {
                NamaForm = "Checklist Pemeriksaan CCTV",
                Deskripsi = "Checklist rutin pemeriksaan kondisi fisik dan fungsional kamera CCTV.",
                CreatedBy = adminId,
                IsActive = true,
                CreatedAt = DateTime.Now,
                Items = new List<ChecklistItem>
                {
                    new ChecklistItem { Pertanyaan = "Apakah kamera CCTV menyala?", Urutan = 1 },
                    new ChecklistItem { Pertanyaan = "Apakah tampilan kamera jelas?", Urutan = 2 },
                    new ChecklistItem { Pertanyaan = "Apakah kabel CCTV dalam kondisi baik?", Urutan = 3 },
                    new ChecklistItem { Pertanyaan = "Apakah DVR/NVR berfungsi normal?", Urutan = 4 }
                }
            };

            var panelForm = new ChecklistForm
            {
                NamaForm = "Checklist Maintenance Panel Listrik",
                Deskripsi = "Checklist berkala kelayakan dan suhu operasional panel listrik utama.",
                CreatedBy = adminId,
                IsActive = true,
                CreatedAt = DateTime.Now,
                Items = new List<ChecklistItem>
                {
                    new ChecklistItem { Pertanyaan = "Apakah indikator tegangan panel menyala normal?", Urutan = 1 },
                    new ChecklistItem { Pertanyaan = "Apakah suhu panel berada pada kisaran aman (<45°C)?", Urutan = 2 },
                    new ChecklistItem { Pertanyaan = "Apakah tidak ada bau hangus atau suara mendesis pada breaker?", Urutan = 3 }
                }
            };

            await context.ChecklistForms.AddRangeAsync(cctvForm, panelForm);
            await context.SaveChangesAsync();
        }
    }
}
