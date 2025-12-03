import { Component, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-students-filter',
  standalone: true,
  imports: [CommonModule, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="filter-container">
      <input
        type="text"
        [(ngModel)]="filterValue"
        (keyup.enter)="onFilter()"
        placeholder="סנן לפי שם פרטי..."
        class="filter-input">
      <button (click)="onFilter()" class="btn btn-filter">סנן</button>
    </div>
  `,
  styles: [`
    .filter-container {
      display: flex;
      gap: 10px;
      margin-bottom: 20px;
    }

    .filter-input {
      flex: 1;
      padding: 8px 12px;
      border: 1px solid #ddd;
      border-radius: 4px;
      font-size: 14px;
    }

    .btn {
      padding: 8px 16px;
      border: none;
      border-radius: 4px;
      cursor: pointer;
    }

    .btn-filter {
      background-color: #007bff;
      color: white;
    }

    .btn-filter:hover {
      background-color: #0056b3;
    }
  `]
})
export class StudentsFilterComponent {
  filterValue: string = '';

  @Output() filterChanged = new EventEmitter<string>();

  onFilter(): void {
    this.filterChanged.emit(this.filterValue);
  }
}

