using Ledger.Api.Dtos;
using Ledger.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace Ledger.Api.Controllers;

[ApiController]
[Route("branches/{branchId:long}/collections")]
public class CollectionsController(CollectionService service) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<CollectionReportResponse>> Get(
        long branchId, [FromQuery] string? date, CancellationToken ct)
    {
        DateOnly day;
        if (string.IsNullOrWhiteSpace(date))
        {
            day = DhakaTime.Today();
        }
        else if (!DateOnly.TryParseExact(date, "yyyy-MM-dd", out day))
        {
            return BadRequest(new { error = "তারিখ YYYY-MM-DD ফরম্যাটে দিতে হবে।" });
        }

        try
        {
            return Ok(await service.GetDailyAsync(branchId, day, ct));
        }
        catch (BusinessException ex)
        {
            return StatusCode(ex.StatusCode, new { error = ex.Message });
        }
    }
}