using Ledger.Api.Dtos;
using Ledger.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace Ledger.Api.Controllers;

[ApiController]
public class PaymentsController(PaymentService service) : ControllerBase
{
    [HttpPost("/students/{studentId:long}/payments")]
    public async Task<ActionResult<PaymentResponse>> Collect(
        long studentId, [FromBody] CollectPaymentRequest req, CancellationToken ct)
    {
        try
        {
            return Ok(await service.CollectAsync(studentId, req, ct));
        }
        catch (BusinessException ex)
        {
            return StatusCode(ex.StatusCode, new { error = ex.Message });
        }
    }

    [HttpPost("/payments/{paymentId:long}/reversal")]
    public async Task<ActionResult<PaymentResponse>> Reverse(
        long paymentId, [FromBody] ReversePaymentRequest req, CancellationToken ct)
    {
        try
        {
            return Ok(await service.ReverseAsync(paymentId, req, ct));
        }
        catch (BusinessException ex)
        {
            return StatusCode(ex.StatusCode, new { error = ex.Message });
        }
    }

    [HttpGet("/students/{studentId:long}/payments")]
    public async Task<ActionResult<List<PaymentResponse>>> ListForStudent(long studentId, CancellationToken ct) =>
    Ok(await service.ListForStudentAsync(studentId, ct));
}