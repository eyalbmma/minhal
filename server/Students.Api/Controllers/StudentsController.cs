using Microsoft.AspNetCore.Mvc;
using System.Threading.Tasks;
using Students.Services.Interfaces;
using Students.Services.DTOs;
using System;

namespace Students.Api.Controllers;

[Route("api/[controller]")]
[ApiController]
public class StudentsController : ControllerBase
{
    private readonly IStudentService _studentService;

    public StudentsController(IStudentService studentService)
    {
        _studentService = studentService;
    }

    [HttpGet]
    public async Task<ActionResult<PagedResult<StudentDto>>> GetStudents(
        int pageIndex = 1,
        int pageSize = 10,
        string sortColumn = "FirstName",
        string sortDirection = "asc",
        string? filterFirstName = null)
    {
        var result = await _studentService.GetStudentsAsync(pageIndex, pageSize, sortColumn, sortDirection, filterFirstName);
        return Ok(result);
    }

    [HttpPost]
    public async Task<ActionResult<StudentDto>> AddStudent([FromBody] CreateStudentDto dto)
    {
        if (!ModelState.IsValid)
            return BadRequest(ModelState);

        try
        {
            var created = await _studentService.AddStudentAsync(dto);
            return CreatedAtAction(nameof(GetStudents), new { pageIndex = 1, pageSize = 10 }, created);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }
}