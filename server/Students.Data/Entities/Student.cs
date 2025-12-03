using System;

namespace Students.Data.Entities;

public class Student
{
    public int Id { get; set; }
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string IdNumber { get; set; } = string.Empty; // unique
    public string ClassName { get; set; } = string.Empty;
    public DateTime BirthDate { get; set; }
}