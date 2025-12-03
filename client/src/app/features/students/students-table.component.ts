import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StudentDto } from '../../models/student.model';
import { SortDirection } from '../../models/students-query.model';

@Component({
  selector: 'app-students-table',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <table class="students-table">
      <thead>
        <tr>
          <th (click)="onSort('firstName')" class="sortable">
            שם פרטי
            <span *ngIf="sortColumn === 'firstName'">
              {{ sortDirection === 'asc' ? '↑' : '↓' }}
            </span>
          </th>
          <th (click)="onSort('lastName')" class="sortable">
            שם משפחה
            <span *ngIf="sortColumn === 'lastName'">
              {{ sortDirection === 'asc' ? '↑' : '↓' }}
            </span>
          </th>
          <th (click)="onSort('idNumber')" class="sortable">
            תעודת זהות
            <span *ngIf="sortColumn === 'idNumber'">
              {{ sortDirection === 'asc' ? '↑' : '↓' }}
            </span>
          </th>
          <th (click)="onSort('className')" class="sortable">
            כיתה
            <span *ngIf="sortColumn === 'className'">
              {{ sortDirection === 'asc' ? '↑' : '↓' }}
            </span>
          </th>
          <th (click)="onSort('birthDate')" class="sortable">
            תאריך לידה
            <span *ngIf="sortColumn === 'birthDate'">
              {{ sortDirection === 'asc' ? '↑' : '↓' }}
            </span>
          </th>
        </tr>
      </thead>
      <tbody>
        <tr *ngFor="let student of students">
          <td>{{ student.firstName }}</td>
          <td>{{ student.lastName }}</td>
          <td>{{ student.idNumber }}</td>
          <td>{{ student.className }}</td>
          <td>{{ formatDate(student.birthDate) }}</td>
        </tr>
        <tr *ngIf="students.length === 0">
          <td colspan="5" class="no-data">לא נמצאו תלמידים</td>
        </tr>
      </tbody>
    </table>
  `,
  styles: [`
    .students-table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 20px;
    }

    .students-table th,
    .students-table td {
      padding: 12px;
      text-align: right;
      border-bottom: 1px solid #ddd;
    }

    .students-table th {
      background-color: #f8f9fa;
      font-weight: 600;
    }

    .sortable {
      cursor: pointer;
      user-select: none;
    }

    .sortable:hover {
      background-color: #e9ecef;
    }

    .sortable span {
      margin-left: 5px;
      font-weight: bold;
    }

    .no-data {
      text-align: center;
      color: #6c757d;
      padding: 20px;
    }
  `]
})
export class StudentsTableComponent {
  @Input() students: StudentDto[] = [];
  @Input() sortColumn: string = '';
  @Input() sortDirection: SortDirection = 'asc';

  @Output() sortChanged = new EventEmitter<{ column: string; direction: SortDirection }>();

  onSort(column: string): void {
    let direction: SortDirection = 'asc';
    if (this.sortColumn === column && this.sortDirection === 'asc') {
      direction = 'desc';
    }
    this.sortChanged.emit({ column, direction });
  }

  formatDate(dateString: string): string {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('he-IL');
  }
}

