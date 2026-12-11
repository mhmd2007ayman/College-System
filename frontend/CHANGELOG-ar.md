# إعادة تنظيم المشروع + مراجعة الفورمات على الباك اند الجديد

التاريخ: 3 ديسمبر 2026

---

## 1) التنظيم الجديد — كل حاجة بقت في مكانها

قبل كده كان كل حاجة مركونة في `src/Pages` و `src/PagesSections` و `src/Styles`. دلوقتي المشروع مقسوم بالميزة (feature-based)، يعني لو عايز تعدّل حاجة في الفصول هتلاقي كل ملفاتها في فولدر واحد.

```
src/
├── api/            كل الكلام اللي بيكلم السيرفر
│   ├── axios.js        نسخة axios واحدة + interceptor التوكن
│   ├── errors.js       getApiError() لرسائل الأخطاء
│   └── services/       دوال جاهزة لكل دومين: auth, classrooms,
│                       assignments, library, files, student
├── config/
│   ├── env.js          API_URL / BASE_URL / storageUrl() — مفيش localhost متكرر في الكود
│   └── links.js        روابط السوشيال
├── context/        AuthContextUser, SwitchBody, Password, LoginByGoogle
├── features/       كل ميزة في فولدر
│   ├── auth/           modals/ + pages/ (Login, Sign, ResetPassword, GoogleCallback...)
│   ├── classroom/      add-class/ , components/ , feed/ , list/
│   ├── assignments/    CreateAssignment, PublishAssignmentForm, AssignmentList,
│   │                   AssignmentsManager, SubmissionsList, AssignmentView
│   ├── exams/          components/ + pages/  (زي ما هي، شوف بند 4)
│   ├── library/        LibraryPage.jsx  ← الصفحة الجديدة
│   ├── student/        components/ + pages/ (HomeStudents)
│   ├── teacher/        components/ + pages/ (HomeTeacher)
│   ├── admin/          صفحات الأدمن
│   ├── news/ , notifications/ , profile/ , home/
├── shared/         حاجات مشتركة بين أكتر من ميزة
│   ├── layout/Navbar
│   ├── components/  ProtectedRoute, PublicRoute, RoleBasedRoute, ClassroomGuard
│   ├── ui/AlertModal
│   ├── hooks/useNotifications
│   └── utils/languageDetector
├── assets/         الصور واللوجوهات
└── styles/         نفس ملفات الـ CSS بس متجمعة في مكان واحد
```

### خريطة النقل (من → إلى)

| قبل | بعد |
|---|---|
| `Pages/AddClass/*` | `features/classroom/add-class/` |
| `Pages/ChatClass/*` | `features/classroom/feed/` |
| `Pages/Classes/*` | `features/classroom/list/` |
| `PagesSections/ClassRoom/*` | `features/classroom/components/` |
| `Pages/Assignment/*` | `features/assignments/` |
| `PagesSections/Exams/*` | `features/exams/components/` |
| `Pages/Exams/Exams.jsx` | `features/exams/pages/` |
| `Pages/HomeTeacher/*` + `PagesSections/HomeTeacher/*` | `features/teacher/` |
| `Pages/HomeStudent/*` + `PagesSections/HomeStudent/*` | `features/student/` |
| `PagesSections/HomeSections/*` | `features/home/sections/` |
| `modal/*` , `auth/*` | `features/auth/modals/` , `features/auth/pages/` |
| `Pages/Admin/*` | `features/admin/` |
| `ProfileSettings/*` | `features/profile/` |
| `Pages/News/*` , `Pages/Notification/*` | `features/news/` , `features/notifications/` |
| `components/*` (routes) | `shared/components/` |
| `Navbar/` , `hooks/` , `language/` | `shared/layout/` , `shared/hooks/` , `shared/utils/` |
| `Styles/*` | `styles/*` |
| `api/axios.js` , `links/` | `api/axios.js` , `config/` |

كل الـ imports اتظبطت على المسارات الجديدة، والمشروع بيـ build من غير أخطاء.

كمان اتشال الكود المعلّق (commented-out) اللي كان مكرر جوه الملفات، والملفات الميتة اللي مش مستخدمة اتنقلت لفولدر `_archive/` (مش بتتبني، امسحه لو مش محتاجه).

---

## 2) إعدادات البيئة

مفيش `localhost` مكتوب في الكود خلاص. كل حاجة من `.env`:

```
REACT_APP_API_URL=http://localhost:8000/api
REACT_APP_PUSHER_APP_KEY=...
REACT_APP_PUSHER_APP_CLUSTER=...
```

`src/config/env.js` بيقرأ منهم، ولو مش موجودين بيرجع لـ localhost. على السيرفر غيّر `REACT_APP_API_URL` بس.

---

## 3) الفورمات اللي اتصححت على الـ API الجديد

### تسجيل الدخول والحساب
- `/auth/me` بقى بيرجع `{ user }` مش `{ success, data }` — اتصلح في `StudentHeader` و `GoogleCallback` و `AuthContext`.
- أي حاجة كانت بتقرأ `res.data.success` اتشالت (الباك اند مابقاش بيرجّع الـ wrapper ده).
- الأخطاء بقت تظهر من `errors` مش من `message` لوحدها (`getApiError`).
- تغيير كلمة السر: بعد النجاح بيتعمله logout ويروح `/login` (التوكن بيتمسح من السيرفر).

### الفصول
- **إنشاء فصل**: بقى JSON عادي `POST /classrooms` (title, description, section, subject, level, semester). بعدها `PATCH /classrooms/{id}/settings` لـ `add_comments` و `add_contents`، وبعدها `POST /classrooms/{id}/members` واحد واحد. الإيميلات و`max_students` و`image` اتشالوا لأن الباك اند مش بيقبلهم.
- **تعديل فصل**: `PUT /classrooms/{id}` (كان `POST` + `_method=PUT`) + `PATCH` للإعدادات، وبيتحقق من `can_manage` الأول. رفع صورة الفصل اتشال.
- إعدادات الفصل بقت `add_comments` و `add_contents` بس.
- `ClassroomMembers` / `ClassroomGuard` / `ClassroomCard` / `JoinClassroomModal` / `ClassesPage` اتظبطوا على نفس الشكل الجديد.

### المنشورات (feed)
- النشر: `POST /classrooms/{id}/contents` بـ `content` (حد 5000 حرف، 20MB). الـ type selector ورفع الصور اتشالوا.
- القائمة بقت بتقرأ الـ paginator (`data`).
- الملف المرفق بيظهر بـ `file.original_name` وبيتحمّل من `file.url` عبر blob.
- صلاحيات النشر/التعليق من `can_manage` و `can_contribute`.

### الواجبات
- `CreateAssignment` بقى: يا إما تختار ملف من المكتبة (`file_id`) يا إما ترفع ملف — مش الاتنين مع بعض. `POST /manager/assignments` بعدها `POST /manager/assignments/{id}/publish` بالـ `due_date` و `max_grade`.
- شاشة النشر الجديدة: `PublishAssignmentForm.jsx`.
- `AssignmentView` بقى بيفتح بـ id الـ publication (`/assignment/:id`) مش بالـ code.
- التسليم: 50MB و pdf/doc/docx/zip/jpg/jpeg/png (كان 20MB وبيقبل gif).
- الدرجة بتتقفل على `max_grade` بتاع الـ publication مش 100.

### المكتبة — الصفحة الجديدة
- `features/library/LibraryPage.jsx` على مسار `/library`، وموجودة كـ tab "المكتبة" في `HomeTeacher` و `NavLinks`.
- بنفس شكل الـ accordion اللي بعته: `<details className="accordion">` / `accordion-item` / `accordion-header` / `accordion-icon` / `accordion-body` + سهم SVG inline.
- شغالة nested: مادة → ترم → وحدة → ملفات، مع رفع ملف (progress bar)، تعديل، وحذف.
- الـ CSS في `styles/Library/Library.css`.

---

## 4) حاجات لسه محتاجة شغل في الباك اند (مش من ناحية الفرونت)

1. **الامتحانات**: الفرونت لسه على المسارات القديمة (`/quizzes`, `/quiz-answers`, `/student/exams`, `/upload-question-image`) والـ API الجديد فيه `/manager/exams`, `/manager/exams/{id}/publish`, `/exams/join`, `/classroom-exams/{id}/start`, `/attempts/{id}/answers|submit|result|events`. وكمان **مفيش endpoint لإضافة سؤال** ولا تصحيح للمقالي، فالامتحان مش هيشتغل من الأول للآخر غير لما دول يتضافوا.
2. **المكتبة**: `GET /manager/tree` بيرجع `units_count` بس من غير قائمة الوحدات، فالصفحة بتستنتج الوحدات من ملفات المكتبة. الحل الأنضف: eager load لـ `semesters.units` في الـ tree.
3. **الأدمن / الأخبار / الإشعارات / التعليقات**: مفيش لهم routes في الباك اند الجديد (`/admin/*`, `/news`, `/notifications`). الصفحات موجودة وبتشتغل على القديم لحد ما الـ endpoints تتضاف.
4. `GET /classrooms/{id}/exams` بيرجّع `access_code` للطالب — الأفضل يتشال من الريسبونس بتاع الطالب.

---

## 5) إزاي تشغّل المشروع

```bash
npm install          # أول مرة بس
npm start            # dev على http://localhost:3000
npm run build        # نسخة الإنتاج في فولدر build/
```

- الـ `.env` موجود في الروت، عدّل `REACT_APP_API_URL` لو الباك اند على بورت تاني.
- الـ build اتجرب ونجح (warnings بس، مفيش أخطاء).
- لو هترفع على استضافة، ارفع محتويات `build/` بس.
