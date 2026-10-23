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

        user.NamaLengkap = updatedUser.NamaLengkap;
        user.Role = updatedUser.Role;
        user.BagianTeknisi = updatedUser.BagianTeknisi;
        user.AllowedFormIds = updatedUser.AllowedFormIds;
        user.IsActive = updatedUser.IsActive;

        if (!string.IsNullOrWhiteSpace(updatedUser.Password))
        {
            user.Password = updatedUser.Password;
        }

        await _context.SaveChangesAsync();
        return Ok(user);
    }

    // PUT: api/users/1/technician-role (Pekerja or Admin assign/update technician sub-role & allowed forms)
    [HttpPut("{id:int}/technician-role")]
    public async Task<IActionResult> UpdateTechnicianRole(int id, [FromBody] AssignTechnicianRoleDto dto)
    {
        var user = await _context.Users.FindAsync(id);
        if (user == null)
        {
            return NotFound(new { message = "User tidak ditemukan" });
        }

        user.BagianTeknisi = dto.BagianTeknisi;
        if (dto.AllowedFormIds != null)
        {
            user.AllowedFormIds = dto.AllowedFormIds;
        }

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
}