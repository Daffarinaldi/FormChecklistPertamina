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

    // GET: api/ChecklistSchedules
    [HttpGet]
    public async Task<ActionResult<IEnumerable<ScheduleResponseDto>>> GetSchedules(
        [FromQuery] int? bulan,
        [FromQuery] int? tahun,
        [FromQuery] string? bagianTeknisi,
        [FromQuery] int? userId,
        [FromQuery] bool? remindersOnly)
    {
        var query = _context.ChecklistSchedules
            .Include(s => s.Form)
            .Include(s => s.TargetTeknisi)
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

        if (!string.IsNullOrWhiteSpace(bagianTeknisi))
        {
            query = query.Where(s => s.BagianTeknisi == null || s.BagianTeknisi == "" || s.BagianTeknisi == bagianTeknisi);
        }

        // If filtering by user (e.g. technician with allowed forms)
        User? currentUser = null;
        if (userId.HasValue && userId.Value > 0)
        {
            currentUser = await _context.Users.AsNoTracking().FirstOrDefaultAsync(u => u.Id == userId.Value);
            if (currentUser != null && currentUser.Role == "Teknisi")
            {
                if (!string.IsNullOrWhiteSpace(currentUser.AllowedFormIds))
                {
                    var allowedIds = currentUser.AllowedFormIds
                        .Split(new[] { ',', ';', ' ' }, StringSplitOptions.RemoveEmptyEntries)
                        .Select(s => int.TryParse(s.Trim(), out var parsedId) ? parsedId : (int?)null)
                        .Where(id => id.HasValue)
                        .Select(id => id!.Value)
                        .ToList();

                    query = query.Where(s => allowedIds.Contains(s.FormId));
                }

                if (!string.IsNullOrWhiteSpace(currentUser.BagianTeknisi))
                {
                    query = query.Where(s => s.BagianTeknisi == null || s.BagianTeknisi == "" || s.BagianTeknisi == currentUser.BagianTeknisi);
                }

                query = query.Where(s => s.TargetTeknisiId == null || s.TargetTeknisiId == currentUser.Id);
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
        var result = new List<ScheduleResponseDto>();

        foreach (var s in schedules)
        {
            ChecklistSubmission? matchingSubmission = null;
            if (currentUser != null && currentUser.Role == "Teknisi")
            {
                matchingSubmission = submissions.FirstOrDefault(sub =>
                    sub.FormId == s.FormId &&
                    sub.TeknisiId == currentUser.Id &&
                    sub.TanggalPengisian.Month == s.Bulan &&
                    sub.TanggalPengisian.Year == s.Tahun);

                if (matchingSubmission == null && s.TargetTeknisiId == null)
                {
                    matchingSubmission = submissions.FirstOrDefault(sub =>
                        sub.FormId == s.FormId &&
                        sub.TanggalPengisian.Month == s.Bulan &&
                        sub.TanggalPengisian.Year == s.Tahun);
                }
            }
            else if (s.TargetTeknisiId.HasValue)
            {
                matchingSubmission = submissions.FirstOrDefault(sub =>
                    sub.FormId == s.FormId &&
                    sub.TeknisiId == s.TargetTeknisiId.Value &&
                    sub.TanggalPengisian.Month == s.Bulan &&
                    sub.TanggalPengisian.Year == s.Tahun);
            }
            else
            {
                matchingSubmission = submissions.FirstOrDefault(sub =>
                    sub.FormId == s.FormId &&
                    sub.TanggalPengisian.Month == s.Bulan &&
                    sub.TanggalPengisian.Year == s.Tahun);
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

            var daysRemaining = (int)(s.Deadline.Date - today).TotalDays;
            var isDueSoon = daysRemaining >= 0 && daysRemaining <= 7 && statusPenyelesaian != "Selesai";
            var isOverdue = daysRemaining < 0 && statusPenyelesaian != "Selesai";

            var dto = new ScheduleResponseDto
            {
                Id = s.Id,
                FormId = s.FormId,
                NamaForm = s.Form?.NamaForm ?? "Form Tidak Diketahui",
                DeskripsiForm = s.Form?.Deskripsi,
                Bulan = s.Bulan,
                Tahun = s.Tahun,
                PeriodeLabel = $"{IndonesianMonthNames[Math.Clamp(s.Bulan, 1, 12)]} {s.Tahun}",
                Deadline = s.Deadline,
                BagianTeknisi = s.BagianTeknisi,
                TargetTeknisiId = s.TargetTeknisiId,
                TargetTeknisiNama = s.TargetTeknisi?.NamaLengkap,
                Catatan = s.Catatan,
                CreatedBy = s.CreatedBy,
                CreatedAt = s.CreatedAt,
                IsActive = s.IsActive,
                DaysRemaining = daysRemaining,
                IsDueSoon = isDueSoon,
                IsOverdue = isOverdue,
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
                    isReminderItem = (isDueSoon || isOverdue || statusPenyelesaian == "Revisi") && statusPenyelesaian != "Selesai";
                }
                else if (currentUser != null && currentUser.Role == "Pekerja")
                {
                    // Pekerja needs reminder for: MenungguVerifikasi, or uncompleted items
                    isReminderItem = statusPenyelesaian == "MenungguVerifikasi" || ((isDueSoon || isOverdue) && statusPenyelesaian != "Selesai");
                }
                else
                {
                    isReminderItem = (isDueSoon || isOverdue || statusPenyelesaian == "Revisi" || statusPenyelesaian == "MenungguVerifikasi") && statusPenyelesaian != "Selesai";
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
        return await GetSchedules(null, null, null, userId, remindersOnly: true);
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

        if (dto.Bulan < 1 || dto.Bulan > 12)
        {
            return BadRequest(new { message = "Bulan harus antara 1 dan 12" });
        }

        var schedule = new ChecklistSchedule
        {
            FormId = dto.FormId,
            Bulan = dto.Bulan,
            Tahun = dto.Tahun,
            Deadline = dto.Deadline,
            BagianTeknisi = dto.BagianTeknisi,
            TargetTeknisiId = dto.TargetTeknisiId,
            Catatan = dto.Catatan,
            CreatedBy = dto.CreatedBy,
            CreatedAt = DateTime.Now,
            IsActive = true
        };

        _context.ChecklistSchedules.Add(schedule);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetSchedules), new { id = schedule.Id }, new ScheduleResponseDto
        {
            Id = schedule.Id,
            FormId = schedule.FormId,
            NamaForm = form.NamaForm,
            Bulan = schedule.Bulan,
            Tahun = schedule.Tahun,
            PeriodeLabel = $"{IndonesianMonthNames[Math.Clamp(schedule.Bulan, 1, 12)]} {schedule.Tahun}",
            Deadline = schedule.Deadline,
            BagianTeknisi = schedule.BagianTeknisi,
            Catatan = schedule.Catatan,
            IsActive = true,
            StatusPenyelesaian = "BelumDikerjakan"
        });
    }

    // PUT: api/ChecklistSchedules/{id}
    [HttpPut("{id:int}")]
    public async Task<IActionResult> UpdateSchedule(int id, [FromBody] ScheduleUpdateDto dto)
    {
        var schedule = await _context.ChecklistSchedules.FindAsync(id);
        if (schedule == null)
        {
            return NotFound(new { message = "Jadwal checklist tidak ditemukan" });
        }

        schedule.Deadline = dto.Deadline;
        schedule.BagianTeknisi = dto.BagianTeknisi;
        schedule.TargetTeknisiId = dto.TargetTeknisiId;
        schedule.Catatan = dto.Catatan;
        schedule.IsActive = dto.IsActive;

        await _context.SaveChangesAsync();
        return Ok(new { message = "Jadwal checklist berhasil diperbarui" });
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
