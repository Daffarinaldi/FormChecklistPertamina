namespace Backend.Models;

public class ChecklistSubmission
{
    public int Id { get; set; }

    public int FormId { get; set; }

    public int TeknisiId { get; set; }

    public int? PekerjaId { get; set; }

    public DateTime TanggalPengisian { get; set; } = DateTime.Now;

    public string Status { get; set; } = "Draft"; // Draft, WaitingApproval, Revision, Approved

    public string? CatatanTeknisi { get; set; }

    public string? CatatanPekerja { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.Now;

    public DateTime? SubmittedAt { get; set; }

    public DateTime? ReviewedAt { get; set; }

    // Navigation properties
    public ChecklistForm? Form { get; set; }

    public User? Teknisi { get; set; }

    public User? Pekerja { get; set; }

    public ICollection<ChecklistResponse> Responses { get; set; }
        = new List<ChecklistResponse>();
}
