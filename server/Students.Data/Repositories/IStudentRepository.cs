using System.Collections.Generic;
using System.Threading.Tasks;
using Students.Data.Entities;

namespace Students.Data.Repositories;

public interface IStudentRepository : IGenericRepository<Student>
{
    Task<(IReadOnlyList<Student> Items, int TotalCount)> GetStudentsPagedAsync(
        int pageIndex,
        int pageSize,
        string sortColumn,
        string sortDirection,
        string? filterFirstName);
}