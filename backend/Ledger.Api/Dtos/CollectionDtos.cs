namespace Ledger.Api.Dtos;

public record CollectionReportResponse(
    long BranchId,
    DateOnly Date,
    long TotalCollected,
    long TotalReversed,
    long NetCollection,
    int PaymentCount,
    int ReversalCount);