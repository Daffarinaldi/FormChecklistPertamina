namespace Backend.Models;

public class ChecklistScheduleTechnician
{
    public int ChecklistScheduleId { get; set; }

    public int TechnicianId { get; set; }

    public ChecklistSchedule? Schedule { get; set; }

    public User? Technician { get; set; }
}
