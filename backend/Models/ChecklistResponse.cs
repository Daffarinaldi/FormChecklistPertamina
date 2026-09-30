namespace Backend.Models;

public class ChecklistResponse
{
    public int Id { get; set; }

    public int SubmissionId { get; set; }

    public int ChecklistItemId { get; set; }

    public string Hasil { get; set; } = "Baik"; // Baik, Tidak Baik, Tidak Diperiksa

    public string? Catatan { get; set; }

    // Navigation properties
    public ChecklistSubmission? Submission { get; set; }

    public ChecklistItem? ChecklistItem { get; set; }
}
