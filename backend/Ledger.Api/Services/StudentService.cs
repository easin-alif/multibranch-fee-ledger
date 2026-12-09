using System.Text.RegularExpressions;
using Ledger.Api.Data;
using Ledger.Api.Domain;
using Ledger.Api.Dtos;
using Microsoft.EntityFrameworkCore;

namespace Ledger.Api.Services;

public class StudentService(AppDbContext db)
{
    public async Task<StudentResponse> EnrollAsync(EnrollStudentRequest req, CancellationToken ct)
    {
        var name = (req.Name ?? "").Trim();
        var mobile = (req.Mobile ?? "").Replace(" ", "").Replace("-", "");

        if (string.IsNullOrWhiteSpace(name))
            throw new ArgumentException("Student-এর নাম খালি রাখা যাবে না।");
        if (!Regex.IsMatch(mobile, @"^\+?\d{8,15}$"))
            throw new ArgumentException("মোবাইল নম্বর সঠিক নয়।");

        var pct = req.DiscountPercent;
        if (pct < 0 || pct > 100)
            throw new ArgumentException("Discount ০ থেকে ১০০-এর মধ্যে হতে হবে।");
        if (decimal.Round(pct, 2) != pct)
            throw new ArgumentException("Discount দশমিকের পর সর্বোচ্চ ২ ঘর হতে পারে।");

        if (req.CourseIds is null || req.CourseIds.Count == 0)
            throw new ArgumentException("অন্তত একটা course বাছতে হবে।");
        if (req.CourseIds.Distinct().Count() != req.CourseIds.Count)
            throw new ArgumentException("একই course দুইবার বাছা যাবে না।");

        var courses = await db.Courses
            .Where(c => req.CourseIds.Contains(c.Id))
            .ToListAsync(ct);

        if (courses.Count != req.CourseIds.Count)
            throw new ArgumentException("কিছু course পাওয়া যায়নি।");
        if (courses.Any(c => c.ProgramId != req.ProgramId))
            throw new ArgumentException("সব course নির্বাচিত program-এর হতে হবে।");

        var program = await db.Programs.FindAsync([req.ProgramId], ct)
            ?? throw new ArgumentException("Program পাওয়া যায়নি।");

        // হিসাব: মোট fee, তারপর discount পূর্ণ টাকায় round (.5 হলে উপরে)
        var totalFee = courses.Sum(c => c.Fee);
        var discountAmount = (int)Math.Round(
            totalFee * pct / 100m, 0, MidpointRounding.AwayFromZero);
        var payable = totalFee - discountAmount;

        var student = new Student
        {
            Name = name,
            Mobile = mobile,
            ProgramId = program.Id,
            DiscountPercent = pct,
            TotalFee = totalFee,
            DiscountAmount = discountAmount,
            Payable = payable,
            CreatedAt = DateTimeOffset.UtcNow,
            Enrollments = courses.Select(c => new Enrollment
            {
                CourseId = c.Id,
                FeeSnapshot = c.Fee   // ভর্তির সময়ের fee, পরে বদলাবে না
            }).ToList()
        };

        db.Students.Add(student);
        await db.SaveChangesAsync(ct);

        return await GetAsync(student.Id, ct)
            ?? throw new InvalidOperationException("ভর্তি সংরক্ষিত হয়েছে কিন্তু পড়া যায়নি।");
    }

    public async Task<List<StudentResponse>> ListAsync(string? q, CancellationToken ct)
    {
        var query = db.Students
            .Include(s => s.Program)
            .Include(s => s.Enrollments).ThenInclude(e => e.Course)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(q))
        {
            var pattern = $"%{q.Trim()}%";
            query = query.Where(s =>
                EF.Functions.ILike(s.Name, pattern) ||
                EF.Functions.ILike(s.Mobile, pattern));
        }

        var students = await query.OrderBy(s => s.Id).ToListAsync(ct);
        var paid = await PaidByStudentAsync(students.Select(s => s.Id).ToList(), ct);

        return students.Select(s => ToResponse(s, paid.GetValueOrDefault(s.Id))).ToList();
    }

    public async Task<StudentResponse?> GetAsync(long id, CancellationToken ct)
    {
        var student = await db.Students
            .Include(s => s.Program)
            .Include(s => s.Enrollments).ThenInclude(e => e.Course)
            .FirstOrDefaultAsync(s => s.Id == id, ct);

        if (student is null) return null;

        var paid = await PaidByStudentAsync([id], ct);
        return ToResponse(student, paid.GetValueOrDefault(id));
    }

    // চালু (reverse হয়নি) payment-এর যোগফল, student অনুযায়ী
    private async Task<Dictionary<long, long>> PaidByStudentAsync(
        List<long> studentIds, CancellationToken ct) =>
        await db.Payments
            .Where(p => studentIds.Contains(p.StudentId) && p.ReversedAt == null)
            .GroupBy(p => p.StudentId)
            .Select(g => new { StudentId = g.Key, Total = g.Sum(p => (long)p.Amount) })
            .ToDictionaryAsync(x => x.StudentId, x => x.Total, ct);

    private static StudentResponse ToResponse(Student s, long paid) =>
        new(s.Id, s.Name, s.Mobile,
            s.ProgramId, s.Program.Name,
            s.DiscountPercent, s.TotalFee, s.DiscountAmount, s.Payable,
            paid, s.Payable - paid,
            s.Enrollments
                .OrderBy(e => e.CourseId)
                .Select(e => new EnrolledCourse(e.CourseId, e.Course.Name, e.FeeSnapshot))
                .ToList());
}