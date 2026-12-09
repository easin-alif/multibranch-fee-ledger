namespace Ledger.Api.Domain;

public class Student
{
    public long Id { get; set; }
    public string Name { get; set; } = null!;
    public string Mobile { get; set; } = null!;
    public long ProgramId { get; set; }
    public TrainingProgram Program { get; set; } = null!;

    public decimal DiscountPercent { get; set; } // It’s not money, so a decimal is fine.
    public int TotalFee { get; set; }            // Snapshot at the time of admission
    public int DiscountAmount { get; set; }      // Snapshot at the time of admission
    public int Payable { get; set; }             // Snapshot at the time of admission

    public DateTimeOffset CreatedAt { get; set; }
    public List<Enrollment> Enrollments { get; set; } = new();
}