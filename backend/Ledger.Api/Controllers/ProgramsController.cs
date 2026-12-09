using Ledger.Api.Dtos;
using Ledger.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace Ledger.Api.Controllers;

[ApiController]
[Route("programs")]
public class ProgramsController(ProgramService service) : ControllerBase
{
    [HttpPost]
    public async Task<ActionResult<ProgramResponse>> Create(
        [FromBody] CreateProgramRequest req, CancellationToken ct)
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
    }

    [HttpGet]
    public async Task<ActionResult<List<ProgramResponse>>> List(CancellationToken ct) =>
        Ok(await service.ListAsync(ct));
}