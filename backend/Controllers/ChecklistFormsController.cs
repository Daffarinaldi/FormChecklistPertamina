using Backend.Data;
using Backend.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Backend.Controllers;

public class FormImportDto
{
    public string NamaForm { get; set; } = string.Empty;
    public string? Deskripsi { get; set; }
    public string? BagianTeknisi { get; set; }
    public int CreatedBy { get; set; }
    public List<ItemImportDto> Items { get; set; } = new();
}

public class ItemImportDto
{
    public string Pertanyaan { get; set; } = string.Empty;
    public string TipeItem { get; set; } = "Option"; // Option, MultipleSelect, Text
    public string? Pilihan { get; set; }
    public int Urutan { get; set; }
}

[ApiController]
[Route("api/[controller]")]
public class ChecklistFormsController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public ChecklistFormsController(ApplicationDbContext context)
    {
        _context = context;
    }

    // GET: api/checklistforms
    [HttpGet]
    public async Task<ActionResult<IEnumerable<ChecklistForm>>> GetForms([FromQuery] bool? activeOnly, [FromQuery] int? userId)
    {
        var query = _context.ChecklistForms
            .Include(f => f.Items.OrderBy(i => i.Urutan))
            .AsNoTracking();

        if (activeOnly.HasValue && activeOnly.Value)
        {
            query = query.Where(f => f.IsActive);
        }

        if (userId.HasValue && userId.Value > 0)
        {
            var user = await _context.Users.AsNoTracking().FirstOrDefaultAsync(u => u.Id == userId.Value);
            if (user != null && user.Role == "Teknisi")
            {
                query = query.Where(f =>
                    string.IsNullOrEmpty(f.BagianTeknisi) ||
                    f.BagianTeknisi == user.BagianTeknisi);
            }
        }

        var forms = await query
            .OrderByDescending(f => f.CreatedAt)
            .ToListAsync();

        return Ok(forms);
    }

    // GET: api/checklistforms/1
    [HttpGet("{id:int}")]
    public async Task<ActionResult<ChecklistForm>> GetForm(int id, [FromQuery] int? userId)
    {
        var form = await _context.ChecklistForms
            .Include(f => f.Items.OrderBy(i => i.Urutan))
            .AsNoTracking()
            .FirstOrDefaultAsync(f => f.Id == id);

        if (form == null)
        {
            return NotFound(new { message = "Form checklist tidak ditemukan" });
        }

        if (userId.HasValue && userId.Value > 0)
        {
            var user = await _context.Users.AsNoTracking().FirstOrDefaultAsync(u => u.Id == userId.Value);
            if (user?.Role == "Teknisi" &&
                !string.IsNullOrWhiteSpace(form.BagianTeknisi) &&
                !string.Equals(user.BagianTeknisi, form.BagianTeknisi, StringComparison.OrdinalIgnoreCase))
            {
                return StatusCode(StatusCodes.Status403Forbidden, new
                {
                    message = "Form checklist ini tidak sesuai dengan spesialisasi Teknisi Anda"
                });
            }
        }

        return Ok(form);
    }

    // POST: api/checklistforms
    [HttpPost]
    public async Task<ActionResult<ChecklistForm>> CreateForm(ChecklistForm form)
    {
        if (string.IsNullOrWhiteSpace(form.NamaForm))
        {
            return BadRequest(new
            {
                message = "Nama form wajib diisi"
            });
        }

        if (form.CreatedBy <= 0)
        {
            return BadRequest(new
            {
                message = "CreatedBy wajib diisi"
            });
        }

        var userExists = await _context.Users
            .AnyAsync(u => u.Id == form.CreatedBy);

        if (!userExists)
        {
            return BadRequest(new
            {
                message = "User pembuat form tidak ditemukan"
            });
        }

        form.Id = 0;
        form.BagianTeknisi = string.IsNullOrWhiteSpace(form.BagianTeknisi) ? null : form.BagianTeknisi.Trim();
        form.CreatedAt = DateTime.Now;
        form.IsActive = true;

        _context.ChecklistForms.Add(form);

        await _context.SaveChangesAsync();

        return CreatedAtAction(
            nameof(GetForm),
            new { id = form.Id },
            form
        );
    }

    // POST: api/checklistforms/import
    [HttpPost("import")]
    public async Task<ActionResult<ChecklistForm>> ImportForm([FromBody] FormImportDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.NamaForm))
        {
            return BadRequest(new { message = "Nama form wajib diisi" });
        }

        int creatorId = dto.CreatedBy;
        if (creatorId <= 0)
        {
            var adminUser = await _context.Users.FirstOrDefaultAsync(u => u.Role == "Admin");
            creatorId = adminUser?.Id ?? 1;
        }

        var form = new ChecklistForm
        {
            NamaForm = dto.NamaForm,
            Deskripsi = dto.Deskripsi,
            BagianTeknisi = string.IsNullOrWhiteSpace(dto.BagianTeknisi) ? null : dto.BagianTeknisi.Trim(),
            CreatedBy = creatorId,
            IsActive = true,
            CreatedAt = DateTime.Now
        };

        _context.ChecklistForms.Add(form);
        await _context.SaveChangesAsync();

        int urutanIdx = 1;
        foreach (var itemDto in dto.Items)
        {
            if (string.IsNullOrWhiteSpace(itemDto.Pertanyaan)) continue;

            var item = new ChecklistItem
            {
                FormId = form.Id,
                Pertanyaan = itemDto.Pertanyaan,
                TipeItem = string.IsNullOrWhiteSpace(itemDto.TipeItem) ? "Option" : itemDto.TipeItem,
                Pilihan = itemDto.Pilihan,
                Urutan = itemDto.Urutan > 0 ? itemDto.Urutan : urutanIdx++
            };
            _context.ChecklistItems.Add(item);
        }

        await _context.SaveChangesAsync();

        var importedForm = await _context.ChecklistForms
            .Include(f => f.Items.OrderBy(i => i.Urutan))
            .FirstOrDefaultAsync(f => f.Id == form.Id);

        return Ok(importedForm);
    }

    // PUT: api/checklistforms/1
    [HttpPut("{id:int}")]
    public async Task<IActionResult> UpdateForm(int id, ChecklistForm updatedForm)
    {
        var form = await _context.ChecklistForms.FindAsync(id);
        if (form == null)
        {
            return NotFound(new { message = "Form checklist tidak ditemukan" });
        }

        if (string.IsNullOrWhiteSpace(updatedForm.NamaForm))
        {
            return BadRequest(new { message = "Nama form wajib diisi" });
        }

        form.NamaForm = updatedForm.NamaForm;
        form.Deskripsi = updatedForm.Deskripsi;
        form.BagianTeknisi = string.IsNullOrWhiteSpace(updatedForm.BagianTeknisi)
            ? null
            : updatedForm.BagianTeknisi.Trim();
        form.IsActive = updatedForm.IsActive;
        form.UpdatedAt = DateTime.Now;

        await _context.SaveChangesAsync();
        return Ok(form);
    }

    // DELETE: api/checklistforms/1
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> DeleteForm(int id)
    {
        var form = await _context.ChecklistForms.FindAsync(id);
        if (form == null)
        {
            return NotFound(new { message = "Form checklist tidak ditemukan" });
        }

        var hasSubmissions = await _context.ChecklistSubmissions
            .AnyAsync(s => s.FormId == id);

        if (hasSubmissions)
        {
            return Conflict(new
            {
                message = "Form tidak dapat dihapus karena sudah memiliki riwayat submission"
            });
        }

        _context.ChecklistForms.Remove(form);
        await _context.SaveChangesAsync();

        return Ok(new { message = "Form checklist berhasil dihapus" });
    }
}