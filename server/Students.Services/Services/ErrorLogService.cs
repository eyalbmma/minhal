using Students.Data;
using Students.Services.Interfaces;
using System;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Http;
using Students.Data;
using Students.Data.Entities;
using Students.Services.Interfaces;

namespace Students.Services.Services;

public class ErrorLogService : IErrorLogService
{
    private readonly ApplicationDbContext _db;

    public ErrorLogService(ApplicationDbContext db)
    {
        _db = db;
    }

    public async Task LogExceptionAsync(Exception ex, HttpContext httpContext, int? statusCode = null)
    {
        try
        {
            var log = new ErrorLog
            {
                CreatedAtUtc = DateTime.UtcNow,
                Path = httpContext?.Request?.Path.Value ?? string.Empty,
                HttpMethod = httpContext?.Request?.Method ?? string.Empty,
                StatusCode = statusCode,
                Message = ex?.Message ?? string.Empty,
                ExceptionType = ex?.GetType().FullName,
                StackTrace = ex?.StackTrace,
                InnerExceptionMessage = ex?.InnerException?.Message,
                UserAgent = httpContext?.Request?.Headers["User-Agent"].ToString(),
                RemoteIp = httpContext?.Connection?.RemoteIpAddress?.ToString()
            };

            await _db.ErrorLogs.AddAsync(log);
            await _db.SaveChangesAsync();
        }
        catch
        {
            // Swallow any exception during logging to avoid breaking the original request flow.
            // Intentionally left blank.
        }
    }
}