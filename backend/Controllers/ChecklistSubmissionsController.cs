using Backend.Data;
using Backend.DTOs;
using Backend.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Backend.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ChecklistSubmissionsController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public ChecklistSubmissionsController(ApplicationDbContext context)
    {
        _context = context;
    }

    private static bool CanAccessForm(User? technician, ChecklistForm? form)
    {
        return technician != null &&
            form != null &&
            (technician.Role != "Teknisi" ||
             string.IsNullOrWhiteSpace(form.BagianTeknisi) ||
             string.Equals(technician.BagianTeknisi, form.BagianTeknisi, StringComparison.OrdinalIgnoreCase));
    }

    // GET: api/ChecklistSubmissions
    [HttpGet]
    public async Task<ActionResult<IEnumerable<ChecklistSubmission>>> GetSubmissions([FromQuery] string? status)
    {
        var query = _context.ChecklistSubmissions
            .Include(s => s.Form)
            .Include(s => s.Teknisi)
            .Include(s => s.Pekerja)
            .Include(s => s.Responses)
                .ThenInclude(r => r.ChecklistItem)
            .AsNoTracking();

        if (!string.IsNullOrWhiteSpace(status))
        {
            query = query.Where(s => s.Status == status);
        }

        var list = await query
            .OrderByDescending(s => s.CreatedAt)
            .ToListAsync();

        return Ok(list);
    }

    // GET: api/ChecklistSubmissions/1
    [HttpGet("{id:int}")]
    public async Task<ActionResult<ChecklistSubmission>> GetSubmission(int id)
    {
        var submission = await _context.ChecklistSubmissions
            .Include(s => s.Form)
                .ThenInclude(f => f!.Items.OrderBy(i => i.Urutan))
            .Include(s => s.Teknisi)
            .Include(s => s.Pekerja)
            .Include(s => s.Responses)
                .ThenInclude(r => r.ChecklistItem)
            .AsNoTracking()
            .FirstOrDefaultAsync(s => s.Id == id);

        if (submission == null)
        {
            return NotFound(new { message = "Checklist submission tidak ditemukan" });
        }

        return Ok(submission);
    }

    // GET: api/ChecklistSubmissions/technician/2
    [HttpGet("technician/{userId:int}")]
    public async Task<ActionResult<IEnumerable<ChecklistSubmission>>> GetTechnicianSubmissions(int userId)
    {
        var submissions = await _context.ChecklistSubmissions
            .Include(s => s.Form)
            .Include(s => s.Pekerja)
            .Include(s => s.Responses)
            .Where(s => s.TeknisiId == userId)
            .OrderByDescending(s => s.CreatedAt)
            .AsNoTracking()
            .ToListAsync();

        return Ok(submissions);
    }

    // GET: api/ChecklistSubmissions/worker/pending
    [HttpGet("worker/pending")]
    public async Task<ActionResult<IEnumerable<ChecklistSubmission>>> GetWorkerPendingSubmissions()
    {
        var submissions = await _context.ChecklistSubmissions
            .Include(s => s.Form)
            .Include(s => s.Teknisi)
            .Include(s => s.Responses)
            .Where(s => s.Status == "WaitingApproval" || s.Status == "Submitted")
            .OrderByDescending(s => s.SubmittedAt ?? s.CreatedAt)
            .AsNoTracking()
            .ToListAsync();

        return Ok(submissions);
    }

    // GET: api/ChecklistSubmissions/admin/history
    [HttpGet("admin/history")]
    public async Task<ActionResult<IEnumerable<ChecklistSubmission>>> GetAdminHistory()
    {
        var submissions = await _context.ChecklistSubmissions
            .Include(s => s.Form)
            .Include(s => s.Teknisi)
            .Include(s => s.Pekerja)
            .Include(s => s.Responses)
            .Where(s => s.Status == "Approved")
            .OrderByDescending(s => s.ReviewedAt ?? s.CreatedAt)
            .AsNoTracking()
            .ToListAsync();

        return Ok(submissions);
    }

    // GET: api/ChecklistSubmissions/dashboard-summary
    [HttpGet("dashboard-summary")]
    public async Task<ActionResult<object>> GetDashboardSummary()
    {
        var totalUsers = await _context.Users.CountAsync();
        var totalForms = await _context.ChecklistForms.CountAsync(f => f.IsActive);
        var totalSubmissions = await _context.ChecklistSubmissions.CountAsync();
        var waitingApprovalCount = await _context.ChecklistSubmissions
            .CountAsync(s => s.Status == "WaitingApproval" || s.Status == "Submitted");
        var approvedCount = await _context.ChecklistSubmissions.CountAsync(s => s.Status == "Approved");
        var revisionCount = await _context.ChecklistSubmissions.CountAsync(s => s.Status == "Revision");
        var draftCount = await _context.ChecklistSubmissions.CountAsync(s => s.Status == "Draft");

        return Ok(new
        {
            totalUsers,
            totalForms,
            totalSubmissions,
            waitingApprovalCount,
            approvedCount,
            revisionCount,
            draftCount
        });
    }

    // POST: api/ChecklistSubmissions
    [HttpPost]
    public async Task<ActionResult<ChecklistSubmission>> CreateSubmission([FromBody] SubmissionCreateDto dto)
    {
        if (dto.FormId <= 0)
        {
            return BadRequest(new { message = "FormId wajib diisi" });
        }

        var form = await _context.ChecklistForms
            .Include(f => f.Items)
            .FirstOrDefaultAsync(f => f.Id == dto.FormId);

        if (form == null || !form.IsActive)
        {
            return BadRequest(new { message = "Form checklist tidak ditemukan atau tidak aktif" });
        }

        var teknisi = await _context.Users.FindAsync(dto.TeknisiId);
        if (teknisi == null || (teknisi.Role != "Teknisi" && teknisi.Role != "Admin"))
        {
            return BadRequest(new { message = "User pembuat submission harus ber-role Teknisi" });
        }

        if (!CanAccessForm(teknisi, form))
        {
            return BadRequest(new { message = "Form checklist ini tidak sesuai dengan spesialisasi Teknisi Anda" });
        }

        string initialStatus = dto.SubmitImmediately ? "WaitingApproval" : "Draft";
        DateTime? submittedTime = dto.SubmitImmediately ? DateTime.Now : null;

        var submission = new ChecklistSubmission
        {
            FormId = dto.FormId,
            TeknisiId = dto.TeknisiId,
            TanggalPengisian = DateTime.Now,
            Status = initialStatus,
            CatatanTeknisi = dto.CatatanTeknisi,
            CreatedAt = DateTime.Now,
            SubmittedAt = submittedTime
        };

        _context.ChecklistSubmissions.Add(submission);
        await _context.SaveChangesAsync();

        // Create responses
        foreach (var rDto in dto.Responses)
        {
            var response = new ChecklistResponse
            {
                SubmissionId = submission.Id,
                ChecklistItemId = rDto.ChecklistItemId,
                Hasil = string.IsNullOrWhiteSpace(rDto.Hasil) ? "Baik" : rDto.Hasil,
                Catatan = rDto.Catatan
            };
            _context.ChecklistResponses.Add(response);
        }

        await _context.SaveChangesAsync();

        var created = await _context.ChecklistSubmissions
            .Include(s => s.Form)
            .Include(s => s.Teknisi)
            .Include(s => s.Responses)
            .FirstOrDefaultAsync(s => s.Id == submission.Id);

        return CreatedAtAction(nameof(GetSubmission), new { id = submission.Id }, created);
    }

    // PUT: api/ChecklistSubmissions/1
    [HttpPut("{id:int}")]
    public async Task<IActionResult> UpdateSubmission(int id, [FromBody] SubmissionUpdateDto dto)
    {
        var submission = await _context.ChecklistSubmissions
            .Include(s => s.Responses)
            .Include(s => s.Form)
            .Include(s => s.Teknisi)
            .FirstOrDefaultAsync(s => s.Id == id);

        if (submission == null)
        {
            return NotFound(new { message = "Checklist submission tidak ditemukan" });
        }

        if (!CanAccessForm(submission.Teknisi, submission.Form))
        {
            return BadRequest(new { message = "Form checklist ini tidak sesuai dengan spesialisasi Teknisi Anda" });
        }

        if (submission.Status != "Draft" && submission.Status != "Revision")
        {
            return BadRequest(new { message = "Hanya submission berstatus Draft atau Revision yang dapat diubah" });
        }

        submission.CatatanTeknisi = dto.CatatanTeknisi;
        if (dto.SubmitImmediately)
        {
            submission.Status = "WaitingApproval";
            submission.SubmittedAt = DateTime.Now;
        }

        // Remove old responses & add new ones
        _context.ChecklistResponses.RemoveRange(submission.Responses);

        foreach (var rDto in dto.Responses)
        {
            _context.ChecklistResponses.Add(new ChecklistResponse
            {
                SubmissionId = submission.Id,
                ChecklistItemId = rDto.ChecklistItemId,
                Hasil = string.IsNullOrWhiteSpace(rDto.Hasil) ? "Baik" : rDto.Hasil,
                Catatan = rDto.Catatan
            });
        }

        await _context.SaveChangesAsync();
        return Ok(new { message = "Submission berhasil diperbarui", submissionId = id });
    }

    // POST: api/ChecklistSubmissions/1/submit
    [HttpPost("{id:int}/submit")]
    public async Task<IActionResult> SubmitSubmission(int id)
    {
        var submission = await _context.ChecklistSubmissions
            .Include(s => s.Form)
            .Include(s => s.Teknisi)
            .FirstOrDefaultAsync(s => s.Id == id);
        if (submission == null)
        {
            return NotFound(new { message = "Submission tidak ditemukan" });
        }

        if (!CanAccessForm(submission.Teknisi, submission.Form))
        {
            return BadRequest(new { message = "Form checklist ini tidak sesuai dengan spesialisasi Teknisi Anda" });
        }

        if (submission.Status != "Draft" && submission.Status != "Revision")
        {
            return BadRequest(new { message = "Submission sudah dikirim sebelumnya" });
        }

        submission.Status = "WaitingApproval";
        submission.SubmittedAt = DateTime.Now;

        await _context.SaveChangesAsync();
        return Ok(new { message = "Checklist berhasil disubmit dan menunggu persetujuan Pekerja", status = submission.Status });
    }

    // POST: api/ChecklistSubmissions/1/approve
    [HttpPost("{id:int}/approve")]
    public async Task<IActionResult> ApproveSubmission(int id, [FromBody] ReviewDto dto)
    {
        var submission = await _context.ChecklistSubmissions.FindAsync(id);
        if (submission == null)
        {
            return NotFound(new { message = "Submission tidak ditemukan" });
        }

        var pekerja = await _context.Users.FindAsync(dto.PekerjaId);
        if (pekerja == null || (pekerja.Role != "Pekerja" && pekerja.Role != "Admin"))
        {
            return BadRequest(new { message = "User peninjau harus ber-role Pekerja" });
        }

        submission.Status = "Approved";
        submission.PekerjaId = dto.PekerjaId;
        submission.CatatanPekerja = dto.CatatanPekerja;
        submission.ReviewedAt = DateTime.Now;

        await _context.SaveChangesAsync();
        return Ok(new { message = "Submission berhasil disetujui", status = submission.Status });
    }

    // POST: api/ChecklistSubmissions/1/revision
    [HttpPost("{id:int}/revision")]
    public async Task<IActionResult> RevisionSubmission(int id, [FromBody] ReviewDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.CatatanPekerja))
        {
            return BadRequest(new { message = "Catatan revisi wajib diisi jika meminta revisi" });
        }

        var submission = await _context.ChecklistSubmissions.FindAsync(id);
        if (submission == null)
        {
            return NotFound(new { message = "Submission tidak ditemukan" });
        }

        var pekerja = await _context.Users.FindAsync(dto.PekerjaId);
        if (pekerja == null || (pekerja.Role != "Pekerja" && pekerja.Role != "Admin"))
        {
            return BadRequest(new { message = "User peninjau harus ber-role Pekerja" });
        }

        submission.Status = "Revision";
        submission.PekerjaId = dto.PekerjaId;
        submission.CatatanPekerja = dto.CatatanPekerja;
        submission.ReviewedAt = DateTime.Now;

        await _context.SaveChangesAsync();
        return Ok(new { message = "Permintaan revisi telah dikirimkan ke Teknisi", status = submission.Status });
    }
}
