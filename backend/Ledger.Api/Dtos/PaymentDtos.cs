namespace Ledger.Api.Dtos;

public record CollectPaymentRequest(
    long BranchId,
    int Amount,
    Guid IdempotencyKey,
    DateTimeOffset? ReceivedAt);

public record ReversePaymentRequest(string Reason);

public record PaymentResponse(
    long Id,
    long StudentId,
    long BranchId,
    string ReceiptNo,
    int Amount,
    DateTimeOffset ReceivedAt,
    DateOnly ReceivedDate,
    DateTimeOffset? ReversedAt,
    string? ReverseReason);