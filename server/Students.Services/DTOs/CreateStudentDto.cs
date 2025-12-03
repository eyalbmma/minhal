using System;
using System.ComponentModel.DataAnnotations;

namespace Students.Services.DTOs;

public class CreateStudentDto
{
    [Required, MaxLength(50)]
    public string FirstName { get; set; } = string.Empty;

    [Required, MaxLength(50)]
    public string LastName { get; set; } = string.Empty;

    [Required, MaxLength(20)]
    public string IdNumber { get; set; } = string.Empty;

    [Required, MaxLength(20)]
    public string ClassName { get; set; } = string.Empty;

    [Required]
    public DateTime BirthDate { get; set; }
}