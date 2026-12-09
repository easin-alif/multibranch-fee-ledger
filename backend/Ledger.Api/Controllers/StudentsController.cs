using Ledger.Api.Dtos;
using Ledger.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace Ledger.Api.Controllers;

[ApiController]
[Route("students")]
public class StudentsController(StudentService service) : ControllerBase
{
    [HttpPost]
    public async Task<ActionResult<StudentResponse>> Enroll(
        [FromBody] EnrollStudentRequest req, CancellationToken ct)
    {
        try
        {
            var result = await service.EnrollAsync(req, ct);
            return CreatedAtAction(nameof(Get), new { studentId = result.Id }, result);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { error = ex.Message });
        }
    }

    [HttpGet]
    public async Task<ActionResult<List<StudentResponse>>> List(
        [FromQuery] string? q, CancellationToken ct) =>
        Ok(await service.ListAsync(q, ct));

    [HttpGet("{studentId:long}")]
    public async Task<ActionResult<StudentResponse>> Get(long studentId, CancellationToken ct)
    {
        var result = await service.GetAsync(studentId, ct);
        return result is null
            ? NotFound(new { error = "Student পাওয়া যায়নি।" })
            : Ok(result);
    }
}