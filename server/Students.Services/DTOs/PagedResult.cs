using System.Collections.Generic;

namespace Students.Services.DTOs;

public class PagedResult<T>
{
    public IReadOnlyList<T> Items { get; set; } = System.Array.Empty<T>();
    public int TotalCount { get; set; }
    public int PageIndex { get; set; }
    public int PageSize { get; set; }
}