namespace Ledger.Api.Domain;

public class Branch
{
    public long Id { get; set; }
    public string Code { get; set; } = null!;   // 4 digit, like "0101"
    public string Name { get; set; } = null!;
}