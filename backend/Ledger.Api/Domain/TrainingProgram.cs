namespace Ledger.Api.Domain;

public class TrainingProgram
{
    public long Id { get; set; }
    public string Name { get; set; } = null!;
    public DateTimeOffset CreatedAt { get; set; }
    public List<Course> Courses { get; set; } = new();
}