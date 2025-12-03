import { Routes } from '@angular/router';
import { StudentsPageComponent } from './features/students/students-page.component';
import { AddStudentComponent } from './features/students/add-student.component';

export const routes: Routes = [
  { path: '', redirectTo: '/students', pathMatch: 'full' },
  { path: 'students', component: StudentsPageComponent },
  { path: 'students/add', component: AddStudentComponent }
];

