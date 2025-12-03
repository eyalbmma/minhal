using System;
using System.Linq;
using System.Threading.Tasks;
using Students.Data;
using Students.Data.Entities;
using Students.Data.Repositories;
using Students.Services.DTOs;
using Students.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace Students.Services.Services;

public class StudentService : IStudentService
{
    private readonly IStudentRepository _studentRepository;
    private readonly ApplicationDbContext _context;

    public StudentService(IStudentRepository studentRepository, ApplicationDbContext context)
    {
        _studentRepository = studentRepository;
        _context = context;
    }

    public async Task<PagedResult<StudentDto>> GetStudentsAsync(int pageIndex, int pageSize, string sortColumn, string sortDirection, string? filterFirstName)
    {
        var (items, total) = await _studentRepository.GetStudentsPagedAsync(pageIndex, pageSize, sortColumn, sortDirection, filterFirstName);

        var dtoItems = items.Select(s => new StudentDto
        {
            Id = s.Id,
            FirstName = s.FirstName,
            LastName = s.LastName,
            IdNumber = s.IdNumber,
            ClassName = s.ClassName,
            BirthDate = s.BirthDate
        }).ToList();

        return new PagedResult<StudentDto>
        {
            Items = dtoItems,
            TotalCount = total,
            PageIndex = pageIndex,
            PageSize = pageSize
        };
    }

    public async Task<StudentDto> AddStudentAsync(CreateStudentDto dto)
    {
        // BirthDate validation
        var today = DateTime.UtcNow.Date;
        if (dto.BirthDate.Date > today)
            throw new ArgumentException("תאריך לידה לא יכול להיות בעתיד.");

        var age = today.Year - dto.BirthDate.Year;
        if (dto.BirthDate.Date > today.AddYears(-age)) age--;

        if (age < 12 || age > 19)
            throw new ArgumentException("גיל תלמיד חייב להיות בין 12 ל-19 שנים.");

        // ensure IdNumber unique
        var exists = await _context.Students.AnyAsync(s => s.IdNumber == dto.IdNumber);
        if (exists)
            throw new ArgumentException("תעודת זהות קיימת כבר במערכת.");

        var student = new Student
        {
            FirstName = dto.FirstName,
            LastName = dto.LastName,
            IdNumber = dto.IdNumber,
            ClassName = dto.ClassName,
            BirthDate = dto.BirthDate
        };

        await _studentRepository.AddAsync(student);

        return new StudentDto
        {
            Id = student.Id,
            FirstName = student.FirstName,
            LastName = student.LastName,
            IdNumber = student.IdNumber,
            ClassName = student.ClassName,
            BirthDate = student.BirthDate
        };
    }
}