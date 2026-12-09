using Ledger.Api.Dtos;
using Ledger.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace Ledger.Api.Controllers;

[ApiController]
[Route("branches")]
public class BranchesController(BranchService service) : ControllerBase
{
    [HttpPost]
    public async Task<ActionResult<BranchResponse>> Create(
        [FromBody] CreateBranchRequest req, CancellationToken ct)
    {
        try
        {
            var result = await service.CreateAsync(req, ct);
            return CreatedAtAction(nameof(List), result);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { error = ex.Message });
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new { error = ex.Message });
        }
    }

    [HttpGet]
    public async Task<ActionResult<List<BranchResponse>>> List(CancellationToken ct) =>
        Ok(await service.ListAsync(ct));
}