using Backend.Data;
using Backend.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Backend.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ChecklistItemsController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public ChecklistItemsController(ApplicationDbContext context)
    {
        _context = context;
    }

    // ==================================================
    // GET: api/ChecklistItems/form/1
    // Mengambil semua item berdasarkan FormId
    // ==================================================

    [HttpGet("form/{formId:int}")]
    public async Task<ActionResult<IEnumerable<ChecklistItem>>> GetItems(
        int formId)
    {
        // Cek apakah form ada
        var formExists = await _context.ChecklistForms
            .AnyAsync(f => f.Id == formId);

        if (!formExists)
        {
            return NotFound(new
            {
                message = "Form checklist tidak ditemukan"
            });
        }

        var items = await _context.ChecklistItems
            .Where(i => i.FormId == formId)
            .OrderBy(i => i.Urutan)
            .AsNoTracking()
            .ToListAsync();

        return Ok(items);
    }


    // ==================================================
    // GET: api/ChecklistItems/1
    // Mengambil satu item berdasarkan ID
    // ==================================================

    [HttpGet("{id:int}")]
    public async Task<ActionResult<ChecklistItem>> GetItem(int id)
    {
        var item = await _context.ChecklistItems
            .AsNoTracking()
            .FirstOrDefaultAsync(i => i.Id == id);

        if (item == null)
        {
            return NotFound(new
            {
                message = "Checklist item tidak ditemukan"
            });
        }

        return Ok(item);
    }


    // ==================================================
    // POST: api/ChecklistItems
    // Membuat item checklist baru
    // ==================================================

    [HttpPost]
    public async Task<ActionResult<ChecklistItem>> CreateItem(
        ChecklistItem item)
    {
        // Validasi pertanyaan
        if (string.IsNullOrWhiteSpace(item.Pertanyaan))
        {
            return BadRequest(new
            {
                message = "Pertanyaan checklist wajib diisi"
            });
        }

        // Validasi FormId
        if (item.FormId <= 0)
        {
            return BadRequest(new
            {
                message = "FormId wajib diisi"
            });
        }

        // Cek apakah form tersedia
        var formExists = await _context.ChecklistForms
            .AnyAsync(f => f.Id == item.FormId);

        if (!formExists)
        {
            return BadRequest(new
            {
                message = "Form checklist tidak ditemukan"
            });
        }

        // ID dibuat otomatis oleh SQL Server
        item.Id = 0;

        // Jika urutan belum diberikan
        if (item.Urutan <= 0)
        {
            var lastUrutan = await _context.ChecklistItems
                .Where(i => i.FormId == item.FormId)
                .Select(i => (int?)i.Urutan)
                .MaxAsync();

            item.Urutan = (lastUrutan ?? 0) + 1;
        }

        _context.ChecklistItems.Add(item);

        await _context.SaveChangesAsync();

        return CreatedAtAction(
            nameof(GetItem),
            new { id = item.Id },
            item
        );
    }


    // ==================================================
    // PUT: api/ChecklistItems/1
    // Mengubah item checklist
    // ==================================================

    [HttpPut("{id:int}")]
    public async Task<IActionResult> UpdateItem(
        int id,
        ChecklistItem item)
    {
        if (id != item.Id)
        {
            return BadRequest(new
            {
                message = "ID tidak sesuai"
            });
        }

        if (string.IsNullOrWhiteSpace(item.Pertanyaan))
        {
            return BadRequest(new
            {
                message = "Pertanyaan checklist wajib diisi"
            });
        }

        var existingItem = await _context.ChecklistItems
            .FirstOrDefaultAsync(i => i.Id == id);

        if (existingItem == null)
        {
            return NotFound(new
            {
                message = "Checklist item tidak ditemukan"
            });
        }

        // Pastikan form tujuan masih ada
        var formExists = await _context.ChecklistForms
            .AnyAsync(f => f.Id == item.FormId);

        if (!formExists)
        {
            return BadRequest(new
            {
                message = "Form checklist tidak ditemukan"
            });
        }

        existingItem.FormId = item.FormId;
        existingItem.Pertanyaan = item.Pertanyaan;
        existingItem.Urutan = item.Urutan;

        await _context.SaveChangesAsync();

        return NoContent();
    }


    // ==================================================
    // DELETE: api/ChecklistItems/1
    // Menghapus item checklist
    // ==================================================

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> DeleteItem(int id)
    {
        var item = await _context.ChecklistItems
            .FirstOrDefaultAsync(i => i.Id == id);

        if (item == null)
        {
            return NotFound(new
            {
                message = "Checklist item tidak ditemukan"
            });
        }

        _context.ChecklistItems.Remove(item);

        await _context.SaveChangesAsync();

        return NoContent();
    }
}