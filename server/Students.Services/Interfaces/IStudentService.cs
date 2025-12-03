using System.Threading.Tasks;
using Students.Services.DTOs;

namespace Students.Services.Interfaces;

public interface IStudentService
{
    Task<PagedResult<StudentDto>> GetStudentsAsync(
        int pageIndex,
        int pageSize,
        string sortColumn,
        string sortDirection,
        string? filterFirstName);

    Task<StudentDto> AddStudentAsync(CreateStudentDto dto);
}