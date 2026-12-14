using System.Globalization;
using Backend.Data;
using Backend.DTOs;
using Backend.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Backend.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ChecklistSchedulesController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public ChecklistSchedulesController(ApplicationDbContext context)
    {
        _context = context;
    }

    private static readonly string[] IndonesianMonthNames = new[]
    {
        "", "Januari", "Februari", "Maret", "April", "Mei", "Juni",
        "Juli", "Agustus", "September", "Oktober", "November", "Desember"
    };

    private static readonly string[] IndonesianDayNames = new[]
    {
        "Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"
    };

    // GET: api/ChecklistSchedules
    [HttpGet]
    public async Task<ActionResult<IEnumerable<ScheduleResponseDto>>> GetSchedules(
        [FromQuery] int? bulan,
        [FromQuery] int? tahun,
        [FromQuery] string? bagianTeknisi,
        [FromQuery] int? userId,
        [FromQuery] bool? remindersOnly,
        [FromQuery] string? tipeJadwal,
        [FromQuery] bool? todayOnly)
    {
        var query = _context.ChecklistSchedules
            .Include(s => s.Form)
            .Include(s => s.TargetTeknisi)
            .Include(s => s.AssignedTechnicians)
                .ThenInclude(st => st.Technician)
            .Where(s => s.IsActive && s.Form != null && s.Form.IsActive)
            .AsNoTracking();

        if (bulan.HasValue && bulan.Value >= 1 && bulan.Value <= 12)
        {
            query = query.Where(s => s.Bulan == bulan.Value);
        }

        if (tahun.HasValue && tahun.Value > 2000)
        {
            query = query.Where(s => s.Tahun == tahun.Value);
        }

        if (!string.IsNullOrWhiteSpace(tipeJadwal))
        {
            query = query.Where(s => s.TipeJadwal == tipeJadwal);
        }

        if (!string.IsNullOrWhiteSpace(bagianTeknisi))
        {
            query = query.Where(s => s.BagianTeknisi == null || s.BagianTeknisi == "" || s.BagianTeknisi == bagianTeknisi);
        }

        // Restrict schedules to the current user's specialization and assigned group.
        if (!userId.HasValue || userId.Value <= 0)
        {
            return Unauthorized(new { message = "ID pengguna wajib disertakan untuk melihat jadwal." });
        }

        User? currentUser = null;
        if (userId.HasValue)
        {
            currentUser = await _context.Users.AsNoTracking().FirstOrDefaultAsync(u => u.Id == userId.Value);
            if (currentUser == null || !currentUser.IsActive)
            {
                return Unauthorized(new { message = "Akun pengguna tidak valid atau tidak aktif." });
            }

            if (currentUser.Role != "Admin" &&
                currentUser.Role != "Teknisi" &&
                currentUser.Role != "Pekerja")
            {
                return Forbid();
            }

            if (currentUser.Role == "Teknisi")
            {
                var technicianSpecialty = currentUser.BagianTeknisi;
                query = query.Where(s =>
                    (string.IsNullOrEmpty(s.Form!.BagianTeknisi) ||
                     s.Form.BagianTeknisi == technicianSpecialty) &&
                    (string.IsNullOrEmpty(s.BagianTeknisi) ||
                     s.BagianTeknisi == technicianSpecialty));

                query = query.Where(s =>
                    (s.TargetTeknisiId == null && !s.AssignedTechnicians.Any()) ||
                    s.TargetTeknisiId == currentUser.Id ||
                    s.AssignedTechnicians.Any(st => st.TechnicianId == currentUser.Id));
            }
            else if (currentUser.Role == "Pekerja")
            {
                var workerSpecialty = currentUser.BagianTeknisi;
                query = query.Where(s =>
                    (string.IsNullOrEmpty(s.Form!.BagianTeknisi) ||
                     s.Form.BagianTeknisi == workerSpecialty) &&
                    (string.IsNullOrEmpty(s.BagianTeknisi) ||
                     s.BagianTeknisi == workerSpecialty));
            }
        }

        var schedules = await query
            .OrderBy(s => s.Deadline)
            .ThenBy(s => s.Form!.NamaForm)
            .ToListAsync();

        // Load submissions to correlate status
        var formIds = schedules.Select(s => s.FormId).Distinct().ToList();
        var submissions = await _context.ChecklistSubmissions
            .Include(sub => sub.Teknisi)
            .Where(sub => formIds.Contains(sub.FormId))
            .OrderByDescending(sub => sub.CreatedAt)
            .AsNoTracking()
            .ToListAsync();

        var today = DateTime.Today;
        var todayDayOfWeek = (int)today.DayOfWeek; // 0=Sunday, 1=Monday, 2=Tuesday, 3=Wednesday, etc.
        var result = new List<ScheduleResponseDto>();

        foreach (var s in schedules)
        {
            var targetTechnicianIds = s.AssignedTechnicians
                .Select(st => st.TechnicianId)
                .ToList();
            if (targetTechnicianIds.Count == 0 && s.TargetTeknisiId.HasValue)
            {
                targetTechnicianIds.Add(s.TargetTeknisiId.Value);
            }
            var hasTargetTechnicians = targetTechnicianIds.Count > 0;
            var targetTechnicianNames = s.AssignedTechnicians
                .Where(st => st.Technician != null)
                .Select(st => st.Technician!.NamaLengkap)
                .ToList();
            if (targetTechnicianNames.Count == 0 && s.TargetTeknisi != null)
            {
                targetTechnicianNames.Add(s.TargetTeknisi.NamaLengkap);
            }

            var isMingguanRutin = s.TipeJadwal == "MingguanRutin";
            var isHarian = s.TipeJadwal == "Harian";

            // Tentukan apakah jadwal aktif untuk hari ini
            bool isHariIni = false;
            DateTime currentEffectiveDeadline = s.Deadline;

            if (isMingguanRutin && s.HariRutin.HasValue)
            {
                isHariIni = (todayDayOfWeek == s.HariRutin.Value);
                // Jika jadwal mingguan rutin (misal setiap hari Rabu),
                // deadline untuk siklus minggu ini jatuh pada hari rutin tersebut pada pk 23:59:59.
                var diffDays = s.HariRutin.Value - todayDayOfWeek;
                var effectiveTargetDate = today.AddDays(diffDays);
                currentEffectiveDeadline = new DateTime(effectiveTargetDate.Year, effectiveTargetDate.Month, effectiveTargetDate.Day, 23, 59, 59);
            }
            else if (isHarian)
            {
                isHariIni = s.TanggalKhusus.HasValue ? (s.TanggalKhusus.Value.Date == today) : (s.Deadline.Date == today);
                currentEffectiveDeadline = new DateTime(s.Deadline.Year, s.Deadline.Month, s.Deadline.Day, 23, 59, 59);
            }

            if (todayOnly == true && !isHariIni)
            {
                continue;
            }

            ChecklistSubmission? matchingSubmission = null;
            if (currentUser != null && currentUser.Role == "Teknisi")
            {
                if (isMingguanRutin && s.HariRutin.HasValue)
                {
                    // Untuk rutin mingguan: cocokan submission yang diisi pada hari dan tanggal efektif siklus minggu ini
                    matchingSubmission = submissions.FirstOrDefault(sub =>
                        sub.FormId == s.FormId &&
                        sub.TeknisiId == currentUser.Id &&
                        sub.TanggalPengisian.Date == currentEffectiveDeadline.Date);

                    if (matchingSubmission == null && !hasTargetTechnicians)
                    {
                        matchingSubmission = submissions.FirstOrDefault(sub =>
                            sub.FormId == s.FormId &&
                            sub.TanggalPengisian.Date == currentEffectiveDeadline.Date);
                    }
                }
                else if (isHarian)
                {
                    matchingSubmission = submissions.FirstOrDefault(sub =>
                        sub.FormId == s.FormId &&
                        sub.TeknisiId == currentUser.Id &&
                        sub.TanggalPengisian.Date == currentEffectiveDeadline.Date);

                    if (matchingSubmission == null && !hasTargetTechnicians)
                    {
                        matchingSubmission = submissions.FirstOrDefault(sub =>
                            sub.FormId == s.FormId &&
                            sub.TanggalPengisian.Date == currentEffectiveDeadline.Date);
                    }
                }
                else
                {
                    matchingSubmission = submissions.FirstOrDefault(sub =>
                        sub.FormId == s.FormId &&
                        sub.TeknisiId == currentUser.Id &&
                        sub.TanggalPengisian.Month == s.Bulan &&
                        sub.TanggalPengisian.Year == s.Tahun);

                    if (matchingSubmission == null && !hasTargetTechnicians)
                    {
                        matchingSubmission = submissions.FirstOrDefault(sub =>
                            sub.FormId == s.FormId &&
                            sub.TanggalPengisian.Month == s.Bulan &&
                            sub.TanggalPengisian.Year == s.Tahun);
                    }
                }
            }
            else if (hasTargetTechnicians)
            {
                if (isMingguanRutin || isHarian)
                {
                    matchingSubmission = submissions.FirstOrDefault(sub =>
                        sub.FormId == s.FormId &&
                        targetTechnicianIds.Contains(sub.TeknisiId) &&
                        sub.TanggalPengisian.Date == currentEffectiveDeadline.Date);
                }
                else
                {
                    matchingSubmission = submissions.FirstOrDefault(sub =>
                        sub.FormId == s.FormId &&
                        targetTechnicianIds.Contains(sub.TeknisiId) &&
                        sub.TanggalPengisian.Month == s.Bulan &&
                        sub.TanggalPengisian.Year == s.Tahun);
                }
            }
            else
            {
                if (isMingguanRutin || isHarian)
                {
                    matchingSubmission = submissions.FirstOrDefault(sub =>
                        sub.FormId == s.FormId &&
                        sub.TanggalPengisian.Date == currentEffectiveDeadline.Date);
                }
                else
                {
                    matchingSubmission = submissions.FirstOrDefault(sub =>
                        sub.FormId == s.FormId &&
                        sub.TanggalPengisian.Month == s.Bulan &&
                        sub.TanggalPengisian.Year == s.Tahun);
                }
            }

            string statusPenyelesaian = "BelumDikerjakan";
            int? latestSubmissionId = null;

            if (matchingSubmission != null)
            {
                latestSubmissionId = matchingSubmission.Id;
                statusPenyelesaian = matchingSubmission.Status switch
                {
                    "Approved" => "Selesai",
                    "WaitingApproval" or "Submitted" => "MenungguVerifikasi",
                    "Revision" => "Revisi",
                    "Draft" => "Draft",
                    _ => "BelumDikerjakan"
                };
            }

            var daysRemaining = (int)(currentEffectiveDeadline.Date - today).TotalDays;
            var isDueSoon = (daysRemaining >= 0 && daysRemaining <= 7 && statusPenyelesaian != "Selesai") || (isHariIni && statusPenyelesaian != "Selesai");
            var isOverdue = daysRemaining < 0 && statusPenyelesaian != "Selesai";

            string periodeLabel;
            if (isMingguanRutin && s.HariRutin.HasValue && s.HariRutin.Value >= 0 && s.HariRutin.Value < IndonesianDayNames.Length)
            {
                periodeLabel = $"Rutin Setiap {IndonesianDayNames[s.HariRutin.Value]}";
            }
            else if (isHarian)
            {
                periodeLabel = $"Harian: {currentEffectiveDeadline:dd MMM yyyy}";
            }
            else
            {
                periodeLabel = $"{IndonesianMonthNames[Math.Clamp(s.Bulan, 1, 12)]} {s.Tahun}";
            }

            string? hariRutinLabel = null;
            if (s.HariRutin.HasValue && s.HariRutin.Value >= 0 && s.HariRutin.Value < IndonesianDayNames.Length)
            {
                hariRutinLabel = IndonesianDayNames[s.HariRutin.Value];
            }

            var dto = new ScheduleResponseDto
            {
                Id = s.Id,
                FormId = s.FormId,
                NamaForm = s.Form?.NamaForm ?? "Form Tidak Diketahui",
                DeskripsiForm = s.Form?.Deskripsi,
                Bulan = s.Bulan,
                Tahun = s.Tahun,
                PeriodeLabel = periodeLabel,
                Deadline = currentEffectiveDeadline,
                BagianTeknisi = s.BagianTeknisi,
                TargetTeknisiId = targetTechnicianIds.Count == 1 ? targetTechnicianIds[0] : null,
                TargetTeknisiNama = targetTechnicianNames.Count > 0 ? string.Join(", ", targetTechnicianNames) : null,
                TargetTeknisiIds = targetTechnicianIds,
                TargetTeknisiNamaList = targetTechnicianNames,
                TipeJadwal = s.TipeJadwal ?? "Bulanan",
                HariRutin = s.HariRutin,
                HariRutinLabel = hariRutinLabel,
                TanggalKhusus = s.TanggalKhusus,
                Catatan = s.Catatan,
                CreatedBy = s.CreatedBy,
                CreatedAt = s.CreatedAt,
                IsActive = s.IsActive,
                DaysRemaining = daysRemaining,
                IsDueSoon = isDueSoon,
                IsOverdue = isOverdue,
                IsHariIni = isHariIni,
                StatusPenyelesaian = statusPenyelesaian,
                LatestSubmissionId = latestSubmissionId,
                SubmittedTeknisiNama = matchingSubmission?.Teknisi?.NamaLengkap,
                TanggalPengisian = matchingSubmission?.TanggalPengisian,
                CatatanPekerja = matchingSubmission?.CatatanPekerja,
                CatatanTeknisi = matchingSubmission?.CatatanTeknisi
            };

            if (remindersOnly == true)
            {
                bool isReminderItem;
                if (currentUser != null && currentUser.Role == "Teknisi")
                {
                    // Teknisi needs reminder for: DueSoon, Overdue, or Revision (and not yet completed Selesai)
                    isReminderItem = (isDueSoon || isOverdue || isHariIni || statusPenyelesaian == "Revisi") && statusPenyelesaian != "Selesai";
                }
                else if (currentUser != null && currentUser.Role == "Pekerja")
                {
                    // Pekerja needs reminder for: MenungguVerifikasi, or uncompleted items
                    isReminderItem = statusPenyelesaian == "MenungguVerifikasi" || ((isDueSoon || isOverdue || isHariIni) && statusPenyelesaian != "Selesai");
                }
                else
                {
                    isReminderItem = (isDueSoon || isOverdue || isHariIni || statusPenyelesaian == "Revisi" || statusPenyelesaian == "MenungguVerifikasi") && statusPenyelesaian != "Selesai";
                }

                if (isReminderItem)
                {
                    result.Add(dto);
                }
            }
            else
            {
                result.Add(dto);
            }
        }

        return Ok(result);
    }

    // GET: api/ChecklistSchedules/reminders
    [HttpGet("reminders")]
    public async Task<ActionResult<IEnumerable<ScheduleResponseDto>>> GetActiveReminders([FromQuery] int? userId)
    {
        return await GetSchedules(null, null, null, userId, remindersOnly: true, null, null);
    }

    // GET: api/ChecklistSchedules/today
    [HttpGet("today")]
    public async Task<ActionResult<IEnumerable<ScheduleResponseDto>>> GetTodaySchedules([FromQuery] int? userId)
    {
        return await GetSchedules(null, null, null, userId, remindersOnly: false, null, todayOnly: true);
    }

    // POST: api/ChecklistSchedules
    [HttpPost]
    public async Task<ActionResult<ScheduleResponseDto>> CreateSchedule([FromBody] ScheduleCreateDto dto)
    {
        var form = await _context.ChecklistForms.FindAsync(dto.FormId);
        if (form == null)
        {
            return BadRequest(new { message = "Form checklist tidak ditemukan" });
        }

        var assignment = await ValidateAssignmentAsync(
            dto.CreatedBy,
            dto.BagianTeknisi,
            dto.TargetTeknisiId,
            dto.TargetTeknisiIds,
            form);
        if (assignment.Error != null)
        {
            return BadRequest(new { message = assignment.Error });
        }

        if (dto.Bulan < 1 || dto.Bulan > 12)
        {
            return BadRequest(new { message = "Bulan harus antara 1 dan 12" });
        }

        var tipe = string.IsNullOrWhiteSpace(dto.TipeJadwal) ? "Bulanan" : dto.TipeJadwal;
        DateTime deadline = dto.Deadline;

        // Jika mingguan rutin dan hari dipilih (misal HariRutin = 3 / Rabu), deadline default diatur ke jam 23:59:59 hari tersebut
        if (tipe == "MingguanRutin" && dto.HariRutin.HasValue)
        {
            var today = DateTime.Today;
            int diff = dto.HariRutin.Value - (int)today.DayOfWeek;
            var targetDate = today.AddDays(diff);
            deadline = new DateTime(targetDate.Year, targetDate.Month, targetDate.Day, 23, 59, 59);
        }
        else if (tipe == "Harian" && dto.TanggalKhusus.HasValue)
        {
            deadline = new DateTime(dto.TanggalKhusus.Value.Year, dto.TanggalKhusus.Value.Month, dto.TanggalKhusus.Value.Day, 23, 59, 59);
        }

        var schedule = new ChecklistSchedule
        {
            FormId = dto.FormId,
            Bulan = dto.Bulan,
            Tahun = dto.Tahun,
            Deadline = deadline,
            BagianTeknisi = assignment.Specialty,
            TargetTeknisiId = null,
            AssignedTechnicians = assignment.TargetIds
                .Select(technicianId => new ChecklistScheduleTechnician { TechnicianId = technicianId })
                .ToList(),
            TipeJadwal = tipe,
            HariRutin = dto.HariRutin,
            TanggalKhusus = dto.TanggalKhusus,
            Catatan = dto.Catatan,
            CreatedBy = dto.CreatedBy,
            CreatedAt = DateTime.Now,
            IsActive = true
        };

        _context.ChecklistSchedules.Add(schedule);
        await _context.SaveChangesAsync();

        string? hariRutinLabel = null;
        if (schedule.HariRutin.HasValue && schedule.HariRutin.Value >= 0 && schedule.HariRutin.Value < IndonesianDayNames.Length)
        {
            hariRutinLabel = IndonesianDayNames[schedule.HariRutin.Value];
        }
        var targetTechnicianNames = await _context.Users
            .Where(u => assignment.TargetIds.Contains(u.Id))
            .Select(u => u.NamaLengkap)
            .ToListAsync();

        return CreatedAtAction(nameof(GetSchedules), new { id = schedule.Id }, new ScheduleResponseDto
        {
            Id = schedule.Id,
            FormId = schedule.FormId,
            NamaForm = form.NamaForm,
            Bulan = schedule.Bulan,
            Tahun = schedule.Tahun,
            PeriodeLabel = tipe == "MingguanRutin" && hariRutinLabel != null ? $"Rutin Setiap {hariRutinLabel}" : $"{IndonesianMonthNames[Math.Clamp(schedule.Bulan, 1, 12)]} {schedule.Tahun}",
            Deadline = schedule.Deadline,
            BagianTeknisi = schedule.BagianTeknisi,
            TargetTeknisiId = assignment.TargetIds.Count == 1 ? assignment.TargetIds[0] : null,
            TargetTeknisiIds = assignment.TargetIds,
            TargetTeknisiNamaList = targetTechnicianNames,
            TargetTeknisiNama = targetTechnicianNames.Count > 0
                ? string.Join(", ", targetTechnicianNames)
                : null,
            TipeJadwal = schedule.TipeJadwal,
            HariRutin = schedule.HariRutin,
            HariRutinLabel = hariRutinLabel,
            TanggalKhusus = schedule.TanggalKhusus,
            Catatan = schedule.Catatan,
            IsActive = true,
            StatusPenyelesaian = "BelumDikerjakan"
        });
    }

    // PUT: api/ChecklistSchedules/{id}
    [HttpPut("{id:int}")]
    public async Task<IActionResult> UpdateSchedule(int id, [FromBody] ScheduleUpdateDto dto)
    {
        var schedule = await _context.ChecklistSchedules
            .Include(s => s.AssignedTechnicians)
            .FirstOrDefaultAsync(s => s.Id == id);
        if (schedule == null)
        {
            return NotFound(new { message = "Jadwal checklist tidak ditemukan" });
        }

        var form = await _context.ChecklistForms.FindAsync(schedule.FormId);
        if (form == null)
        {
            return BadRequest(new { message = "Form checklist tidak ditemukan" });
        }

        var assignment = await ValidateAssignmentAsync(
            dto.UpdatedByUserId,
            dto.BagianTeknisi,
            dto.TargetTeknisiId,
            dto.TargetTeknisiIds,
            form);
        if (assignment.Error != null)
        {
            return BadRequest(new { message = assignment.Error });
        }

        schedule.Deadline = dto.Deadline;
        schedule.BagianTeknisi = assignment.Specialty;
        schedule.TargetTeknisiId = null;
        _context.ChecklistScheduleTechnicians.RemoveRange(schedule.AssignedTechnicians);
        schedule.AssignedTechnicians = assignment.TargetIds
            .Select(technicianId => new ChecklistScheduleTechnician { Schedule = schedule, TechnicianId = technicianId })
            .ToList();
        if (!string.IsNullOrWhiteSpace(dto.TipeJadwal)) schedule.TipeJadwal = dto.TipeJadwal;
        if (dto.HariRutin.HasValue) schedule.HariRutin = dto.HariRutin;
        if (dto.TanggalKhusus.HasValue) schedule.TanggalKhusus = dto.TanggalKhusus;
        schedule.Catatan = dto.Catatan;
        schedule.IsActive = dto.IsActive;

        await _context.SaveChangesAsync();
        return Ok(new { message = "Jadwal checklist berhasil diperbarui" });
    }

    private async Task<(string? Specialty, List<int> TargetIds, string? Error)> ValidateAssignmentAsync(
        int? actorId,
        string? requestedSpecialty,
        int? legacyTargetId,
        IEnumerable<int>? requestedTargetIds,
        ChecklistForm form)
    {
        var actor = actorId.HasValue
            ? await _context.Users.AsNoTracking().FirstOrDefaultAsync(u => u.Id == actorId.Value)
            : null;
        if (actor == null || (actor.Role != "Admin" && actor.Role != "Pekerja"))
        {
            return (null, new List<int>(), "Akun Admin atau Pekerja yang membuat penugasan tidak valid.");
        }

        var specialty = string.IsNullOrWhiteSpace(requestedSpecialty) ? null : requestedSpecialty.Trim();
        if (actor.Role == "Pekerja")
        {
            if (string.IsNullOrWhiteSpace(actor.BagianTeknisi))
            {
                return (null, new List<int>(), "Spesialisasi akun Pekerja belum ditetapkan oleh Admin.");
            }
            if (specialty != null && specialty != actor.BagianTeknisi)
            {
                return (null, new List<int>(), "Pekerja hanya dapat membuat penugasan untuk spesialisasinya sendiri.");
            }
            specialty = actor.BagianTeknisi;
        }

        var targetIds = (requestedTargetIds ?? Enumerable.Empty<int>())
            .Concat(legacyTargetId.HasValue ? new[] { legacyTargetId.Value } : Array.Empty<int>())
            .Distinct()
            .ToList();

        if (targetIds.Count > 0)
        {
            var technicians = await _context.Users
                .Where(u => targetIds.Contains(u.Id) && u.Role == "Teknisi" && u.IsActive)
                .ToListAsync();
            if (technicians.Count != targetIds.Count)
            {
                return (null, new List<int>(), "Semua anggota penugasan harus merupakan akun Teknisi aktif.");
            }

            var assignedSpecialties = technicians
                .Select(t => t.BagianTeknisi)
                .Distinct()
                .ToList();
            if (assignedSpecialties.Count != 1 || string.IsNullOrWhiteSpace(assignedSpecialties[0]))
            {
                return (null, new List<int>(), "Anggota grup penugasan harus memiliki spesialisasi yang sama.");
            }

            if (specialty != null && specialty != assignedSpecialties[0])
            {
                return (null, new List<int>(), "Spesialisasi teknisi yang ditugaskan harus sama dengan spesialisasi penugasan.");
            }
            specialty = assignedSpecialties[0];
        }

        if (!string.IsNullOrWhiteSpace(form.BagianTeknisi) &&
            specialty != null &&
            form.BagianTeknisi != specialty)
        {
            return (null, new List<int>(), "Spesialisasi penugasan harus sesuai dengan spesialisasi form checklist.");
        }

        if (specialty != null &&
            !await _context.TechnicianSpecialties.AnyAsync(s => s.Name == specialty))
        {
            return (null, new List<int>(), "Spesialisasi penugasan tidak terdaftar.");
        }

        return (specialty, targetIds, null);
    }

    // DELETE: api/ChecklistSchedules/{id}
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> DeleteSchedule(int id)
    {
        var schedule = await _context.ChecklistSchedules.FindAsync(id);
        if (schedule == null)
        {
            return NotFound(new { message = "Jadwal checklist tidak ditemukan" });
        }

        _context.ChecklistSchedules.Remove(schedule);
        await _context.SaveChangesAsync();
        return Ok(new { message = "Jadwal checklist berhasil dihapus" });
    }

    // POST: api/ChecklistSchedules/generate-monthly
    // Menghasilkan jadwal bulanan untuk seluruh form aktif yang belum memiliki jadwal di bulan/tahun tersebut
    [HttpPost("generate-monthly")]
    public async Task<IActionResult> GenerateMonthly([FromBody] GenerateMonthlyScheduleDto dto)
    {
        if (dto.Bulan < 1 || dto.Bulan > 12)
        {
            return BadRequest(new { message = "Bulan harus antara 1 dan 12" });
        }

        var activeForms = await _context.ChecklistForms
            .Where(f => f.IsActive)
            .ToListAsync();

        var existingFormIds = await _context.ChecklistSchedules
            .Where(s => s.Bulan == dto.Bulan && s.Tahun == dto.Tahun && s.IsActive)
            .Select(s => s.FormId)
            .ToListAsync();

        int daysInMonth = DateTime.DaysInMonth(dto.Tahun, dto.Bulan);
        int targetDay = Math.Clamp(dto.DefaultDeadlineDay, 1, daysInMonth);
        var deadline = new DateTime(dto.Tahun, dto.Bulan, targetDay, 23, 59, 59);

        var newSchedules = new List<ChecklistSchedule>();

        foreach (var form in activeForms)
        {
            if (!existingFormIds.Contains(form.Id))
            {
                newSchedules.Add(new ChecklistSchedule
                {
                    FormId = form.Id,
                    Bulan = dto.Bulan,
                    Tahun = dto.Tahun,
                    Deadline = deadline,
                    Catatan = $"Jadwal inspeksi rutin bulanan periode {IndonesianMonthNames[dto.Bulan]} {dto.Tahun}",
                    CreatedBy = dto.CreatedBy,
                    CreatedAt = DateTime.Now,
                    IsActive = true
                });
            }
        }

        if (newSchedules.Any())
        {
            _context.ChecklistSchedules.AddRange(newSchedules);
            await _context.SaveChangesAsync();
        }

        return Ok(new
        {
            message = $"Berhasil memastikan jadwal bulanan untuk {IndonesianMonthNames[dto.Bulan]} {dto.Tahun}",
            createdCount = newSchedules.Count,
            totalActiveForms = activeForms.Count
        });
    }
}
