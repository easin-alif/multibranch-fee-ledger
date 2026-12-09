namespace Ledger.Api.Dtos;

public record EnrollStudentRequest(
    string Name,
    string Mobile,
    long ProgramId,
    List<long> CourseIds,
    decimal DiscountPercent);

public record EnrolledCourse(long CourseId, string Name, int FeeSnapshot);

public record StudentResponse(
    long Id,
    string Name,
    string Mobile,
    long ProgramId,
    string ProgramName,
    decimal DiscountPercent,
    int TotalFee,
    int DiscountAmount,
    int Payable,
    long Paid,
    long Due,
    List<EnrolledCourse> Courses);