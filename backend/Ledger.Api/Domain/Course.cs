namespace Ledger.Api.Domain;

public class Course
{
    public long Id { get; set; }
    public long ProgramId { get; set; }
    public TrainingProgram Program { get; set; } = null!;
    public string Name { get; set; } = null!;
    public int Fee { get; set; }                // full money
}