using System;

namespace Students.Data.Entities
{
    public class ErrorLog
    {
        public int Id { get; set; }
        public DateTime CreatedAtUtc { get; set; }

        public string Path { get; set; } = string.Empty;
        public string HttpMethod { get; set; } = string.Empty;
        public int? StatusCode { get; set; }

        public string Message { get; set; } = string.Empty;
        public string? ExceptionType { get; set; }
        public string? StackTrace { get; set; }
        public string? InnerExceptionMessage { get; set; }

        public string? UserAgent { get; set; }
        public string? RemoteIp { get; set; }
    }
}
