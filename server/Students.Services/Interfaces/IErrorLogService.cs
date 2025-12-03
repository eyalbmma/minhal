using System;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Http;

namespace Students.Services.Interfaces
{
    public interface IErrorLogService
    {
        Task LogExceptionAsync(Exception ex, HttpContext httpContext, int? statusCode = null);
    }
}
