namespace Ledger.Api.Dtos;

public record CreateBranchRequest(string Code, string Name);

public record BranchResponse(long Id, string Code, string Name);