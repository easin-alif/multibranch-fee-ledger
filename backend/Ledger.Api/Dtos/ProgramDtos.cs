namespace Ledger.Api.Dtos;

public record CourseInput(string Name, int Fee);

public record CreateProgramRequest(string Name, List<CourseInput> Courses);

public record CourseResponse(long Id, string Name, int Fee);

public record ProgramResponse(long Id, string Name, List<CourseResponse> Courses);

public record UpdateFeeRequest(int Fee);