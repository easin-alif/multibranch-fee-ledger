using Ledger.Api.Data;

namespace Ledger.Api.Services;

public class CourseService(AppDbContext db)
{
    public async Task<(long Id, string Name, int Fee)> UpdateFeeAsync(
        long courseId, int newFee, CancellationToken ct)
    {
        if (newFee < 0)
            throw new ArgumentException("Fee ০ বা তার বেশি হতে হবে।");

        var course = await db.Courses.FindAsync([courseId], ct)
            ?? throw new KeyNotFoundException("Course পাওয়া যায়নি।");

        course.Fee = newFee;
        await db.SaveChangesAsync(ct);

        return (course.Id, course.Name, course.Fee);
    }
}