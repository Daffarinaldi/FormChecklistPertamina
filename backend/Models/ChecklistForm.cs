namespace Backend.Models;

public class ChecklistForm
{
    public int Id { get; set; }

    public string NamaForm { get; set; } = string.Empty;

    public string? Deskripsi { get; set; }

    public string? BagianTeknisi { get; set; }

    public int CreatedBy { get; set; }

    public bool IsActive { get; set; } = true;

    public DateTime CreatedAt { get; set; } = DateTime.Now;

    public DateTime? UpdatedAt { get; set; }

    public User? Creator { get; set; }

    public ICollection<ChecklistItem> Items { get; set; }
        = new List<ChecklistItem>();
}