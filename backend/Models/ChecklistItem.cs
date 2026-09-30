namespace Backend.Models;

public class ChecklistItem
{
    public int Id { get; set; }

    // ID form checklist yang memiliki item ini
    public int FormId { get; set; }

    // Pertanyaan atau pemeriksaan yang harus dilakukan teknisi
    public string Pertanyaan { get; set; } = string.Empty;

    // Tipe item: "Option" (Single Select), "MultipleSelect" (Checkbox), "Text" (Short Text)
    public string TipeItem { get; set; } = "Option";

    // Opsi pilihan dipisahkan koma (Opsional, e.g. "Baik,Tidak Baik,Tidak Diperiksa" atau "Opsi A,Opsi B")
    public string? Pilihan { get; set; }

    // Urutan pertanyaan dalam form
    public int Urutan { get; set; }

    // Relasi ke ChecklistForm
    public ChecklistForm? Form { get; set; }
}