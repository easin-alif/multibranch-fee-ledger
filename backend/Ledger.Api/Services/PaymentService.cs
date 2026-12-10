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
            throw new BusinessException(400, "The amount must be a positive value.");

        var now = DateTimeOffset.UtcNow;
        var receivedAt = req.ReceivedAt ?? now;
        if (receivedAt > now.AddMinutes(1))
            throw new BusinessException(400, "Money cannot be collected for future dates.");

        var branch = await db.Branches.AsNoTracking()
            .FirstOrDefaultAsync(b => b.Id == req.BranchId, ct)
            ?? throw new BusinessException(404, "Branch not found.");

        await using var tx = await db.Database.BeginTransactionAsync(ct);

        // 1) First, lock the student row. All payments and reversals for the same student will be processed here, one by one.
        var locked = await db.Database.ExecuteSqlInterpolatedAsync(
            $"UPDATE students SET \"Id\" = \"Id\" WHERE \"Id\" = {studentId}", ct);
        if (locked == 0)
            throw new BusinessException(404, "Student not found.");

        // 2) Idempotency verification after acquiring the lock. This can be checked only after the previous request has completed.
        var existing = await db.Payments.AsNoTracking()
            .FirstOrDefaultAsync(p => p.IdempotencyKey == req.IdempotencyKey, ct);
        if (existing is not null)
        {
            if (existing.StudentId != studentId)
                throw new BusinessException(409, "This request has already been used for another student.");
            return ToResponse(existing);
        }

        // 3) Due verification (within a lock, so it cannot interfere with payments being processed by other cashiers)
        var payable = await db.Students.AsNoTracking()
            .Where(s => s.Id == studentId)
            .Select(s => s.Payable)
            .SingleAsync(ct);

        var paidSoFar = await db.Payments
            .Where(p => p.StudentId == studentId && p.ReversedAt == null)
            .SumAsync(p => (long?)p.Amount, ct) ?? 0;

        var due = payable - paidSoFar;
        if (req.Amount > due)
            throw new BusinessException(422, $"only {due} taka remains; no more than that can be taken.");

        // 4) Receipt number: incremented atomically. Since it occurs within the same transaction, the counter is also rolled back if the transaction is rolled back.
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
                ?? throw new BusinessException(404, "Receipt counter for this branch not found.");
            seq = Convert.ToInt32(result);
        }
        catch (Npgsql.PostgresException ex) when (ex.SqlState == "23514")
        {
            // ck_receipt_last_seq: 6 digit's limit has been reached.
            throw new BusinessException(409, "The receipt number limit for this branch has been exceeded.");
        }

        var payment = new Payment
        {
            StudentId = studentId,
            BranchId = req.BranchId,
            Amount = req.Amount,
            ReceiptNo = $"{branch.Code}{seq:D6}",   // 4 digit branch + 6 digit sequence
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
            throw new BusinessException(400, "The reason for reversal must be at least 3 characters long.");

        var original = await db.Payments.AsNoTracking()
            .FirstOrDefaultAsync(p => p.Id == paymentId, ct)
            ?? throw new BusinessException(404, "Payment not found.");

        await using var tx = await db.Database.BeginTransactionAsync(ct);

        // It’s the same ‘student’ lock. Since it’s the same lock used for ‘collect’, the two operations cannot be performed simultaneously.
        await db.Database.ExecuteSqlInterpolatedAsync(
            $"UPDATE students SET \"Id\" = \"Id\" WHERE \"Id\" = {original.StudentId}", ct);

        // Perform the check and update in a single operation by including `ReversedAt IS NULL` in the `WHERE` clause. If executed twice, only one row will be modified.
        var now = DateTimeOffset.UtcNow;
        var updated = await db.Payments
            .Where(p => p.Id == paymentId && p.ReversedAt == null)
            .ExecuteUpdateAsync(s => s
                .SetProperty(p => p.ReversedAt, (DateTimeOffset?)now)
                .SetProperty(p => p.ReversedDate, (DateOnly?)DhakaTime.DateOf(now))
                .SetProperty(p => p.ReverseReason, reason), ct);

        if (updated == 0)
            throw new BusinessException(409, "This payment has already been reversed.");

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