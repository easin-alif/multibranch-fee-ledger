using Ledger.Api.Data;
using Ledger.Api.Dtos;
using Microsoft.EntityFrameworkCore;

namespace Ledger.Api.Services;

public class CollectionService(AppDbContext db)
{
    public async Task<CollectionReportResponse> GetDailyAsync(
        long branchId, DateOnly date, CancellationToken ct)
    {
        var branchExists = await db.Branches.AnyAsync(b => b.Id == branchId, ct);
        if (!branchExists)
            throw new BusinessException(404, "Branch পাওয়া যায়নি।");

        var collected = await db.Payments
            .Where(p => p.BranchId == branchId && p.ReceivedDate == date)
            .GroupBy(p => 1)
            .Select(g => new
            {
                Total = g.Sum(p => (long)p.Amount),
                Count = g.Count()
            })
            .FirstOrDefaultAsync(ct);

        var reversed = await db.Payments
            .Where(p => p.BranchId == branchId && p.ReversedDate == date)
            .GroupBy(p => 1)
            .Select(g => new
            {
                Total = g.Sum(p => (long)p.Amount),
                Count = g.Count()
            })
            .FirstOrDefaultAsync(ct);

        var totalCollected = collected?.Total ?? 0;
        var totalReversed = reversed?.Total ?? 0;

        return new CollectionReportResponse(
            branchId,
            date,
            totalCollected,
            totalReversed,
            totalCollected - totalReversed,
            collected?.Count ?? 0,
            reversed?.Count ?? 0);
    }
}