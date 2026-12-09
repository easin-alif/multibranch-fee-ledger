namespace Ledger.Api.Domain;

public class Payment
{
    public long Id { get; set; }
    public long StudentId { get; set; }
    public Student Student { get; set; } = null!;
    public long BranchId { get; set; }
    public Branch Branch { get; set; } = null!;

    public int Amount { get; set; }
    public string ReceiptNo { get; set; } = null!;   // char(10)
    public Guid IdempotencyKey { get; set; }

    public DateTimeOffset ReceivedAt { get; set; }
    public DateOnly ReceivedDate { get; set; }       // Asia/Dhaka's DateOnly

    public DateTimeOffset? ReversedAt { get; set; }
    public DateOnly? ReversedDate { get; set; }
    public string? ReverseReason { get; set; }
}