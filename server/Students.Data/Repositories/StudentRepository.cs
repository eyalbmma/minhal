using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using Students.Data.Entities;

namespace Students.Data.Repositories;

public class StudentRepository : GenericRepository<Student>, IStudentRepository
{
    private readonly ApplicationDbContext _appDb;

    public StudentRepository(ApplicationDbContext context) : base(context)
    {
        _appDb = context;
    }

    public async Task<(IReadOnlyList<Student> Items, int TotalCount)> GetStudentsPagedAsync(
        int pageIndex,
        int pageSize,
        string sortColumn,
        string sortDirection,
        string? filterFirstName)
    {
        if (pageIndex < 1) pageIndex = 1;
        if (pageSize < 1) pageSize = 10;

        IQueryable<Student> query = _appDb.Students.AsNoTracking();

        if (!string.IsNullOrWhiteSpace(filterFirstName))
        {
            query = query.Where(s => s.FirstName.Contains(filterFirstName));
        }

        var total = await query.CountAsync();

        bool desc = string.Equals(sortDirection, "desc", StringComparison.OrdinalIgnoreCase);
        switch (sortColumn?.ToLowerInvariant())
        {
            case "lastname":
                query = desc ? query.OrderByDescending(s => s.LastName) : query.OrderBy(s => s.LastName);
                break;
            case "classname":
                query = desc ? query.OrderByDescending(s => s.ClassName) : query.OrderBy(s => s.ClassName);
                break;
            case "birthdate":
                query = desc ? query.OrderByDescending(s => s.BirthDate) : query.OrderBy(s => s.BirthDate);
                break;
            case "idnumber":
                query = desc ? query.OrderByDescending(s => s.IdNumber) : query.OrderBy(s => s.IdNumber);
                break;
            default:
                // default to FirstName
                query = desc ? query.OrderByDescending(s => s.FirstName) : query.OrderBy(s => s.FirstName);
                break;
        }

        var items = await query
            .Skip((pageIndex - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();

        return (items, total);
    }
}