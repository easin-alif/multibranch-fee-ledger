namespace Ledger.Api.Domain;

public class Enrollment
{
    public long StudentId { get; set; }
    public Student Student { get; set; } = null!;
    public long CourseId { get; set; }
    public Course Course { get; set; } = null!;
    public int FeeSnapshot { get; set; }         // course fee at the time of admission
}