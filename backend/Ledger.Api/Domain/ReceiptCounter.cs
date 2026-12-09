namespace Ledger.Api.Domain;

public class ReceiptCounter
{
    public long BranchId { get; set; }          // 1:1 with the branch
    public int LastSeq { get; set; }            // max 999999
}