\# ניהול תלמידים – פרויקט Full-Stack (Angular 17 + ASP.NET Core 8)



הפרויקט \*\*minhal\*\* הוא מערכת ניהול תלמידים לדוגמה, המורכבת מ־:



\- 🔹 \*\*Backend\*\* – ASP.NET Core 8 Web API + EF Core + SQLite  

\- 🔹 \*\*Frontend\*\* – Angular 17 (Standalone Components), TypeScript  



מבנה הפרויקט:



```text

/minhal

├── client   # פרויקט Angular 17 (Front-End)

└── server   # פרויקט ASP.NET Core 8 (Back-End + DB + לוגים)

````



---



\## 🧱 טכנולוגיות עיקריות



\### צד שרת (server)



\* \*\*Runtime / TFM\*\*: `.NET 8` (`net8.0`)

\* \*\*שפה\*\*: C#

\* \*\*Web API\*\*: ASP.NET Core (פרויקט `Students.Api`)

\* \*\*ORM\*\*: Entity Framework Core (פרויקט `Students.Data`)

\* \*\*DB\*\*: SQLite – קובץ `students.db`, נוצר אוטומטית באמצעות `EnsureCreatedAsync()`

\* \*\*ארכיטקטורה\*\*: שלוש שכבות ברורות עם DI



&nbsp; \* `Students.Api` – HTTP, Controllers, Middleware

&nbsp; \* `Students.Services` – לוגיקה עסקית, DTOs, Services

&nbsp; \* `Students.Data` – Entities, DbContext, Repositories

\* \*\*Swagger UI\*\* לתיעוד ובדיקת ה־API

\* \*\*CORS\*\* מוגדר לטובת Angular ב־`http://localhost:4200`

\* \*\*Middleware מותאם אישית\*\*:



&nbsp; \* `ExceptionLoggingMiddleware` – לכידת חריגות, לוג ל־DB, החזרת 500 ללקוח



---



\### צד לקוח (client)



\* \*\*Framework\*\*: Angular 17

\* \*\*שפה\*\*: TypeScript

\* \*\*ספריות עיקריות\*\*:



&nbsp; \* `@angular/core`, `@angular/common`, `@angular/forms`, `@angular/router`

&nbsp; \* `rxjs` – Observables ו־Reactive Programming

&nbsp; \* `zone.js`

\* \*\*ארכיטקטורה\*\*:



&nbsp; \* Standalone Components (אין NgModules)

&nbsp; \* Separation of Concerns (SOC)

&nbsp; \* Single Responsibility Principle (SRP)

&nbsp; \* Service Layer לתקשורת עם ה־API וניהול state

&nbsp; \* שימוש ב־RxJS (BehaviorSubject, switchMap וכו׳)



---



\## 🏗️ ארכיטקטורה – צד שרת



\### מבנה לוגי (פתרון)



```text

server/

├── Students.Api        # Web API, Controllers, Middleware, Program.cs

├── Students.Services   # שירותים, DTOs, לוגיקה עסקית

└── Students.Data       # Entities, DbContext, Repositories

```



\### תפקידי שכבות (SRP / SOC)



\#### 1. Presentation / HTTP – `Students.Api`



\* \*\*קובץ כניסה\*\*: `Program.cs`



&nbsp; \* רישום DI לכל ה־Services

&nbsp; \* רישום DbContext (SQLite)

&nbsp; \* רישום CORS (AllowAngularClient)

&nbsp; \* רישום Swagger

&nbsp; \* Binding ל־`http://localhost:5000`

&nbsp; \* Seed ראשוני של נתוני תלמידים



\* \*\*Controllers\*\*:



&nbsp; \* `Controllers/StudentsController.cs`



&nbsp;   \* מטפל ב־HTTP (GET/POST עם QueryString)

&nbsp;   \* מקבל/מחזיר DTOs (`StudentDto`, `PagedResult<StudentDto>`)

&nbsp;   \* החזרת סטטוסים מתאימים (200 / 201 / 400)



\* \*\*Middleware\*\*:



&nbsp; \* `Middleware/ExceptionLoggingMiddleware.cs`



&nbsp;   \* לוכד כל חריגה לא מטופלת בצינור

&nbsp;   \* קורא ל־`IErrorLogService.LogExceptionAsync`

&nbsp;   \* מחזיר ללקוח JSON עם הודעת שגיאה כללית בעברית (`500`)



\#### 2. Application / Domain – `Students.Services`



\* \*\*DTOs\*\*:



&nbsp; \* `DTOs/CreateStudentDto.cs`

&nbsp; \* `DTOs/StudentDto.cs`

&nbsp; \* `DTOs/PagedResult.cs`

\* \*\*שירותים\*\*:



&nbsp; \* `Services/StudentService.cs`



&nbsp;   \* ולידציה עסקית:



&nbsp;     \* תאריך לידה לא עתידי

&nbsp;     \* גיל תלמיד בין 12 ל־19

&nbsp;     \* ייחודיות `IdNumber`

&nbsp;   \* מיפוי בין `Student` ל־`StudentDto`

&nbsp;   \* שימוש ב־Repository לגישה לנתונים

&nbsp; \* `Services/ErrorLogService.cs`



&nbsp;   \* בונה אובייקט `ErrorLog` מאירוע החריגה (Path, Method, Message, StackTrace, UserAgent, IP...)

&nbsp;   \* שומר רשומה לטבלת `ErrorLogs`

&nbsp;   \* עטוף ב־`try/catch` כדי שלא יפיל את זרימת הבקשה במקרה של כישלון לוגינג



\#### 3. Data / Persistence – `Students.Data`



\* \*\*Entities\*\*:



&nbsp; \* `Entities/Student.cs`

&nbsp; \* `Entities/ErrorLog.cs`

\* \*\*DbContext\*\*:



&nbsp; \* `ApplicationDbContext.cs`



&nbsp;   \* `DbSet<Student> Students`

&nbsp;   \* `DbSet<ErrorLog> ErrorLogs`

&nbsp;   \* קונפיגורציה (למשל אינדקס ייחודי על `IdNumber`)

\* \*\*Repositories\*\*:



&nbsp; \* `Repositories/IGenericRepository<T>` / `GenericRepository<T>`



&nbsp;   \* CRUD בסיסי, `SaveChangesAsync()` לכל פעולה

&nbsp; \* `Repositories/IStudentRepository` / `StudentRepository`



&nbsp;   \* לוגיקת:



&nbsp;     \* Paging (`pageIndex`, `pageSize`)

&nbsp;     \* Sorting (`sortColumn`, `sortDirection`)

&nbsp;     \* Filtering (`filterFirstName`)

&nbsp;   \* ממומש באמצעות LINQ על `IQueryable<Student>`



---



\### זרימת בקשה לדוגמה – POST /api/students



1\. לקוח שולח `POST http://localhost:5000/api/students` עם `CreateStudentDto` (JSON).

2\. `StudentsController.AddStudent`:



&nbsp;  \* בודק `ModelState` (DataAnnotations).

&nbsp;  \* קורא ל־`\_studentService.AddStudentAsync(dto)`.

3\. `StudentService.AddStudentAsync`:



&nbsp;  \* בודק תאריך לידה וגיל (12–19).

&nbsp;  \* בודק ייחודיות `IdNumber`.

&nbsp;  \* יוצר `Student` ושולח ל־`\_studentRepository.AddAsync(student)`.

4\. `StudentRepository.AddAsync`:



&nbsp;  \* מוסיף ל־DbContext.

&nbsp;  \* קורא `SaveChangesAsync()`.

5\. במקרה של `ArgumentException` (ולידציה עסקית):



&nbsp;  \* ה־Controller מחזיר `400 BadRequest` עם `{ message: "..." }` בעברית.

6\. במקרה של חריגה לא מטופלת אחרת:



&nbsp;  \* `ExceptionLoggingMiddleware` לוכד את החריגה.

&nbsp;  \* רושם רשומה ב־`ErrorLogs`.

&nbsp;  \* מחזיר ללקוח 500 עם הודעה כללית בעברית.



---



\### טבלאות ו־Seeding



\* הטבלאות `Students` ו־`ErrorLogs` נוצרות אוטומטית בעזרת `EnsureCreatedAsync()` ב־`Program.cs`.

\* אם אין רשומות ב־Students בעת עליית המערכת – מתווספים כ־20 תלמידים דמיוניים (שמות בעברית, כיתות, תעודות זהות, תאריכי לידה אקראיים בגילאים 12–18).



---



\### איך לבדוק מהר את צד השרת



```bash

cd server

dotnet restore

dotnet run --project Students.Api

```



בדיקות מהירות:



\* \*\*GET כללי\*\*

&nbsp; `GET http://localhost:5000/api/students`

&nbsp; מצופה: `PagedResult<StudentDto>` עם נתונים.



\* \*\*POST תקין\*\*

&nbsp; Body (JSON):



&nbsp; ```json

&nbsp; {

&nbsp;   "firstName": "Noam",

&nbsp;   "lastName": "Cohen",

&nbsp;   "idNumber": "ID9999",

&nbsp;   "className": "2A",

&nbsp;   "birthDate": "2009-05-01"

&nbsp; }

&nbsp; ```



&nbsp; מצופה: `201 Created` ו־StudentDto.



\* \*\*POST לא תקין – תאריך עתידי\*\*

&nbsp; מצופה: `400` עם הודעה: `"תאריך לידה לא יכול להיות בעתיד."`



\* \*\*POST לא תקין – גיל לא בטווח\*\*

&nbsp; מצופה: `400` עם הודעה: `"גיל תלמיד חייב להיות בין 12 ל-19 שנים."`



\* \*\*POST לא תקין – IdNumber כפול\*\*

&nbsp; מצופה: `400` עם הודעה: `"תעודת זהות קיימת כבר במערכת."`



\* \*\*חריגות כלליות\*\*

&nbsp; במקרה של תקלה לא מטופלת, לבדוק טבלת `ErrorLogs` בקובץ SQLite `students.db`.



---



\## 🏗️ ארכיטקטורה – צד לקוח



\### מבנה תיקיות (לוגי)



```text

client/src/app/

├── models/                          # מודלים/ממשקים (TypeScript Interfaces)

│   ├── student.model.ts             # StudentDto, CreateStudentDto

│   ├── pagination.model.ts          # PagedResult<T>

│   └── students-query.model.ts      # StudentsQueryState, SortDirection

│

├── services/                        # שירותים (Business Logic \& API)

│   ├── students-api.service.ts      # HTTP לתקשורת עם Backend

│   └── students-state.service.ts    # ניהול state עם BehaviorSubject

│

├── features/students/               # קומפוננטות תכונת "תלמידים"

│   ├── students-page.component.ts         # קומפוננטת Container ראשית

│   ├── students-filter.component.ts       # סינון לפי שם

│   ├── students-table.component.ts        # טבלת תלמידים + מיון

│   ├── students-pagination.component.ts   # עימוד

│   └── add-student.component.ts           # טופס הוספת תלמיד

│

├── app.component.ts                 # קומפוננטה ראשית של האפליקציה

└── app.routes.ts                    # הגדרות Routing

```



\### עקרונות תכנון



1\. \*\*Standalone Components\*\* – כל קומפוננטה מוגדרת כ־`standalone: true`.

2\. \*\*Separation of Concerns\*\* – הפרדה בין:



&nbsp;  \* קומפוננטות Container (לוגיקה + חיבור שירותים)

&nbsp;  \* קומפוננטות Presentational (טבלה, סינון, עימוד, טופס)

3\. \*\*Single Responsibility Principle\*\* – לכל קומפוננטה/שירות אחריות אחת ברורה.

4\. \*\*Service Layer Pattern\*\* – תקשורת עם ה־API דרך `StudentsApiService`; ניהול מצב דרך `StudentsStateService`.

5\. \*\*Reactive Programming\*\* – שימוש ב־RxJS (Observables, BehaviorSubject, switchMap).



---



\### ניהול State – `StudentsStateService`



השירות מנהל את מצב השאילתה (`StudentsQueryState`) באמצעות `BehaviorSubject`:



```ts

export interface StudentsQueryState {

&nbsp; pageIndex: number;

&nbsp; pageSize: number;

&nbsp; sortColumn: string;

&nbsp; sortDirection: 'asc' | 'desc';

&nbsp; filterFirstName: string;

}

```



\* `queryState$` – Observable שמייצג את המצב הנוכחי.

\* `updateQueryState(partialState)` – מעדכן חלק מהמצב.

\* כל שינוי במצב מפעיל קריאת API חדשה (באמצעות `switchMap` בקומפוננטה הראשית).



---



\### תקשורת עם Backend – `StudentsApiService`



\* Base URL: `http://localhost:5000/api`

\* Endpoints:



```ts

GET  /api/students

&nbsp; ?pageIndex=1

&nbsp; \&pageSize=10

&nbsp; \&sortColumn=firstName

&nbsp; \&sortDirection=asc

&nbsp; \&filterFirstName=...



POST /api/students

&nbsp; body: CreateStudentDto

```



הערה:

אין קריאות HTTP ישירות בקומפוננטות – כולן דרך השירות.



---



\### תקשורת בין קומפוננטות (Parent–Child)



דוגמה:



```html

<!-- StudentsPageComponent template -->



<app-students-filter

&nbsp; (filterChanged)="onFilterChanged($event)">

</app-students-filter>



<app-students-table

&nbsp; \[students]="students"

&nbsp; \[sortColumn]="sortColumn"

&nbsp; \[sortDirection]="sortDirection"

&nbsp; (sortChanged)="onSortChanged($event)">

</app-students-table>



<app-students-pagination

&nbsp; \[pageIndex]="pageIndex"

&nbsp; \[pageSize]="pageSize"

&nbsp; \[totalCount]="totalCount"

&nbsp; (pageChanged)="onPageChanged($event)">

</app-students-pagination>

```



\### זרימת מידע מלאה – דוגמת שינוי סינון



1\. משתמש מקליד טקסט בקומפוננטת `StudentsFilterComponent`.

2\. הקומפוננטה משגרת `filterChanged` עם הטקסט.

3\. `StudentsPageComponent.onFilterChanged(name)`:



&nbsp;  \* קורא ל־`studentsStateService.updateQueryState({ filterFirstName: name, pageIndex: 1 })`.

4\. `BehaviorSubject` מעדכן state חדש.

5\. `queryState$` משדר את המצב החדש.

6\. `StudentsPageComponent` מאזין ל־`queryState$` ומשתמש ב־`switchMap` כדי לקרוא ל־`StudentsApiService.getStudents(queryState)`.

7\. מגיע `PagedResult<StudentDto>` מהשרת.

8\. הקומפוננטה מעדכנת `students`, `totalCount`.

9\. הטבלה מתעדכנת בהתאם.



---



\### טופס הוספת תלמיד – `AddStudentComponent`



\* \*\*Reactive Forms\*\* עם ולידציות:



&nbsp; \* כל השדות חובה (`required`)

&nbsp; \* `firstName` / `lastName` – עד 50 תווים

&nbsp; \* `idNumber` / `className` – עד 20 תווים

&nbsp; \* ולידטור מותאם אישית לגיל:



&nbsp;   \* תאריך לידה לא יכול להיות בעתיד.

&nbsp;   \* הגיל חייב להיות בין 12–19.

\* לאחר שליחה מוצלחת:



&nbsp; \* נשלחת בקשה ל־API (`POST /api/students`)

&nbsp; \* ניווט חזרה לדף התלמידים



---



\### Routing



```ts

const routes: Routes = \[

&nbsp; { path: '', redirectTo: 'students', pathMatch: 'full' },

&nbsp; { path: 'students', component: StudentsPageComponent },

&nbsp; { path: 'students/add', component: AddStudentComponent }

];

```



---



\### מודלים (TypeScript)



```ts

// StudentDto

export interface StudentDto {

&nbsp; id: number;

&nbsp; firstName: string;

&nbsp; lastName: string;

&nbsp; idNumber: string;

&nbsp; className: string;

&nbsp; birthDate: string; // ISO

}



// CreateStudentDto

export interface CreateStudentDto {

&nbsp; firstName: string;

&nbsp; lastName: string;

&nbsp; idNumber: string;

&nbsp; className: string;

&nbsp; birthDate: string; // ISO

}



// PagedResult<T>

export interface PagedResult<T> {

&nbsp; items: T\[];

&nbsp; totalCount: number;

&nbsp; pageIndex: number;

&nbsp; pageSize: number;

}

```



---



\## 🚀 איך להריץ את המערכת מקומית



\### 1️⃣ Backend (server)



```bash

cd server

dotnet restore

dotnet run --project Students.Api

```



\* בסיס: `http://localhost:5000`

\* Swagger: `http://localhost:5000/swagger`



> הערה: אם קובץ `students.db` ישן גורם לבעיות סכימה, ניתן למחוק אותו – הוא ייווצר מחדש בהפעלה.



---



\### 2️⃣ Frontend (client)



```bash

cd client

npm install

npm start   # או: ng serve

```



\* אפליקציה: `http://localhost:4200`



---



\## 🔍 נקודות שהבודק יכול לראות בקלות



\### בצד שרת



\* ארכיטקטורה בשכבות (`Api / Services / Data`)

\* שימוש ב־DI בכל המקומות (Controller → Service → Repository)

\* ולידציות עסקיות + DataAnnotations

\* Middleware ללוג שגיאות לטבלה `ErrorLogs`

\* Swagger פעיל ונגיש



\### בצד לקוח



\* Standalone Components

\* SOC + SRP: חלוקה מסודרת לצורה של Container + Presentational

\* Service Layer לכל קריאות ה־HTTP

\* ניהול State עם BehaviorSubject ב־`StudentsStateService`

\* Reactive Forms עם ולידציות ו־Custom Validators

\* תקשורת Parent–Child עם `@Input()` / `@Output()`

\* RTL מלא וטקסטים בעברית



---



\## 📌 Git – איך דחפתי את שתי התיקיות לריפו



\*(להשלמה עבורך, אם תרצה להשאיר בבדיקה)\*



```bash

cd C:\\Project\\minhal\_hinuh   # התיקייה שיש בה client + server

git init

git add .

git commit -m "Initial commit - minhal full project (client + server)"

git branch -M main

git remote add origin https://github.com/eyalbmma/minhal.git

git push -u origin main

```



---



הקובץ הזה מוכן להדבקה כ־`README.md` בשורש הריפו.

אם תרצה – נוכל ליצור גם README קטן בתוך `client/` ו־`server/` שמפנים לקובץ הראשי.

מעולה, יש לך כבר תיעוד ממש טוב – אני מאחד הכל ל־README אחד מסודר שתוכל לשים בשורש הריפו (`minhal/README.md`) עבור שתי התיקיות: `client` ו־`server`.



---



````markdown

\# ניהול תלמידים – פרויקט Full-Stack (Angular 17 + ASP.NET Core 8)



הפרויקט \*\*minhal\*\* הוא מערכת ניהול תלמידים לדוגמה, המורכבת מ־:



\- 🔹 \*\*Backend\*\* – ASP.NET Core 8 Web API + EF Core + SQLite  

\- 🔹 \*\*Frontend\*\* – Angular 17 (Standalone Components), TypeScript  



מבנה הפרויקט:



```text

/minhal

├── client   # פרויקט Angular 17 (Front-End)

└── server   # פרויקט ASP.NET Core 8 (Back-End + DB + לוגים)

````



---



\## 🧱 טכנולוגיות עיקריות



\### צד שרת (server)



\* \*\*Runtime / TFM\*\*: `.NET 8` (`net8.0`)

\* \*\*שפה\*\*: C#

\* \*\*Web API\*\*: ASP.NET Core (פרויקט `Students.Api`)

\* \*\*ORM\*\*: Entity Framework Core (פרויקט `Students.Data`)

\* \*\*DB\*\*: SQLite – קובץ `students.db`, נוצר אוטומטית באמצעות `EnsureCreatedAsync()`

\* \*\*ארכיטקטורה\*\*: שלוש שכבות ברורות עם DI



&nbsp; \* `Students.Api` – HTTP, Controllers, Middleware

&nbsp; \* `Students.Services` – לוגיקה עסקית, DTOs, Services

&nbsp; \* `Students.Data` – Entities, DbContext, Repositories

\* \*\*Swagger UI\*\* לתיעוד ובדיקת ה־API

\* \*\*CORS\*\* מוגדר לטובת Angular ב־`http://localhost:4200`

\* \*\*Middleware מותאם אישית\*\*:



&nbsp; \* `ExceptionLoggingMiddleware` – לכידת חריגות, לוג ל־DB, החזרת 500 ללקוח



---



\### צד לקוח (client)



\* \*\*Framework\*\*: Angular 17

\* \*\*שפה\*\*: TypeScript

\* \*\*ספריות עיקריות\*\*:



&nbsp; \* `@angular/core`, `@angular/common`, `@angular/forms`, `@angular/router`

&nbsp; \* `rxjs` – Observables ו־Reactive Programming

&nbsp; \* `zone.js`

\* \*\*ארכיטקטורה\*\*:



&nbsp; \* Standalone Components (אין NgModules)

&nbsp; \* Separation of Concerns (SOC)

&nbsp; \* Single Responsibility Principle (SRP)

&nbsp; \* Service Layer לתקשורת עם ה־API וניהול state

&nbsp; \* שימוש ב־RxJS (BehaviorSubject, switchMap וכו׳)



---



\## 🏗️ ארכיטקטורה – צד שרת



\### מבנה לוגי (פתרון)



```text

server/

├── Students.Api        # Web API, Controllers, Middleware, Program.cs

├── Students.Services   # שירותים, DTOs, לוגיקה עסקית

└── Students.Data       # Entities, DbContext, Repositories

```



\### תפקידי שכבות (SRP / SOC)



\#### 1. Presentation / HTTP – `Students.Api`



\* \*\*קובץ כניסה\*\*: `Program.cs`



&nbsp; \* רישום DI לכל ה־Services

&nbsp; \* רישום DbContext (SQLite)

&nbsp; \* רישום CORS (AllowAngularClient)

&nbsp; \* רישום Swagger

&nbsp; \* Binding ל־`http://localhost:5000`

&nbsp; \* Seed ראשוני של נתוני תלמידים



\* \*\*Controllers\*\*:



&nbsp; \* `Controllers/StudentsController.cs`



&nbsp;   \* מטפל ב־HTTP (GET/POST עם QueryString)

&nbsp;   \* מקבל/מחזיר DTOs (`StudentDto`, `PagedResult<StudentDto>`)

&nbsp;   \* החזרת סטטוסים מתאימים (200 / 201 / 400)



\* \*\*Middleware\*\*:



&nbsp; \* `Middleware/ExceptionLoggingMiddleware.cs`



&nbsp;   \* לוכד כל חריגה לא מטופלת בצינור

&nbsp;   \* קורא ל־`IErrorLogService.LogExceptionAsync`

&nbsp;   \* מחזיר ללקוח JSON עם הודעת שגיאה כללית בעברית (`500`)



\#### 2. Application / Domain – `Students.Services`



\* \*\*DTOs\*\*:



&nbsp; \* `DTOs/CreateStudentDto.cs`

&nbsp; \* `DTOs/StudentDto.cs`

&nbsp; \* `DTOs/PagedResult.cs`

\* \*\*שירותים\*\*:



&nbsp; \* `Services/StudentService.cs`



&nbsp;   \* ולידציה עסקית:



&nbsp;     \* תאריך לידה לא עתידי

&nbsp;     \* גיל תלמיד בין 12 ל־19

&nbsp;     \* ייחודיות `IdNumber`

&nbsp;   \* מיפוי בין `Student` ל־`StudentDto`

&nbsp;   \* שימוש ב־Repository לגישה לנתונים

&nbsp; \* `Services/ErrorLogService.cs`



&nbsp;   \* בונה אובייקט `ErrorLog` מאירוע החריגה (Path, Method, Message, StackTrace, UserAgent, IP...)

&nbsp;   \* שומר רשומה לטבלת `ErrorLogs`

&nbsp;   \* עטוף ב־`try/catch` כדי שלא יפיל את זרימת הבקשה במקרה של כישלון לוגינג



\#### 3. Data / Persistence – `Students.Data`



\* \*\*Entities\*\*:



&nbsp; \* `Entities/Student.cs`

&nbsp; \* `Entities/ErrorLog.cs`

\* \*\*DbContext\*\*:



&nbsp; \* `ApplicationDbContext.cs`



&nbsp;   \* `DbSet<Student> Students`

&nbsp;   \* `DbSet<ErrorLog> ErrorLogs`

&nbsp;   \* קונפיגורציה (למשל אינדקס ייחודי על `IdNumber`)

\* \*\*Repositories\*\*:



&nbsp; \* `Repositories/IGenericRepository<T>` / `GenericRepository<T>`



&nbsp;   \* CRUD בסיסי, `SaveChangesAsync()` לכל פעולה

&nbsp; \* `Repositories/IStudentRepository` / `StudentRepository`



&nbsp;   \* לוגיקת:



&nbsp;     \* Paging (`pageIndex`, `pageSize`)

&nbsp;     \* Sorting (`sortColumn`, `sortDirection`)

&nbsp;     \* Filtering (`filterFirstName`)

&nbsp;   \* ממומש באמצעות LINQ על `IQueryable<Student>`



---



\### זרימת בקשה לדוגמה – POST /api/students



1\. לקוח שולח `POST http://localhost:5000/api/students` עם `CreateStudentDto` (JSON).

2\. `StudentsController.AddStudent`:



&nbsp;  \* בודק `ModelState` (DataAnnotations).

&nbsp;  \* קורא ל־`\_studentService.AddStudentAsync(dto)`.

3\. `StudentService.AddStudentAsync`:



&nbsp;  \* בודק תאריך לידה וגיל (12–19).

&nbsp;  \* בודק ייחודיות `IdNumber`.

&nbsp;  \* יוצר `Student` ושולח ל־`\_studentRepository.AddAsync(student)`.

4\. `StudentRepository.AddAsync`:



&nbsp;  \* מוסיף ל־DbContext.

&nbsp;  \* קורא `SaveChangesAsync()`.

5\. במקרה של `ArgumentException` (ולידציה עסקית):



&nbsp;  \* ה־Controller מחזיר `400 BadRequest` עם `{ message: "..." }` בעברית.

6\. במקרה של חריגה לא מטופלת אחרת:



&nbsp;  \* `ExceptionLoggingMiddleware` לוכד את החריגה.

&nbsp;  \* רושם רשומה ב־`ErrorLogs`.

&nbsp;  \* מחזיר ללקוח 500 עם הודעה כללית בעברית.



---



\### טבלאות ו־Seeding



\* הטבלאות `Students` ו־`ErrorLogs` נוצרות אוטומטית בעזרת `EnsureCreatedAsync()` ב־`Program.cs`.

\* אם אין רשומות ב־Students בעת עליית המערכת – מתווספים כ־20 תלמידים דמיוניים (שמות בעברית, כיתות, תעודות זהות, תאריכי לידה אקראיים בגילאים 12–18).



---



\### איך לבדוק מהר את צד השרת



```bash

cd server

dotnet restore

dotnet run --project Students.Api

```



בדיקות מהירות:



\* \*\*GET כללי\*\*

&nbsp; `GET http://localhost:5000/api/students`

&nbsp; מצופה: `PagedResult<StudentDto>` עם נתונים.



\* \*\*POST תקין\*\*

&nbsp; Body (JSON):



&nbsp; ```json

&nbsp; {

&nbsp;   "firstName": "Noam",

&nbsp;   "lastName": "Cohen",

&nbsp;   "idNumber": "ID9999",

&nbsp;   "className": "2A",

&nbsp;   "birthDate": "2009-05-01"

&nbsp; }

&nbsp; ```



&nbsp; מצופה: `201 Created` ו־StudentDto.



\* \*\*POST לא תקין – תאריך עתידי\*\*

&nbsp; מצופה: `400` עם הודעה: `"תאריך לידה לא יכול להיות בעתיד."`



\* \*\*POST לא תקין – גיל לא בטווח\*\*

&nbsp; מצופה: `400` עם הודעה: `"גיל תלמיד חייב להיות בין 12 ל-19 שנים."`



\* \*\*POST לא תקין – IdNumber כפול\*\*

&nbsp; מצופה: `400` עם הודעה: `"תעודת זהות קיימת כבר במערכת."`



\* \*\*חריגות כלליות\*\*

&nbsp; במקרה של תקלה לא מטופלת, לבדוק טבלת `ErrorLogs` בקובץ SQLite `students.db`.



---



\## 🏗️ ארכיטקטורה – צד לקוח



\### מבנה תיקיות (לוגי)



```text

client/src/app/

├── models/                          # מודלים/ממשקים (TypeScript Interfaces)

│   ├── student.model.ts             # StudentDto, CreateStudentDto

│   ├── pagination.model.ts          # PagedResult<T>

│   └── students-query.model.ts      # StudentsQueryState, SortDirection

│

├── services/                        # שירותים (Business Logic \& API)

│   ├── students-api.service.ts      # HTTP לתקשורת עם Backend

│   └── students-state.service.ts    # ניהול state עם BehaviorSubject

│

├── features/students/               # קומפוננטות תכונת "תלמידים"

│   ├── students-page.component.ts         # קומפוננטת Container ראשית

│   ├── students-filter.component.ts       # סינון לפי שם

│   ├── students-table.component.ts        # טבלת תלמידים + מיון

│   ├── students-pagination.component.ts   # עימוד

│   └── add-student.component.ts           # טופס הוספת תלמיד

│

├── app.component.ts                 # קומפוננטה ראשית של האפליקציה

└── app.routes.ts                    # הגדרות Routing

```



\### עקרונות תכנון



1\. \*\*Standalone Components\*\* – כל קומפוננטה מוגדרת כ־`standalone: true`.

2\. \*\*Separation of Concerns\*\* – הפרדה בין:



&nbsp;  \* קומפוננטות Container (לוגיקה + חיבור שירותים)

&nbsp;  \* קומפוננטות Presentational (טבלה, סינון, עימוד, טופס)

3\. \*\*Single Responsibility Principle\*\* – לכל קומפוננטה/שירות אחריות אחת ברורה.

4\. \*\*Service Layer Pattern\*\* – תקשורת עם ה־API דרך `StudentsApiService`; ניהול מצב דרך `StudentsStateService`.

5\. \*\*Reactive Programming\*\* – שימוש ב־RxJS (Observables, BehaviorSubject, switchMap).



---



\### ניהול State – `StudentsStateService`



השירות מנהל את מצב השאילתה (`StudentsQueryState`) באמצעות `BehaviorSubject`:



```ts

export interface StudentsQueryState {

&nbsp; pageIndex: number;

&nbsp; pageSize: number;

&nbsp; sortColumn: string;

&nbsp; sortDirection: 'asc' | 'desc';

&nbsp; filterFirstName: string;

}

```



\* `queryState$` – Observable שמייצג את המצב הנוכחי.

\* `updateQueryState(partialState)` – מעדכן חלק מהמצב.

\* כל שינוי במצב מפעיל קריאת API חדשה (באמצעות `switchMap` בקומפוננטה הראשית).



---



\### תקשורת עם Backend – `StudentsApiService`



\* Base URL: `http://localhost:5000/api`

\* Endpoints:



```ts

GET  /api/students

&nbsp; ?pageIndex=1

&nbsp; \&pageSize=10

&nbsp; \&sortColumn=firstName

&nbsp; \&sortDirection=asc

&nbsp; \&filterFirstName=...



POST /api/students

&nbsp; body: CreateStudentDto

```



הערה:

אין קריאות HTTP ישירות בקומפוננטות – כולן דרך השירות.



---



\### תקשורת בין קומפוננטות (Parent–Child)



דוגמה:



```html

<!-- StudentsPageComponent template -->



<app-students-filter

&nbsp; (filterChanged)="onFilterChanged($event)">

</app-students-filter>



<app-students-table

&nbsp; \[students]="students"

&nbsp; \[sortColumn]="sortColumn"

&nbsp; \[sortDirection]="sortDirection"

&nbsp; (sortChanged)="onSortChanged($event)">

</app-students-table>



<app-students-pagination

&nbsp; \[pageIndex]="pageIndex"

&nbsp; \[pageSize]="pageSize"

&nbsp; \[totalCount]="totalCount"

&nbsp; (pageChanged)="onPageChanged($event)">

</app-students-pagination>

```



\### זרימת מידע מלאה – דוגמת שינוי סינון



1\. משתמש מקליד טקסט בקומפוננטת `StudentsFilterComponent`.

2\. הקומפוננטה משגרת `filterChanged` עם הטקסט.

3\. `StudentsPageComponent.onFilterChanged(name)`:



&nbsp;  \* קורא ל־`studentsStateService.updateQueryState({ filterFirstName: name, pageIndex: 1 })`.

4\. `BehaviorSubject` מעדכן state חדש.

5\. `queryState$` משדר את המצב החדש.

6\. `StudentsPageComponent` מאזין ל־`queryState$` ומשתמש ב־`switchMap` כדי לקרוא ל־`StudentsApiService.getStudents(queryState)`.

7\. מגיע `PagedResult<StudentDto>` מהשרת.

8\. הקומפוננטה מעדכנת `students`, `totalCount`.

9\. הטבלה מתעדכנת בהתאם.



---



\### טופס הוספת תלמיד – `AddStudentComponent`



\* \*\*Reactive Forms\*\* עם ולידציות:



&nbsp; \* כל השדות חובה (`required`)

&nbsp; \* `firstName` / `lastName` – עד 50 תווים

&nbsp; \* `idNumber` / `className` – עד 20 תווים

&nbsp; \* ולידטור מותאם אישית לגיל:



&nbsp;   \* תאריך לידה לא יכול להיות בעתיד.

&nbsp;   \* הגיל חייב להיות בין 12–19.

\* לאחר שליחה מוצלחת:



&nbsp; \* נשלחת בקשה ל־API (`POST /api/students`)

&nbsp; \* ניווט חזרה לדף התלמידים



---



\### Routing



```ts

const routes: Routes = \[

&nbsp; { path: '', redirectTo: 'students', pathMatch: 'full' },

&nbsp; { path: 'students', component: StudentsPageComponent },

&nbsp; { path: 'students/add', component: AddStudentComponent }

];

```



---



\### מודלים (TypeScript)



```ts

// StudentDto

export interface StudentDto {

&nbsp; id: number;

&nbsp; firstName: string;

&nbsp; lastName: string;

&nbsp; idNumber: string;

&nbsp; className: string;

&nbsp; birthDate: string; // ISO

}



// CreateStudentDto

export interface CreateStudentDto {

&nbsp; firstName: string;

&nbsp; lastName: string;

&nbsp; idNumber: string;

&nbsp; className: string;

&nbsp; birthDate: string; // ISO

}



// PagedResult<T>

export interface PagedResult<T> {

&nbsp; items: T\[];

&nbsp; totalCount: number;

&nbsp; pageIndex: number;

&nbsp; pageSize: number;

}

```



---



\## 🚀 איך להריץ את המערכת מקומית



\### 1️⃣ Backend (server)



```bash

cd server

dotnet restore

dotnet run --project Students.Api

```



\* בסיס: `http://localhost:5000`

\* Swagger: `http://localhost:5000/swagger`



> הערה: אם קובץ `students.db` ישן גורם לבעיות סכימה, ניתן למחוק אותו – הוא ייווצר מחדש בהפעלה.



---



\### 2️⃣ Frontend (client)



```bash

cd client

npm install

npm start   # או: ng serve

```



\* אפליקציה: `http://localhost:4200`



---



\## 🔍 נקודות שהבודק יכול לראות בקלות



\### בצד שרת



\* ארכיטקטורה בשכבות (`Api / Services / Data`)

\* שימוש ב־DI בכל המקומות (Controller → Service → Repository)

\* ולידציות עסקיות + DataAnnotations

\* Middleware ללוג שגיאות לטבלה `ErrorLogs`

\* Swagger פעיל ונגיש



\### בצד לקוח



\* Standalone Components

\* SOC + SRP: חלוקה מסודרת לצורה של Container + Presentational

\* Service Layer לכל קריאות ה־HTTP

\* ניהול State עם BehaviorSubject ב־`StudentsStateService`

\* Reactive Forms עם ולידציות ו־Custom Validators

\* תקשורת Parent–Child עם `@Input()` / `@Output()`

\* RTL מלא וטקסטים בעברית



---





