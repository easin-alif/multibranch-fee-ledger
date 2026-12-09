using Ledger.Api.Domain;
using Microsoft.EntityFrameworkCore;

namespace Ledger.Api.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<Branch> Branches => Set<Branch>();
    public DbSet<ReceiptCounter> ReceiptCounters => Set<ReceiptCounter>();
    public DbSet<TrainingProgram> Programs => Set<TrainingProgram>();
    public DbSet<Course> Courses => Set<Course>();
    public DbSet<Student> Students => Set<Student>();
    public DbSet<Enrollment> Enrollments => Set<Enrollment>();
    public DbSet<Payment> Payments => Set<Payment>();

    protected override void OnModelCreating(ModelBuilder b)
    {
        b.Entity<Branch>(e =>
        {
            e.ToTable("branches");
            e.HasKey(x => x.Id);
            e.Property(x => x.Code).HasColumnType("char(4)");
            e.HasIndex(x => x.Code).IsUnique();
            e.Property(x => x.Name).IsRequired();
        });

        b.Entity<ReceiptCounter>(e =>
        {
            e.ToTable("receipt_counters", t =>
    t.HasCheckConstraint("ck_receipt_last_seq", @"""LastSeq"" BETWEEN 0 AND 999999"));
            e.HasKey(x => x.BranchId);
            e.HasOne<Branch>().WithOne()
             .HasForeignKey<ReceiptCounter>(x => x.BranchId);
        });

        b.Entity<TrainingProgram>(e =>
        {
            e.ToTable("programs");
            e.HasKey(x => x.Id);
            e.Property(x => x.Name).IsRequired();
        });

        b.Entity<Course>(e =>
        {
            e.ToTable("courses", t => t.HasCheckConstraint("ck_course_fee", @"""Fee"" >= 0"));

            e.HasKey(x => x.Id);
            e.Property(x => x.Name).IsRequired();
            e.HasOne(x => x.Program).WithMany(p => p.Courses)
             .HasForeignKey(x => x.ProgramId);
        });

        b.Entity<Student>(e =>
        {
            e.ToTable("students", t =>
    t.HasCheckConstraint("ck_student_discount", @"""DiscountPercent"" BETWEEN 0 AND 100"));

            e.HasKey(x => x.Id);
            e.Property(x => x.Name).IsRequired();
            e.Property(x => x.Mobile).IsRequired();
            e.Property(x => x.DiscountPercent).HasColumnType("numeric(5,2)");
            e.HasOne(x => x.Program).WithMany()
             .HasForeignKey(x => x.ProgramId);
        });

        b.Entity<Enrollment>(e =>
        {
            e.ToTable("enrollments");
            e.HasKey(x => new { x.StudentId, x.CourseId });
            e.HasOne(x => x.Student).WithMany(s => s.Enrollments)
             .HasForeignKey(x => x.StudentId);
            e.HasOne(x => x.Course).WithMany()
             .HasForeignKey(x => x.CourseId);
        });

        b.Entity<Payment>(e =>
        {
            e.ToTable("payments", t => t.HasCheckConstraint("ck_payment_amount", @"""Amount"" > 0"));
            e.HasKey(x => x.Id);
            e.Property(x => x.ReceiptNo).HasColumnType("char(10)");
            e.HasIndex(x => x.ReceiptNo).IsUnique();
            e.HasIndex(x => x.IdempotencyKey).IsUnique();
            e.HasIndex(x => new { x.BranchId, x.ReceivedDate });
            e.HasIndex(x => new { x.BranchId, x.ReversedDate });
            e.HasIndex(x => x.StudentId);

            e.HasOne(x => x.Student).WithMany()
             .HasForeignKey(x => x.StudentId);
            e.HasOne(x => x.Branch).WithMany()
             .HasForeignKey(x => x.BranchId);
        });
    }
}