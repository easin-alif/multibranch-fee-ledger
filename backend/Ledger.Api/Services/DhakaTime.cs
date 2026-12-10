namespace Ledger.Api.Services;

public static class DhakaTime
{
    private static readonly TimeZoneInfo Zone = Find();

    private static TimeZoneInfo Find()
    {
        foreach (var id in new[] { "Asia/Dhaka", "Bangladesh Standard Time" })
            if (TimeZoneInfo.TryFindSystemTimeZoneById(id, out var tz)) return tz;
        throw new InvalidOperationException("Asia/Dhaka timezone not found.");
    }

    public static DateOnly DateOf(DateTimeOffset utc) =>
        DateOnly.FromDateTime(TimeZoneInfo.ConvertTime(utc, Zone).DateTime);

    public static DateOnly Today() => DateOf(DateTimeOffset.UtcNow);
}