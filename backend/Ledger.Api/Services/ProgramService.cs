using Ledger.Api.Data;
using Ledger.Api.Domain;
using Ledger.Api.Dtos;
using Microsoft.EntityFrameworkCore;

namespace Ledger.Api.Services;

public class ProgramService(AppDbContext db)
{
    public async Task<ProgramResponse> CreateAsync(CreateProgramRequest req, CancellationToken ct)
    {
        var name = (req.Name ?? "").Trim();
        if (string.IsNullOrWhiteSpace(name))
            throw new ArgumentException("The program name cannot be left blank.");

        if (req.Courses is null || req.Courses.Count == 0)
            throw new ArgumentException("At least one course must be provided.");

        var courses = new List<Course>();
        foreach (var c in req.Courses)
        {
            var courseName = (c.Name ?? "").Trim();
            if (string.IsNullOrWhiteSpace(courseName))
                throw new ArgumentException("The course name cannot be left blank.");
            if (c.Fee < 0)
                throw new ArgumentException($"'{courseName}'fee must be 0 or greater.");

            courses.Add(new Course { Name = courseName, Fee = c.Fee });
        }

        if (courses.Select(c => c.Name.ToLowerInvariant()).Distinct().Count() != courses.Count)
            throw new ArgumentException("At least one course must be provided.");

        var program = new TrainingProgram
        {
            Name = name,
            CreatedAt = DateTimeOffset.UtcNow,
            Courses = courses
        };

        db.Programs.Add(program);
        await db.SaveChangesAsync(ct);

        return ToResponse(program);
    }

    public async Task<List<ProgramResponse>> ListAsync(CancellationToken ct)
    {
        var programs = await db.Programs
            .Include(p => p.Courses)
            .OrderBy(p => p.Name)
            .ToListAsync(ct);

        return programs.Select(ToResponse).ToList();
    }

    private static ProgramResponse ToResponse(TrainingProgram p) =>
        new(p.Id, p.Name,
            p.Courses.OrderBy(c => c.Id)
                     .Select(c => new CourseResponse(c.Id, c.Name, c.Fee))
                     .ToList());
}