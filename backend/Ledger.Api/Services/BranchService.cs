using Ledger.Api.Data;
using Ledger.Api.Domain;
using Ledger.Api.Dtos;
using Microsoft.EntityFrameworkCore;

namespace Ledger.Api.Services;

public class BranchService(AppDbContext db)
{
    public async Task<BranchResponse> CreateAsync(CreateBranchRequest req, CancellationToken ct)
    {
        var code = (req.Code ?? "").Trim();
        var name = (req.Name ?? "").Trim();

        if (code.Length != 4 || !code.All(char.IsDigit))
            throw new ArgumentException("Branch code অবশ্যই ৪ digit হতে হবে, যেমন 0101।");

        if (string.IsNullOrWhiteSpace(name))
            throw new ArgumentException("Branch-এর নাম খালি রাখা যাবে না।");

        if (await db.Branches.AnyAsync(b => b.Code == code, ct))
            throw new InvalidOperationException("এই branch code আগে থেকেই আছে।");

        // Branch ও তার counter একসাথে: হয় দুটোই হবে, নয়তো কোনোটাই না
        await using var tx = await db.Database.BeginTransactionAsync(ct);

        var branch = new Branch { Code = code, Name = name };
        db.Branches.Add(branch);
        await db.SaveChangesAsync(ct);

        db.ReceiptCounters.Add(new ReceiptCounter { BranchId = branch.Id, LastSeq = 0 });
        await db.SaveChangesAsync(ct);

        await tx.CommitAsync(ct);

        return new BranchResponse(branch.Id, branch.Code, branch.Name);
    }

    public async Task<List<BranchResponse>> ListAsync(CancellationToken ct) =>
        await db.Branches
            .OrderBy(b => b.Code)
            .Select(b => new BranchResponse(b.Id, b.Code, b.Name))
            .ToListAsync(ct);
}