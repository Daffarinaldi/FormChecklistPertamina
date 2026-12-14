namespace Backend.DTOs;

public class ScheduleCreateDto
{
    public int FormId { get; set; }
    public int Bulan { get; set; }
    public int Tahun { get; set; }
    public DateTime Deadline { get; set; }
    public string? BagianTeknisi { get; set; }
    public int? TargetTeknisiId { get; set; }
    public List<int> TargetTeknisiIds { get; set; } = new();
    public string TipeJadwal { get; set; } = "Bulanan"; // Bulanan, MingguanRutin, Harian
    public int? HariRutin { get; set; } // 0 = Minggu, 1 = Senin, ..., 3 = Rabu, ..., 6 = Sabtu
    public DateTime? TanggalKhusus { get; set; }
    public string? Catatan { get; set; }
    public int? CreatedBy { get; set; }
}

public class ScheduleUpdateDto
{
    public DateTime Deadline { get; set; }
    public string? BagianTeknisi { get; set; }
    public int? TargetTeknisiId { get; set; }
    public List<int> TargetTeknisiIds { get; set; } = new();
    public int? UpdatedByUserId { get; set; }
    public string TipeJadwal { get; set; } = "Bulanan";
    public int? HariRutin { get; set; }
    public DateTime? TanggalKhusus { get; set; }
    public string? Catatan { get; set; }
    public bool IsActive { get; set; } = true;
}

public class ScheduleResponseDto
{
    public int Id { get; set; }
    public int FormId { get; set; }
    public string NamaForm { get; set; } = string.Empty;
    public string? DeskripsiForm { get; set; }
    public int Bulan { get; set; }
    public int Tahun { get; set; }
    public string PeriodeLabel { get; set; } = string.Empty;
    public DateTime Deadline { get; set; }
    public string? BagianTeknisi { get; set; }
    public int? TargetTeknisiId { get; set; }
    public string? TargetTeknisiNama { get; set; }
    public List<int> TargetTeknisiIds { get; set; } = new();
    public List<string> TargetTeknisiNamaList { get; set; } = new();
    public string TipeJadwal { get; set; } = "Bulanan";
    public int? HariRutin { get; set; }
    public string? HariRutinLabel { get; set; }
    public DateTime? TanggalKhusus { get; set; }
    public string? Catatan { get; set; }
    public int? CreatedBy { get; set; }
    public DateTime CreatedAt { get; set; }
    public bool IsActive { get; set; }

    // Reminder & status calculations
    public int DaysRemaining { get; set; }
    public bool IsDueSoon { get; set; } // <= 7 days remaining
    public bool IsOverdue { get; set; } // < 0 days remaining
    public bool IsHariIni { get; set; } // Apakah hari ini jadwal harus diisi
    public string StatusPenyelesaian { get; set; } = "BelumDikerjakan"; // BelumDikerjakan, Draft, MenungguVerifikasi, Revisi, Selesai
    public int? LatestSubmissionId { get; set; }
    public string? SubmittedTeknisiNama { get; set; }
    public DateTime? TanggalPengisian { get; set; }
    public string? CatatanPekerja { get; set; }
    public string? CatatanTeknisi { get; set; }
}

public class GenerateMonthlyScheduleDto
{
    public int Bulan { get; set; }
    public int Tahun { get; set; }
    public int DefaultDeadlineDay { get; set; } = 28;
    public int? CreatedBy { get; set; }
}
