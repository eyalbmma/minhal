import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-students-pagination',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="pagination-container">
      <button
        (click)="goToFirst()"
        [disabled]="pageIndex === 1"
        class="btn btn-pagination">
        ראשון
      </button>
      <button
        (click)="goToPrevious()"
        [disabled]="pageIndex === 1"
        class="btn btn-pagination">
        הקודם
      </button>

      <span class="page-info">
        עמוד {{ pageIndex }} מתוך {{ totalPages }}
        (סה"כ {{ totalCount }})
      </span>

      <button
        (click)="goToNext()"
        [disabled]="pageIndex >= totalPages"
        class="btn btn-pagination">
        הבא
      </button>
      <button
        (click)="goToLast()"
        [disabled]="pageIndex >= totalPages"
        class="btn btn-pagination">
        אחרון
      </button>
    </div>
  `,
  styles: [`
    .pagination-container {
      display: flex;
      align-items: center;
      gap: 10px;
      justify-content: center;
      margin-top: 20px;
    }

    .btn-pagination {
      padding: 8px 16px;
      border: 1px solid #ddd;
      border-radius: 4px;
      background-color: white;
      cursor: pointer;
    }

    .btn-pagination:hover:not(:disabled) {
      background-color: #f8f9fa;
    }

    .btn-pagination:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .page-info {
      margin: 0 10px;
      font-size: 14px;
    }
  `]
})
export class StudentsPaginationComponent {
  @Input() pageIndex: number = 1;
  @Input() pageSize: number = 10;
  @Input() totalCount: number = 0;

  @Output() pageChanged = new EventEmitter<number>();

  get totalPages(): number {
    return Math.ceil(this.totalCount / this.pageSize);
  }

  goToFirst(): void {
    if (this.pageIndex > 1) {
      this.pageChanged.emit(1);
    }
  }

  goToPrevious(): void {
    if (this.pageIndex > 1) {
      this.pageChanged.emit(this.pageIndex - 1);
    }
  }

  goToNext(): void {
    if (this.pageIndex < this.totalPages) {
      this.pageChanged.emit(this.pageIndex + 1);
    }
  }

  goToLast(): void {
    if (this.pageIndex < this.totalPages) {
      this.pageChanged.emit(this.totalPages);
    }
  }
}

