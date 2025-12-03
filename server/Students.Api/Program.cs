using Microsoft.AspNetCore.Builder;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.EntityFrameworkCore;
using Students.Data;
using Students.Data.Repositories;
using Students.Services.Interfaces;
using Students.Services.Services;
using Students.Api.Middleware;
using Students.Data.Entities;
using Students.Services.DTOs;

var builder = WebApplication.CreateBuilder(args);

// ensure server listens on port 5000 for the Angular client
builder.WebHost.UseUrls("http://localhost:5000");

// Add services
builder.Services.AddControllers();

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAngularClient", policy =>
    {
        policy
            .WithOrigins("http://localhost:4200") // כתובת האנגולר
            .AllowAnyHeader()
            .AllowAnyMethod();
    });
});

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

builder.Services.AddDbContext<ApplicationDbContext>(options =>
    options.UseSqlite("Data Source=students.db"));

builder.Services.AddScoped<IStudentRepository, StudentRepository>();
builder.Services.AddScoped<IStudentService, StudentService>();

// Register error log service
builder.Services.AddScoped<IErrorLogService, ErrorLogService>();

var app = builder.Build();

// Add exception logging middleware early in the pipeline
app.UseMiddleware<ExceptionLoggingMiddleware>();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

// בזמן פיתוח אפשר לוותר על HTTPS Redirection
// app.UseHttpsRedirection();

// להפעיל CORS לפני ה־controllers
app.UseCors("AllowAngularClient");

app.MapControllers();

// ensure db created and seed data if empty
using (var scope = app.Services.CreateScope())
{
    var scopedServices = scope.ServiceProvider;
    var db = scopedServices.GetRequiredService<ApplicationDbContext>();
    await db.Database.EnsureCreatedAsync();

    if (!await db.Students.AnyAsync())
    {
        var firstNames = new[]
        {
            "דנה", "אורי", "נועה", "אופיר", "אביתר",
            "שירה", "טל", "אייל", "יובל", "אור",
            "מיה", "תמר", "אדם", "עומר", "רוני",
            "רון", "גלית", "יונתן", "ליעד", "תום"
        };

        var lastNames = new[]
        {
            "כהן", "לוי", "פרץ", "חדד", "מזרחי",
            "ביטון", "בן עמי", "אלבז", "אלון", "רוזן"
        };

        var classes = new[]
        {
            "ז׳1", "ז׳2", "ח׳1", "ח׳2", "ט׳1", "ט׳2",
            "י׳1", "י׳2", "י״א1", "י״א2"
        };

        var rnd = new Random();

        var students = Enumerable.Range(1, 20).Select(i => new Student
        {
            FirstName = firstNames[rnd.Next(firstNames.Length)],
            LastName = lastNames[rnd.Next(lastNames.Length)],
            IdNumber = $"S{i:000000000}",
            ClassName = classes[rnd.Next(classes.Length)],
            BirthDate = DateTime.UtcNow.AddYears(-(12 + rnd.Next(7))) // גיל 12–18
                                .AddDays(rnd.Next(365))
        }).ToList();

        db.Students.AddRange(students);
        await db.SaveChangesAsync();
    }
}

app.Run();
