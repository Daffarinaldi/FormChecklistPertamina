using Backend.Data;
using Backend.DTOs;
using Backend.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Backend.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public AuthController(ApplicationDbContext context)
    {
        _context = context;
    }

    [HttpPost("login")]
    public async Task<ActionResult<UserResponseDto>> Login([FromBody] LoginDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.Username) || string.IsNullOrWhiteSpace(dto.Password))
        {
            return BadRequest(new { message = "Username dan Password wajib diisi" });
        }

        var user = await _context.Users
            .FirstOrDefaultAsync(u => u.Username.ToLower() == dto.Username.ToLower() && u.Password == dto.Password);

        if (user == null)
        {
            return Unauthorized(new { message = "Username atau Password salah" });
        }

        if (!user.IsActive)
        {
            return StatusCode(403, new { message = "Akun tidak aktif, silakan hubungi Admin" });
        }

        return Ok(new UserResponseDto
        {
            Id = user.Id,
            Username = user.Username,
            NamaLengkap = user.NamaLengkap,
            Role = user.Role,
            BagianTeknisi = user.BagianTeknisi,
            AllowedFormIds = user.AllowedFormIds,
            IsActive = user.IsActive
        });
    }

    [HttpGet("me/{userId:int}")]
    public async Task<ActionResult<UserResponseDto>> GetCurrentUser(int userId)
    {
        var user = await _context.Users.FindAsync(userId);
        if (user == null)
        {
            return NotFound(new { message = "User tidak ditemukan" });
        }

        return Ok(new UserResponseDto
        {
            Id = user.Id,
            Username = user.Username,
            NamaLengkap = user.NamaLengkap,
            Role = user.Role,
            BagianTeknisi = user.BagianTeknisi,
            AllowedFormIds = user.AllowedFormIds,
            IsActive = user.IsActive
        });
    }
}
