using Backend.Data;
using Backend.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Backend.Controllers;

public class CreateTechnicianSpecialtyDto
{
    public string Name { get; set; } = string.Empty;
}

[ApiController]
[Route("api/[controller]")]
public class TechnicianSpecialtiesController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public TechnicianSpecialtiesController(ApplicationDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<string>>> GetSpecialties()
    {
        var specialties = await _context.TechnicianSpecialties
            .AsNoTracking()
            .OrderBy(s => s.Id)
            .Select(s => s.Name)
            .ToListAsync();

        return Ok(specialties);
    }

    [HttpPost]
    public async Task<ActionResult<string>> CreateSpecialty([FromBody] CreateTechnicianSpecialtyDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.Name))
        {
            return BadRequest(new { message = "Nama spesialisasi wajib diisi" });
        }

        var name = dto.Name.Trim();
        if (name.Length > 100)
        {
            return BadRequest(new { message = "Nama spesialisasi maksimal 100 karakter" });
        }

        var exists = await _context.TechnicianSpecialties
            .AnyAsync(s => s.Name.ToLower() == name.ToLower());
        if (exists)
        {
            return Conflict(new { message = "Spesialisasi tersebut sudah terdaftar" });
        }

        var specialty = new TechnicianSpecialty { Name = name };
        _context.TechnicianSpecialties.Add(specialty);
        await _context.SaveChangesAsync();

        return Ok(specialty.Name);
    }

    [HttpDelete]
    public async Task<IActionResult> DeleteSpecialty([FromQuery] string name)
    {
        var specialty = await _context.TechnicianSpecialties
            .FirstOrDefaultAsync(s => s.Name == name);
        if (specialty == null)
        {
            return NotFound(new { message = "Spesialisasi tidak ditemukan" });
        }

        var isAssignedToTechnician = await _context.Users
            .AnyAsync(u => u.BagianTeknisi == specialty.Name);
        var isAssignedToForm = await _context.ChecklistForms
            .AnyAsync(f => f.BagianTeknisi == specialty.Name);
        var isAssignedToSchedule = await _context.ChecklistSchedules
            .AnyAsync(s => s.BagianTeknisi == specialty.Name);

        if (isAssignedToTechnician || isAssignedToForm || isAssignedToSchedule)
        {
            return Conflict(new
            {
                message = $"Spesialisasi \"{specialty.Name}\" masih digunakan. Pindahkan akun Teknisi/Pekerja, form, atau jadwal ke spesialisasi lain sebelum menghapusnya."
            });
        }

        _context.TechnicianSpecialties.Remove(specialty);
        await _context.SaveChangesAsync();

        return Ok(new { message = $"Spesialisasi \"{specialty.Name}\" berhasil dihapus" });
    }
}
