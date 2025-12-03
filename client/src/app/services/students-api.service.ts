import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { StudentDto, CreateStudentDto } from '../models/student.model';
import { PagedResult } from '../models/pagination.model';
import { StudentsQueryState } from '../models/students-query.model';

@Injectable({
  providedIn: 'root'
})
export class StudentsApiService {
  private readonly baseUrl = 'http://localhost:5000/api';

  constructor(private http: HttpClient) {}

  getStudents(query: StudentsQueryState): Observable<PagedResult<StudentDto>> {
    let params = new HttpParams()
      .set('pageIndex', query.pageIndex.toString())
      .set('pageSize', query.pageSize.toString())
      .set('sortColumn', query.sortColumn)
      .set('sortDirection', query.sortDirection);

    if (query.filterFirstName) {
      params = params.set('filterFirstName', query.filterFirstName);
    }

    return this.http.get<PagedResult<StudentDto>>(`${this.baseUrl}/students`, { params });
  }

  addStudent(dto: CreateStudentDto): Observable<StudentDto> {
    return this.http.post<StudentDto>(`${this.baseUrl}/students`, dto);
  }
}

