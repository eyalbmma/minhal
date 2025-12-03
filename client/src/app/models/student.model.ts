export interface StudentDto {
  id: number;
  firstName: string;
  lastName: string;
  idNumber: string;
  className: string;
  birthDate: string; // ISO string
}

export interface CreateStudentDto {
  firstName: string;
  lastName: string;
  idNumber: string;
  className: string;
  birthDate: string;
}

