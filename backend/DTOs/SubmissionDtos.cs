namespace Backend.DTOs;

public class LoginDto
{
    public string Username { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
}

public class UserResponseDto
{
    public int Id { get; set; }
    public string Username { get; set; } = string.Empty;
    public string NamaLengkap { get; set; } = string.Empty;
    public string Role { get; set; } = string.Empty;
    public string? BagianTeknisi { get; set; }
    public string? AllowedFormIds { get; set; }
    public bool IsActive { get; set; }
}

public class AssignTechnicianRoleDto
{
    public string? BagianTeknisi { get; set; }
    public string? AllowedFormIds { get; set; }
}

public class ResponseInputDto
{
    public int ChecklistItemId { get; set; }
    public string Hasil { get; set; } = "Baik"; // Baik, Tidak Baik, Tidak Diperiksa
    public string? Catatan { get; set; }
}

public class SubmissionCreateDto
{
    public int FormId { get; set; }
    public int TeknisiId { get; set; }
    public string? CatatanTeknisi { get; set; }
    public bool SubmitImmediately { get; set; } = false;
    public List<ResponseInputDto> Responses { get; set; } = new();
}

public class SubmissionUpdateDto
{
    public string? CatatanTeknisi { get; set; }
    public bool SubmitImmediately { get; set; } = false;
    public List<ResponseInputDto> Responses { get; set; } = new();
}

public class ReviewDto
{
    public int PekerjaId { get; set; }
    public string? CatatanPekerja { get; set; }
}
