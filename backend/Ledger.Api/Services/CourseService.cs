using Ledger.Api.Data;

namespace Ledger.Api.Services;

public class CourseService(AppDbContext db)
{
    public async Task<(long Id, string Name, int Fee)> UpdateFeeAsync(
        long courseId, int newFee, CancellationToken ct)
    {
        if (newFee < 0)
            throw new ArgumentException("Fee must be a non-negative value.");

        var course = await db.Courses.FindAsync([courseId], ct)
            ?? throw new KeyNotFoundException("Course not found.");

        course.Fee = newFee;
        await db.SaveChangesAsync(ct);

        return (course.Id, course.Name, course.Fee);
    }
}