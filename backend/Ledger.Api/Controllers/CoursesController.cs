using Ledger.Api.Dtos;
using Ledger.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace Ledger.Api.Controllers;

[ApiController]
[Route("courses")]
public class CoursesController(CourseService service) : ControllerBase
{
    [HttpPatch("{courseId:long}")]
    public async Task<ActionResult> UpdateFee(
        long courseId, [FromBody] UpdateFeeRequest req, CancellationToken ct)
    {
        try
        {
            var (id, name, fee) = await service.UpdateFeeAsync(courseId, req.Fee, ct);
            return Ok(new CourseResponse(id, name, fee));
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { error = ex.Message });
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { error = ex.Message });
        }
    }
}