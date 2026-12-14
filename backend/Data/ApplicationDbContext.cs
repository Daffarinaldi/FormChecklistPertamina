using Backend.Models;
using Microsoft.EntityFrameworkCore;

namespace Backend.Data;

public class ApplicationDbContext : DbContext
{
    public ApplicationDbContext(
        DbContextOptions<ApplicationDbContext> options)
        : base(options)
    {
    }

    public DbSet<User> Users => Set<User>();

    public DbSet<ChecklistForm> ChecklistForms => Set<ChecklistForm>();

    public DbSet<ChecklistItem> ChecklistItems => Set<ChecklistItem>();

    public DbSet<ChecklistSubmission> ChecklistSubmissions => Set<ChecklistSubmission>();

    public DbSet<ChecklistResponse> ChecklistResponses => Set<ChecklistResponse>();

    public DbSet<ChecklistSchedule> ChecklistSchedules => Set<ChecklistSchedule>();

    public DbSet<TechnicianSpecialty> TechnicianSpecialties => Set<TechnicianSpecialty>();

    public DbSet<ChecklistScheduleTechnician> ChecklistScheduleTechnicians => Set<ChecklistScheduleTechnician>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<TechnicianSpecialty>()
            .Property(s => s.Name)
            .HasMaxLength(100)
            .IsRequired();

        modelBuilder.Entity<TechnicianSpecialty>()
            .HasIndex(s => s.Name)
            .IsUnique();

        // Explicit relationship configuration for ChecklistForm -> User (CreatedBy)
        modelBuilder.Entity<ChecklistForm>()
            .HasOne(f => f.Creator)
            .WithMany()
            .HasForeignKey(f => f.CreatedBy)
            .OnDelete(DeleteBehavior.Restrict);

        // ChecklistItem -> ChecklistForm
        modelBuilder.Entity<ChecklistItem>()
            .HasOne(i => i.Form)
            .WithMany(f => f.Items)
            .HasForeignKey(i => i.FormId)
            .OnDelete(DeleteBehavior.Cascade);

        // ChecklistSubmission relationships
        modelBuilder.Entity<ChecklistSubmission>()
            .HasOne(s => s.Form)
            .WithMany()
            .HasForeignKey(s => s.FormId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<ChecklistSubmission>()
            .HasOne(s => s.Teknisi)
            .WithMany()
            .HasForeignKey(s => s.TeknisiId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<ChecklistSubmission>()
            .HasOne(s => s.Pekerja)
            .WithMany()
            .HasForeignKey(s => s.PekerjaId)
            .OnDelete(DeleteBehavior.Restrict);

        // ChecklistResponse relationships
        modelBuilder.Entity<ChecklistResponse>()
            .HasOne(r => r.Submission)
            .WithMany(s => s.Responses)
            .HasForeignKey(r => r.SubmissionId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<ChecklistResponse>()
            .HasOne(r => r.ChecklistItem)
            .WithMany()
            .HasForeignKey(r => r.ChecklistItemId)
            .OnDelete(DeleteBehavior.Restrict);

        // ChecklistSchedule relationships
        modelBuilder.Entity<ChecklistSchedule>()
            .HasOne(cs => cs.Form)
            .WithMany()
            .HasForeignKey(cs => cs.FormId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<ChecklistSchedule>()
            .HasOne(cs => cs.TargetTeknisi)
            .WithMany()
            .HasForeignKey(cs => cs.TargetTeknisiId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<ChecklistSchedule>()
            .HasOne(cs => cs.Creator)
            .WithMany()
            .HasForeignKey(cs => cs.CreatedBy)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<ChecklistScheduleTechnician>()
            .HasKey(st => new { st.ChecklistScheduleId, st.TechnicianId });

        modelBuilder.Entity<ChecklistScheduleTechnician>()
            .HasOne(st => st.Schedule)
            .WithMany(s => s.AssignedTechnicians)
            .HasForeignKey(st => st.ChecklistScheduleId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<ChecklistScheduleTechnician>()
            .HasOne(st => st.Technician)
            .WithMany()
            .HasForeignKey(st => st.TechnicianId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}