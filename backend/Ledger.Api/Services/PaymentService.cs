using Ledger.Api.Data;
using Ledger.Api.Domain;
using Ledger.Api.Dtos;
using Microsoft.EntityFrameworkCore;
using Npgsql;
using System.Data.Common;
using Microsoft.EntityFrameworkCore.Storage;

namespace Ledger.Api.Services;

public class PaymentService(AppDbContext db)
{
    public async Task<PaymentResponse> CollectAsync(
        long studentId, CollectPaymentRequest req, CancellationToken ct)
    {
        if (req.Amount <= 0)
            throw new BusinessException(400, "টাকার অঙ্ক ০-এর বেশি হতে হবে।");

        var now = DateTimeOffset.UtcNow;
        var receivedAt = req.ReceivedAt ?? now;
        if (receivedAt > now.AddMinutes(1))
            throw new BusinessException(400, "ভবিষ্যতের সময়ে টাকা নেওয়া যাবে না।");

        var branch = await db.Branches.AsNoTracking()
            .FirstOrDefaultAsync(b => b.Id == req.BranchId, ct)
            ?? throw new BusinessException(404, "Branch পাওয়া যায়নি।");

        await using var tx = await db.Database.BeginTransactionAsync(ct);

        // ১) প্রথমে student row lock। একই student-এর সব payment ও reversal এখানে একে একে হবে।
        var locked = await db.Database.ExecuteSqlInterpolatedAsync(
            $"UPDATE students SET \"Id\" = \"Id\" WHERE \"Id\" = {studentId}", ct);
        if (locked == 0)
            throw new BusinessException(404, "Student পাওয়া যায়নি।");

        // ২) Lock নেওয়ার পরে idempotency যাচাই। আগের request শেষ হওয়ার পরেই এটা দেখা যাবে।
        var existing = await db.Payments.AsNoTracking()
            .FirstOrDefaultAsync(p => p.IdempotencyKey == req.IdempotencyKey, ct);
        if (existing is not null)
        {
            if (existing.StudentId != studentId)
                throw new BusinessException(409, "এই request অন্য student-এর জন্য ব্যবহৃত হয়েছে।");
            return ToResponse(existing);
        }

        // ৩) Due যাচাই (lock-এর ভেতরে, তাই অন্য cashier-এর payment এর মধ্যে ঢুকতে পারবে না)
        var payable = await db.Students.AsNoTracking()
            .Where(s => s.Id == studentId)
            .Select(s => s.Payable)
            .SingleAsync(ct);

        var paidSoFar = await db.Payments
            .Where(p => p.StudentId == studentId && p.ReversedAt == null)
            .SumAsync(p => (long?)p.Amount, ct) ?? 0;

        var due = payable - paidSoFar;
        if (req.Amount > due)
            throw new BusinessException(422, $"বাকি আছে মাত্র {due} টাকা, তার বেশি নেওয়া যাবে না।");

        // ৪) Receipt নম্বর: counter atomically বাড়ানো। একই transaction-এ, তাই rollback হলে counter-ও ফিরে যায়।
        int seq;
        try
        {
            var conn = db.Database.GetDbConnection();
            await using var cmd = conn.CreateCommand();
            cmd.Transaction = tx.GetDbTransaction();
            cmd.CommandText = """
                UPDATE receipt_counters
                SET "LastSeq" = "LastSeq" + 1
                WHERE "BranchId" = @branchId
                RETURNING "LastSeq"
                """;
            cmd.Parameters.Add(new Npgsql.NpgsqlParameter("branchId", req.BranchId));

            var result = await cmd.ExecuteScalarAsync(ct)
                ?? throw new BusinessException(404, "এই branch-এর receipt counter পাওয়া যায়নি।");
            seq = Convert.ToInt32(result);
        }
        catch (Npgsql.PostgresException ex) when (ex.SqlState == "23514")
        {
            // ck_receipt_last_seq: ৬ digit-এর সীমা শেষ
            throw new BusinessException(409, "এই branch-এর receipt নম্বরের সীমা শেষ হয়ে গেছে।");
        }

        var payment = new Payment
        {
            StudentId = studentId,
            BranchId = req.BranchId,
            Amount = req.Amount,
            ReceiptNo = $"{branch.Code}{seq:D6}",   // ৪ digit branch + ৬ digit sequence
            IdempotencyKey = req.IdempotencyKey,
            ReceivedAt = receivedAt,
            ReceivedDate = DhakaTime.DateOf(receivedAt)
        };

        db.Payments.Add(payment);
        await db.SaveChangesAsync(ct);
        await tx.CommitAsync(ct);

        return ToResponse(payment);
    }

    public async Task<PaymentResponse> ReverseAsync(
        long paymentId, ReversePaymentRequest req, CancellationToken ct)
    {
        var reason = (req.Reason ?? "").Trim();
        if (reason.Length < 3)
            throw new BusinessException(400, "Reverse-এর কারণ অন্তত ৩ অক্ষরে লিখতে হবে।");

        var original = await db.Payments.AsNoTracking()
            .FirstOrDefaultAsync(p => p.Id == paymentId, ct)
            ?? throw new BusinessException(404, "Payment পাওয়া যায়নি।");

        await using var tx = await db.Database.BeginTransactionAsync(ct);

        // একই student lock। Collect-এর সাথে একই lock, তাই দুটো একসাথে হতে পারবে না।
        await db.Database.ExecuteSqlInterpolatedAsync(
            $"UPDATE students SET \"Id\" = \"Id\" WHERE \"Id\" = {original.StudentId}", ct);

        // WHERE-এ ReversedAt IS NULL দিয়ে check ও update একসাথে। দুইবার চাপলে একটাই row বদলাবে।
        var now = DateTimeOffset.UtcNow;
        var updated = await db.Payments
            .Where(p => p.Id == paymentId && p.ReversedAt == null)
            .ExecuteUpdateAsync(s => s
                .SetProperty(p => p.ReversedAt, (DateTimeOffset?)now)
                .SetProperty(p => p.ReversedDate, (DateOnly?)DhakaTime.DateOf(now))
                .SetProperty(p => p.ReverseReason, reason), ct);

        if (updated == 0)
            throw new BusinessException(409, "এই payment আগেই reverse করা হয়েছে।");

        await tx.CommitAsync(ct);

        var result = await db.Payments.AsNoTracking()
            .FirstAsync(p => p.Id == paymentId, ct);
        return ToResponse(result);
    }

    public async Task<List<PaymentResponse>> ListForStudentAsync(long studentId, CancellationToken ct) =>
    (await db.Payments.AsNoTracking()
        .Where(p => p.StudentId == studentId)
        .OrderBy(p => p.Id)
        .ToListAsync(ct))
    .Select(ToResponse).ToList();

    private static PaymentResponse ToResponse(Payment p) =>
        new(p.Id, p.StudentId, p.BranchId, p.ReceiptNo, p.Amount,
            p.ReceivedAt, p.ReceivedDate, p.ReversedAt, p.ReverseReason);
}