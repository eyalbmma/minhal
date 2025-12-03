import { Component, OnInit, OnDestroy, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Subject, takeUntil, switchMap } from 'rxjs';
import { StudentsApiService } from '../../services/students-api.service';
import { StudentsStateService } from '../../services/students-state.service';
import { StudentDto } from '../../models/student.model';
import { PagedResult } from '../../models/pagination.model';
import { StudentsFilterComponent } from './students-filter.component';
import { StudentsTableComponent } from './students-table.component';
import { StudentsPaginationComponent } from './students-pagination.component';
import { SortDirection } from '../../models/students-query.model';

@Component({
  selector: 'app-students-page',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    StudentsFilterComponent,
    StudentsTableComponent,
    StudentsPaginationComponent
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="students-page">
      <div class="header">
        <h1>ניהול תלמידים</h1>
        <a routerLink="/students/add" class="btn btn-primary">הוסף תלמיד</a>
      </div>

      <app-students-filter
        (filterChanged)="onFilterChanged($event)">
      </app-students-filter>

      <app-students-table
        [students]="students"
        [sortColumn]="sortColumn"
        [sortDirection]="sortDirection"
        (sortChanged)="onSortChanged($event)">
      </app-students-table>

      <app-students-pagination
        [pageIndex]="pageIndex"
        [pageSize]="pageSize"
        [totalCount]="totalCount"
        (pageChanged)="onPageChanged($event)">
      </app-students-pagination>
    </div>
  `,
  styles: [`
    .students-page {
      padding: 20px;
      max-width: 1200px;
      margin: 0 auto;
    }

    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
    }

    h1 {
      margin: 0;
    }

    .btn {
      padding: 10px 20px;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      text-decoration: none;
      display: inline-block;
    }

    .btn-primary {
      background-color: #007bff;
      color: white;
    }

    .btn-primary:hover {
      background-color: #0056b3;
    }
  `]
})
export class StudentsPageComponent implements OnInit, OnDestroy {
  students: StudentDto[] = [];
  totalCount: number = 0;
  pageIndex: number = 1;
  pageSize: number = 10;
  sortColumn: string = 'firstName';
  sortDirection: SortDirection = 'asc';

  private destroy$ = new Subject<void>();

  constructor(
    private studentsApiService: StudentsApiService,
    private studentsStateService: StudentsStateService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.studentsStateService.queryState$
      .pipe(
        takeUntil(this.destroy$),
        switchMap(queryState => {
          this.pageIndex = queryState.pageIndex;
          this.pageSize = queryState.pageSize;
          this.sortColumn = queryState.sortColumn;
          this.sortDirection = queryState.sortDirection;
          return this.studentsApiService.getStudents(queryState);
        })
      )
      .subscribe((result: PagedResult<StudentDto>) => {
        this.students = result.items;
        this.totalCount = result.totalCount;
        this.pageIndex = result.pageIndex;
        this.pageSize = result.pageSize;
        this.cdr.markForCheck();
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onFilterChanged(name: string): void {
    this.studentsStateService.updateQueryState({
      filterFirstName: name,
      pageIndex: 1
    });
  }

  onSortChanged(event: { column: string; direction: SortDirection }): void {
    this.studentsStateService.updateQueryState({
      sortColumn: event.column,
      sortDirection: event.direction,
      pageIndex: 1
    });
  }

  onPageChanged(pageIndex: number): void {
    this.studentsStateService.updateQueryState({ pageIndex });
  }
}

