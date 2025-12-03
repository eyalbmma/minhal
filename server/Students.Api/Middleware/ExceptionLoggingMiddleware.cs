using System;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Logging;
using Students.Services.Interfaces;

namespace Students.Api.Middleware
{
    public class ExceptionLoggingMiddleware
    {
        private readonly RequestDelegate _next;
        private readonly ILogger<ExceptionLoggingMiddleware> _logger;

        // שים לב: כאן כבר אין IErrorLogService
        public ExceptionLoggingMiddleware(
            RequestDelegate next,
            ILogger<ExceptionLoggingMiddleware> logger)
        {
            _next = next;
            _logger = logger;
        }

        // כאן מכניסים את IErrorLogService כ־scoped per-request
        public async Task InvokeAsync(HttpContext context, IErrorLogService errorLogService)
        {
            try
            {
                await _next(context);
            }
            catch (Exception ex)
            {
                // Log to DB
                try
                {
                    await errorLogService.LogExceptionAsync(
                        ex,
                        context,
                        statusCode: StatusCodes.Status500InternalServerError);
                }
                catch (Exception logEx)
                {
                    // לא לתת ללוגינג עצמו להפיל את הבקשה
                    _logger.LogError(logEx, "Failed to log exception to DB");
                }

                // Also log with ILogger
                _logger.LogError(ex,
                    "Unhandled exception occurred while processing request {Method} {Path}",
                    context.Request?.Method,
                    context.Request?.Path);

                // Return generic 500 response (Hebrew)
                if (!context.Response.HasStarted)
                {
                    context.Response.StatusCode = StatusCodes.Status500InternalServerError;
                    context.Response.ContentType = "application/json";

                    var payload = new
                    {
                        message = "אירעה שגיאה כללית בשרת. נסה שוב מאוחר יותר."
                    };

                    await context.Response.WriteAsJsonAsync(payload);
                }
            }
        }
    }
}
