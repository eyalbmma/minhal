# ניהול תלמידים - אפליקציית Angular Client

אפליקציית Angular 17 לניהול תלמידים עם רשימה, עימוד, מיון וסינון.

## 📚 טכנולוגיות וספריות

### ספריות עיקריות (Dependencies)

- **@angular/core (^17.0.0)** - ליבת Angular Framework
- **@angular/common (^17.0.0)** - כלים נפוצים (HttpClient, CommonModule)
- **@angular/forms (^17.0.0)** - Reactive Forms ו-Validators
- **@angular/router (^17.0.0)** - ניהול routing ו-navigation
- **rxjs (^7.8.0)** - ספריית Reactive Extensions לעבודה עם Observables
- **zone.js (^0.14.0)** - Zone.js לניהול change detection

### ספריות פיתוח (DevDependencies)

- **@angular/cli (^17.0.0)** - Angular CLI לכלי פיתוח
- **@angular-devkit/build-angular (^17.0.0)** - כלי build
- **typescript (^5.2.0)** - TypeScript compiler

## 🏗️ ארכיטקטורה ומבנה הפרויקט

### עקרונות תכנון

1. **Standalone Components** - כל הקומפוננטות הן standalone (ללא NgModules)
2. **Separation of Concerns (SOC)** - הפרדה ברורה בין שכבות
3. **Single Responsibility Principle (SRP)** - כל קומפוננטה/שירות אחראי על דבר אחד
4. **Service Layer Pattern** - שכבת שירותים להפרדה בין UI ל-API
5. **Reactive Programming** - שימוש ב-RxJS Observables לניהול state ו-async operations

### מבנה התיקיות

```
src/app/
├── models/                          # מודלים/ממשקים (TypeScript Interfaces)
│   ├── student.model.ts            # StudentDto, CreateStudentDto
│   ├── pagination.model.ts        # PagedResult<T>
│   └── students-query.model.ts    # StudentsQueryState, SortDirection
│
├── services/                        # שירותים (Business Logic & API)
│   ├── students-api.service.ts    # שירות HTTP לתקשורת עם Backend
│   └── students-state.service.ts  # ניהול state עם BehaviorSubject
│
├── features/students/              # קומפוננטות של תכונת התלמידים
│   ├── students-page.component.ts      # קומפוננטה ראשית - דף התלמידים
│   ├── students-filter.component.ts    # קומפוננטת סינון
│   ├── students-table.component.ts     # קומפוננטת טבלה עם מיון
│   ├── students-pagination.component.ts # קומפוננטת עימוד
│   └── add-student.component.ts        # קומפוננטת הוספת תלמיד
│
├── app.component.ts                # קומפוננטה ראשית של האפליקציה
└── app.routes.ts                    # הגדרות routing
```

## 🔄 זרימת מידע בין קומפוננטות

### 1. ניהול State - StudentsStateService

השירות מנהל את מצב השאילתה (query state) באמצעות **BehaviorSubject**:

```typescript
// State כולל:
- pageIndex: מספר עמוד נוכחי
- pageSize: מספר רשומות לעמוד
- sortColumn: עמודה למיון
- sortDirection: כיוון מיון (asc/desc)
- filterFirstName: סינון לפי שם פרטי
```

**איך זה עובד:**
- `queryState$` - Observable שמשדר את המצב הנוכחי
- `updateQueryState()` - עדכון חלקי של המצב
- כל שינוי במצב מפעיל אוטומטית קריאת API חדשה

### 2. תקשורת עם Backend - StudentsApiService

השירות מטפל בכל קריאות ה-HTTP:

```typescript
// Endpoints:
GET /api/students?pageIndex=1&pageSize=10&sortColumn=firstName&sortDirection=asc&filterFirstName=...
POST /api/students (body: CreateStudentDto)
```

**עקרונות:**
- אין קריאות HTTP ישירות בקומפוננטות
- כל התקשורת עוברת דרך השירות
- Base URL: `http://localhost:5000/api`

### 3. תקשורת בין קומפוננטות

#### א. Parent-Child Communication (Input/Output)

**StudentsPageComponent → Children:**

```typescript
// העברת מידע לילדים (Input):
<app-students-table 
  [students]="students"
  [sortColumn]="sortColumn"
  [sortDirection]="sortDirection">
</app-students-table>

// קבלת אירועים מילדים (Output):
<app-students-filter 
  (filterChanged)="onFilterChanged($event)">
</app-students-filter>
```

**דוגמאות:**
- `StudentsFilterComponent` - שולח `filterChanged` event עם שם
- `StudentsTableComponent` - שולח `sortChanged` event עם עמודה וכיוון
- `StudentsPaginationComponent` - שולח `pageChanged` event עם מספר עמוד

#### ב. Service-Based Communication

**StudentsPageComponent משתמש ב-Services:**

```typescript
// 1. מאזין לשינויים ב-state
this.studentsStateService.queryState$
  .pipe(switchMap(queryState => 
    this.studentsApiService.getStudents(queryState)
  ))
  .subscribe(result => {
    this.students = result.items;
    this.totalCount = result.totalCount;
  });

// 2. מעדכן state (מה שגורם ל-refresh אוטומטי)
onFilterChanged(name: string) {
  this.studentsStateService.updateQueryState({
    filterFirstName: name,
    pageIndex: 1
  });
}
```

### 4. זרימת מידע מלאה - דוגמה

**תרחיש: משתמש משנה סינון**

```
1. משתמש מקליד בשדה סינון
   ↓
2. StudentsFilterComponent - emit('filterChanged', 'שם')
   ↓
3. StudentsPageComponent.onFilterChanged('שם')
   ↓
4. StudentsStateService.updateQueryState({filterFirstName: 'שם', pageIndex: 1})
   ↓
5. BehaviorSubject.next() - מעדכן state
   ↓
6. queryState$ Observable משדר ערך חדש
   ↓
7. StudentsPageComponent - switchMap מפעיל קריאת API
   ↓
8. StudentsApiService.getStudents() - קריאת HTTP
   ↓
9. Backend מחזיר PagedResult<StudentDto>
   ↓
10. StudentsPageComponent מעדכן students, totalCount
    ↓
11. Change Detection - עדכון UI
    ↓
12. StudentsTableComponent מקבל students חדשים דרך @Input()
```

## 🎯 קומפוננטות - תפקידים ואחריות

### StudentsPageComponent (Container Component)
- **תפקיד:** קומפוננטה ראשית שמנהלת את כל הלוגיקה
- **אחריות:**
  - מאזין ל-queryState$ ומעדכן את הרשימה
  - מטפל באירועים מהילדים (filter, sort, pagination)
  - מעדכן את ה-state service
- **State Management:** משתמש ב-StudentsStateService ו-StudentsApiService

### StudentsFilterComponent (Presentational)
- **תפקיד:** קומפוננטת UI לסינון
- **אחריות:** רק UI - שולח event עם הערך
- **תקשורת:** @Output() filterChanged

### StudentsTableComponent (Presentational)
- **תפקיד:** הצגת טבלה עם מיון
- **אחריות:** הצגת נתונים, טיפול בלחיצות על כותרות
- **תקשורת:** @Input() students, sortColumn, sortDirection | @Output() sortChanged

### StudentsPaginationComponent (Presentational)
- **תפקיד:** בקרות עימוד
- **אחריות:** הצגת כפתורי First/Prev/Next/Last, חישוב מספר עמודים
- **תקשורת:** @Input() pageIndex, pageSize, totalCount | @Output() pageChanged

### AddStudentComponent (Form Component)
- **תפקיד:** טופס הוספת תלמיד
- **אחריות:**
  - ניהול Reactive Form עם ולידציות
  - ולידציה: required, maxLength, גיל (12-19), תאריך לא עתיד
  - שליחת נתונים ל-API
  - ניווט חזרה אחרי הצלחה
- **תקשורת:** ישירות עם StudentsApiService

## 🔐 ולידציות בטופס

### ולידציות ב-AddStudentComponent:

1. **Required Validators** - כל השדות חובה
2. **MaxLength Validators:**
   - firstName, lastName: מקסימום 50 תווים
   - idNumber: מקסימום 20 תווים
   - className: מקסימום 20 תווים
3. **Custom Validator - studentAgeValidator:**
   - גיל חייב להיות בין 12-19 שנים
   - תאריך לא יכול להיות בעתיד

## 🛣️ Routing

```typescript
Routes:
- '' → redirect to '/students'
- '/students' → StudentsPageComponent
- '/students/add' → AddStudentComponent
```

## 🌐 תקשורת עם Backend

### API Endpoints:

**Base URL:** `http://localhost:5000/api`

1. **GET /api/students**
   - Query Parameters:
     - `pageIndex` - מספר עמוד
     - `pageSize` - מספר רשומות לעמוד
     - `sortColumn` - עמודה למיון
     - `sortDirection` - כיוון מיון (asc/desc)
     - `filterFirstName` - סינון לפי שם פרטי (אופציונלי)
   - Response: `PagedResult<StudentDto>`

2. **POST /api/students**
   - Body: `CreateStudentDto`
   - Response: `StudentDto`

## 📦 Models (TypeScript Interfaces)

### StudentDto
```typescript
{
  id: number;
  firstName: string;
  lastName: string;
  idNumber: string;
  className: string;
  birthDate: string; // ISO string
}
```

### CreateStudentDto
```typescript
{
  firstName: string;
  lastName: string;
  idNumber: string;
  className: string;
  birthDate: string; // ISO string
}
```

### PagedResult<T>
```typescript
{
  items: T[];
  totalCount: number;
  pageIndex: number;
  pageSize: number;
}
```

### StudentsQueryState
```typescript
{
  pageIndex: number;
  pageSize: number;
  sortColumn: string;
  sortDirection: 'asc' | 'desc';
  filterFirstName: string;
}
```

## 🚀 הפעלה

1. **התקנת תלויות:**
```bash
npm install
```

2. **הפעלת שרת פיתוח:**
```bash
npm start
```

3. **פתיחת דפדפן:**
```
http://localhost:4200
```

4. **וידוא שה-Backend רץ:**
```
http://localhost:5000/api
```

## 🎨 תכונות UI

- **RTL Support** - תמיכה מלאה בעברית עם direction: rtl
- **Responsive Design** - עיצוב רספונסיבי
- **Form Validation** - ולידציות מלאות עם הודעות שגיאה בעברית
- **Loading States** - מצבי טעינה (isSaving)
- **Error Handling** - טיפול בשגיאות עם הודעות למשתמש

## 📝 הערות טכניות

- **Change Detection:** OnPush strategy בקומפוננטות מתאימות
- **Memory Management:** שימוש ב-takeUntil() למניעת memory leaks
- **Type Safety:** TypeScript strict mode עם type checking מלא
- **Reactive Forms:** שימוש ב-ReactiveFormsModule עם FormBuilder
- **Observables:** שימוש ב-RxJS operators (switchMap, takeUntil)

## 🔍 נקודות לבדיקה

1. **ארכיטקטורה:**
   - ✅ Standalone components
   - ✅ Separation of concerns
   - ✅ Service layer pattern
   - ✅ No direct HTTP in components

2. **State Management:**
   - ✅ BehaviorSubject לניהול state
   - ✅ Observable streams
   - ✅ Reactive updates

3. **תקשורת:**
   - ✅ Input/Output בין parent-child
   - ✅ Service injection
   - ✅ Event-driven architecture

4. **ולידציות:**
   - ✅ Client-side validation
   - ✅ Custom validators
   - ✅ Error messages בעברית

5. **UI/UX:**
   - ✅ RTL support
   - ✅ Loading states
   - ✅ Error handling
