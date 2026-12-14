namespace Backend.Models;

public class ChecklistSchedule
{
    public int Id { get; set; }

    public int FormId { get; set; }

    public int Bulan { get; set; } // 1 - 12

    public int Tahun { get; set; } // e.g. 2026

    public DateTime Deadline { get; set; }

    public string? BagianTeknisi { get; set; } // Optional specialization filter

    public int? TargetTeknisiId { get; set; } // Optional specific technician

    public string TipeJadwal { get; set; } = "Bulanan"; // Bulanan, MingguanRutin, Harian

    public int? HariRutin { get; set; } // 0 = Minggu, 1 = Senin, 2 = Selasa, 3 = Rabu, 4 = Kamis, 5 = Jumat, 6 = Sabtu

    public DateTime? TanggalKhusus { get; set; } // Tanggal spesifik jadwal jika tipe harian / spesifik

    public string? Catatan { get; set; }

    public int? CreatedBy { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.Now;

    public bool IsActive { get; set; } = true;

    // Navigation properties
    public ChecklistForm? Form { get; set; }

    public User? TargetTeknisi { get; set; }

    public User? Creator { get; set; }

    public ICollection<ChecklistScheduleTechnician> AssignedTechnicians { get; set; }
        = new List<ChecklistScheduleTechnician>();
}
