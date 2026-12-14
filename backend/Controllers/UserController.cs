using Backend.Data;
using Backend.DTOs;
using Backend.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Backend.Controllers;

[ApiController]
[Route("api/[controller]")]
public class UsersController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public UsersController(ApplicationDbContext context)
    {
        _context = context;
    }

    // GET: api/users
    [HttpGet]
    public async Task<ActionResult<IEnumerable<User>>> GetUsers()
    {
        var users = await _context.Users
            .OrderBy(u => u.Id)
            .AsNoTracking()
            .ToListAsync();

        return Ok(users);
    }

    [HttpGet("technicians")]
    public async Task<IActionResult> GetAssignableTechnicians(
        [FromQuery] int assignedByUserId,
        [FromQuery] string? specialty)
    {
        var assigningUser = await _context.Users
            .AsNoTracking()
            .FirstOrDefaultAsync(u => u.Id == assignedByUserId);
        if (assigningUser == null ||
            (assigningUser.Role != "Admin" && assigningUser.Role != "Pekerja"))
        {
            return BadRequest(new { message = "Akun Admin atau Pekerja tidak valid." });
        }

        if (assigningUser.Role == "Pekerja")
        {
            if (string.IsNullOrWhiteSpace(assigningUser.BagianTeknisi))
            {
                return BadRequest(new { message = "Spesialisasi akun Pekerja belum ditetapkan oleh Admin." });
            }
            if (!string.IsNullOrWhiteSpace(specialty) &&
                specialty != assigningUser.BagianTeknisi)
            {
                return Forbid();
            }
            specialty = assigningUser.BagianTeknisi;
        }

        var query = _context.Users
            .AsNoTracking()
            .Where(u =>
                u.Role == "Teknisi" &&
                u.IsActive &&
                u.BagianTeknisi != null &&
                u.BagianTeknisi != "");
        if (!string.IsNullOrWhiteSpace(specialty))
        {
            query = query.Where(u => u.BagianTeknisi == specialty);
        }

        var technicians = await query
            .OrderBy(u => u.NamaLengkap)
            .Select(u => new
            {
                u.Id,
                u.Username,
                u.NamaLengkap,
                u.BagianTeknisi
            })
            .ToListAsync();

        return Ok(technicians);
    }

    // GET: api/users/1
    [HttpGet("{id:int}")]
    public async Task<ActionResult<User>> GetUser(int id)
    {
        var user = await _context.Users
            .AsNoTracking()
            .FirstOrDefaultAsync(u => u.Id == id);

        if (user == null)
        {
            return NotFound(new
            {
                message = "User tidak ditemukan"
            });
        }

        return Ok(user);
    }

    // POST: api/users (Admin create user)
    [HttpPost]
    public async Task<ActionResult<User>> CreateUser(User user)
    {
        if (string.IsNullOrWhiteSpace(user.Username))
        {
            return BadRequest(new { message = "Username wajib diisi" });
        }

        if (string.IsNullOrWhiteSpace(user.NamaLengkap))
        {
            return BadRequest(new { message = "Nama lengkap wajib diisi" });
        }

        if (string.IsNullOrWhiteSpace(user.Role))
        {
            return BadRequest(new { message = "Role wajib diisi" });
        }

        var specialtyError = await ValidateUserSpecialtyAsync(user.Role, user.BagianTeknisi);
        if (specialtyError != null)
        {
            return BadRequest(new { message = specialtyError });
        }

        // Check duplicate username
        var existingUser = await _context.Users
            .AnyAsync(u => u.Username.ToLower() == user.Username.ToLower());
        if (existingUser)
        {
            return BadRequest(new { message = $"Username '{user.Username}' sudah digunakan. Silakan gunakan username lain." });
        }

        user.Id = 0;
        user.CreatedAt = DateTime.Now;
        user.IsActive = true;
        user.BagianTeknisi = user.Role == "Teknisi" || user.Role == "Pekerja"
            ? user.BagianTeknisi!.Trim()
            : null;

        _context.Users.Add(user);
        await _context.SaveChangesAsync();

        return CreatedAtAction(
            nameof(GetUser),
            new { id = user.Id },
            user
        );
    }

    // PUT: api/users/1 (Admin edit user)
    [HttpPut("{id:int}")]
    public async Task<IActionResult> UpdateUser(int id, User updatedUser)
    {
        var user = await _context.Users.FindAsync(id);
        if (user == null)
        {
            return NotFound(new { message = "User tidak ditemukan" });
        }

        if (string.IsNullOrWhiteSpace(updatedUser.NamaLengkap))
        {
            return BadRequest(new { message = "Nama lengkap wajib diisi" });
        }

        var specialtyError = await ValidateUserSpecialtyAsync(updatedUser.Role, updatedUser.BagianTeknisi);
        if (specialtyError != null)
        {
            return BadRequest(new { message = specialtyError });
        }

        user.NamaLengkap = updatedUser.NamaLengkap;
        user.Role = updatedUser.Role;
        user.BagianTeknisi = user.Role == "Teknisi" || user.Role == "Pekerja"
            ? updatedUser.BagianTeknisi!.Trim()
            : null;
        user.IsActive = updatedUser.IsActive;

        if (!string.IsNullOrWhiteSpace(updatedUser.Password))
        {
            user.Password = updatedUser.Password;
        }

        await _context.SaveChangesAsync();
        return Ok(user);
    }

    // PUT: api/users/1/technician-role (Pekerja or Admin assign/update technician specialization)
    [HttpPut("{id:int}/technician-role")]
    public async Task<IActionResult> UpdateTechnicianRole(int id, [FromBody] AssignTechnicianRoleDto dto)
    {
        var user = await _context.Users.FindAsync(id);
        if (user == null)
        {
            return NotFound(new { message = "User tidak ditemukan" });
        }

        if (user.Role != "Teknisi")
        {
            return BadRequest(new { message = "Spesialisasi hanya dapat ditetapkan untuk akun Teknisi melalui menu ini." });
        }

        var assigningUser = await _context.Users
            .AsNoTracking()
            .FirstOrDefaultAsync(u => u.Id == dto.AssignedByUserId);
        if (assigningUser == null ||
            (assigningUser.Role != "Admin" && assigningUser.Role != "Pekerja"))
        {
            return BadRequest(new { message = "Akun Admin atau Pekerja yang menetapkan spesialisasi tidak valid." });
        }

        if (assigningUser.Role == "Pekerja" &&
            (string.IsNullOrWhiteSpace(assigningUser.BagianTeknisi) ||
             user.BagianTeknisi != assigningUser.BagianTeknisi ||
             dto.BagianTeknisi != assigningUser.BagianTeknisi))
        {
            return BadRequest(new { message = "Pekerja hanya dapat melihat dan menetapkan Teknisi dalam spesialisasinya sendiri." });
        }

        var specialtyError = await ValidateUserSpecialtyAsync(user.Role, dto.BagianTeknisi);
        if (specialtyError != null)
        {
            return BadRequest(new { message = specialtyError });
        }

        user.BagianTeknisi = dto.BagianTeknisi!.Trim();

        await _context.SaveChangesAsync();
        return Ok(user);
    }

    // DELETE: api/users/1 (Admin delete user)
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> DeleteUser(int id)
    {
        var user = await _context.Users.FindAsync(id);
        if (user == null)
        {
            return NotFound(new { message = "User tidak ditemukan" });
        }

        // Prevent deleting the main admin account if it's the only admin
        if (user.Role == "Admin")
        {
            var adminCount = await _context.Users.CountAsync(u => u.Role == "Admin");
            if (adminCount <= 1)
            {
                return BadRequest(new { message = "Tidak dapat menghapus satu-satunya akun Admin utama." });
            }
        }

        // Clean up associated submissions and their responses if any
        var submissions = await _context.ChecklistSubmissions
            .Include(s => s.Responses)
            .Where(s => s.TeknisiId == id || s.PekerjaId == id)
            .ToListAsync();

        if (submissions.Any())
        {
            foreach (var sub in submissions)
            {
                if (sub.Responses.Any())
                {
                    _context.ChecklistResponses.RemoveRange(sub.Responses);
                }
            }
            _context.ChecklistSubmissions.RemoveRange(submissions);
        }

        // Reassign any checklist forms created by this user to another admin
        var createdForms = await _context.ChecklistForms.Where(f => f.CreatedBy == id).ToListAsync();
        if (createdForms.Any())
        {
            var otherAdmin = await _context.Users.FirstOrDefaultAsync(u => u.Role == "Admin" && u.Id != id);
            if (otherAdmin != null)
            {
                foreach (var form in createdForms)
                {
                    form.CreatedBy = otherAdmin.Id;
                }
            }
        }

        _context.Users.Remove(user);
        await _context.SaveChangesAsync();

        return Ok(new { message = $"User '{user.NamaLengkap}' (@{user.Username}) berhasil dihapus." });
    }

    private async Task<string?> ValidateUserSpecialtyAsync(string role, string? specialty)
    {
        if (role != "Teknisi" && role != "Pekerja")
        {
            return null;
        }

        if (string.IsNullOrWhiteSpace(specialty))
        {
            return $"Pilih spesialisasi untuk akun {role}.";
        }

        var normalizedSpecialty = specialty.Trim();
        return await _context.TechnicianSpecialties
            .AnyAsync(s => s.Name == normalizedSpecialty)
            ? null
            : "Spesialisasi yang dipilih tidak terdaftar.";
    }
}