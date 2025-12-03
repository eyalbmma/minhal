import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router } from '@angular/router';
import { StudentsApiService } from '../../services/students-api.service';
import { CreateStudentDto } from '../../models/student.model';

const MIN_AGE = 12;
const MAX_AGE = 19;

function studentAgeValidator(control: AbstractControl): ValidationErrors | null {
  const value = control.value;
  if (!value) {
    return null; // required יעשה את העבודה
  }

  const birth = new Date(value);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // עתיד
  if (birth > today) {
    return { futureDate: true };
  }

  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
    age--;
  }

  if (age < MIN_AGE || age > MAX_AGE) {
    return { invalidAge: true };
  }

  return null;
}

@Component({
  selector: 'app-add-student',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="add-student-container">
      <h2>הוסף תלמיד חדש</h2>
      <form [formGroup]="form" (ngSubmit)="onSubmit()">
        <div class="form-group">
          <label for="firstName">שם פרטי *</label>
          <input
            id="firstName"
            type="text"
            formControlName="firstName"
            class="form-control"
            [class.error]="f['firstName'].touched && f['firstName'].invalid">
          <div *ngIf="f['firstName'].touched && f['firstName'].invalid" class="error-message">
            <small *ngIf="f['firstName'].errors?.['required']">שדה זה חובה</small>
            <small *ngIf="f['firstName'].errors?.['maxlength']">שם פרטי ארוך מדי (מקסימום 50 תווים)</small>
          </div>
        </div>

        <div class="form-group">
          <label for="lastName">שם משפחה *</label>
          <input
            id="lastName"
            type="text"
            formControlName="lastName"
            class="form-control"
            [class.error]="f['lastName'].touched && f['lastName'].invalid">
          <div *ngIf="f['lastName'].touched && f['lastName'].invalid" class="error-message">
            <small *ngIf="f['lastName'].errors?.['required']">שדה זה חובה</small>
            <small *ngIf="f['lastName'].errors?.['maxlength']">שם משפחה ארוך מדי (מקסימום 50 תווים)</small>
          </div>
        </div>

        <div class="form-group">
          <label for="idNumber">תעודת זהות *</label>
          <input
            id="idNumber"
            type="text"
            formControlName="idNumber"
            class="form-control"
            [class.error]="f['idNumber'].touched && f['idNumber'].invalid">
          <div *ngIf="f['idNumber'].touched && f['idNumber'].invalid" class="error-message">
            <small *ngIf="f['idNumber'].errors?.['required']">שדה זה חובה</small>
            <small *ngIf="f['idNumber'].errors?.['maxlength']">תעודת זהות ארוכה מדי (מקסימום 20 תווים)</small>
          </div>
        </div>

        <div class="form-group">
          <label for="className">כיתה *</label>
          <input
            id="className"
            type="text"
            formControlName="className"
            class="form-control"
            [class.error]="f['className'].touched && f['className'].invalid">
          <div *ngIf="f['className'].touched && f['className'].invalid" class="error-message">
            <small *ngIf="f['className'].errors?.['required']">שדה זה חובה</small>
            <small *ngIf="f['className'].errors?.['maxlength']">שם כיתה ארוך מדי (מקסימום 20 תווים)</small>
          </div>
        </div>

        <div class="form-group">
          <label for="birthDate">תאריך לידה *</label>
          <input
            id="birthDate"
            type="date"
            formControlName="birthDate"
            class="form-control"
            [class.error]="f['birthDate'].touched && f['birthDate'].invalid">
          <div *ngIf="f['birthDate'].touched && f['birthDate'].invalid" class="error-message">
            <small *ngIf="f['birthDate'].errors?.['required']">שדה זה חובה</small>
            <small *ngIf="f['birthDate'].errors?.['futureDate']">
              תאריך לידה לא יכול להיות בעתיד
            </small>
            <small *ngIf="f['birthDate'].errors?.['invalidAge']">
              תאריך לידה חייב להיות בין כיתה ז' לי"ב (12–19)
            </small>
          </div>
        </div>

        <div class="form-actions">
          <button type="button" (click)="onCancel()" class="btn btn-secondary">ביטול</button>
          <button type="submit" [disabled]="form.invalid || isSaving" class="btn btn-primary">
            {{ isSaving ? 'שומר...' : 'שמור' }}
          </button>
        </div>
      </form>
    </div>
  `,
  styles: [`
    .add-student-container {
      max-width: 600px;
      margin: 20px auto;
      padding: 20px;
    }

    h2 {
      margin-bottom: 20px;
    }

    .form-group {
      margin-bottom: 20px;
    }

    label {
      display: block;
      margin-bottom: 5px;
      font-weight: 500;
    }

    .form-control {
      width: 100%;
      padding: 8px 12px;
      border: 1px solid #ddd;
      border-radius: 4px;
      font-size: 14px;
      box-sizing: border-box;
    }

    .form-control.error {
      border-color: #dc3545;
    }

    .error-message {
      color: #dc3545;
      font-size: 12px;
      margin-top: 5px;
    }

    .form-actions {
      display: flex;
      gap: 10px;
      justify-content: flex-end;
      margin-top: 20px;
    }

    .btn {
      padding: 10px 20px;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      font-size: 14px;
    }

    .btn-primary {
      background-color: #007bff;
      color: white;
    }

    .btn-primary:hover:not(:disabled) {
      background-color: #0056b3;
    }

    .btn-primary:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .btn-secondary {
      background-color: #6c757d;
      color: white;
    }

    .btn-secondary:hover {
      background-color: #5a6268;
    }
  `]
})
export class AddStudentComponent {
  isSaving = false;
  form: FormGroup;

  constructor(
    private fb: FormBuilder,
    private studentsApiService: StudentsApiService,
    private router: Router
  ) {
    this.form = this.fb.group({
      firstName: ['', [Validators.required, Validators.maxLength(50)]],
      lastName: ['', [Validators.required, Validators.maxLength(50)]],
      idNumber: ['', [Validators.required, Validators.maxLength(20)]],
      className: ['', [Validators.required, Validators.maxLength(20)]],
      birthDate: ['', [Validators.required, studentAgeValidator]],
    });
  }

  get f() {
    return this.form.controls;
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSaving = true;

    const formValue = this.form.value;
    const birthDate = new Date(formValue.birthDate!).toISOString();
    
    const studentDto: CreateStudentDto = {
      firstName: formValue.firstName!,
      lastName: formValue.lastName!,
      idNumber: formValue.idNumber!,
      className: formValue.className!,
      birthDate: birthDate
    };

    this.studentsApiService.addStudent(studentDto).subscribe({
      next: () => {
        this.isSaving = false;
        this.router.navigate(['/students']);
      },
      error: (error) => {
        console.error('Error adding student:', error);
        this.isSaving = false;
        alert('הוספת התלמיד נכשלה. אנא נסה שוב.');
      }
    });
  }

  onCancel(): void {
    this.router.navigate(['/students']);
  }
}

