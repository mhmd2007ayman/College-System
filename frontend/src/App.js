import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import Login from './features/auth/pages/BodyLogin';
import GoogleCallback from './features/auth/pages/GoogleCallback';
import BodyPassword from './features/auth/pages/BodyPassword.jsx';
import ProfileSettings from './features/profile/ProfileSettings.jsx';
import Home from './features/home/Home.jsx';
import ClassRoom from './features/classroom/feed/ChatContainer.jsx';
import AddClass from './features/classroom/add-class/AddClass.jsx';
import ClassesPage from './features/classroom/list/ClassesPage.jsx';
import HomeStudents from './features/student/pages/HomeStudents.jsx';
import HomeTeacher from './features/teacher/pages/HomeTeacher.jsx';
import ExamsManagement from './features/exams/pages/Exams.jsx';
import StudentExamPage from './features/exams/components/Student/StudentExamPage.jsx';
import ExamResult from './features/exams/components/Student/ExamResultsPage.jsx';
import ExamResultsPage from './features/exams/components/ExamResults.jsx';
import EditExamPage from './features/exams/components/EditExamPage.jsx';
import CreateAssignment from './features/assignments/CreateAssignment';
import AssignmentView from './features/assignments/AssignmentView';
import StudentExamsList from './features/student/components/StudentExamsList';
import LibraryPage from './features/library/LibraryPage';
import ProtectedRoute from './shared/components/ProtectedRoute';
import RoleBasedRoute from './shared/components/RoleBasedRoute';
import Unauthorized from './features/auth/Unauthorized';
import PublicRoute from './shared/components/PublicRoute';
import Notification from './features/notifications/Notification.jsx';
import EditClassroom from './features/teacher/components/EditClassroom';
import ClassroomGuard from './shared/components/ClassroomGuard';
import NewsList from './features/news/NewsList';
import NewsDetails from './features/news/NewsDetails';
import AdminDashboard from './features/admin/AdminDashboard';
import AdminNewsList from './features/admin/AdminNewsList';
import NewsForm from './features/admin/NewsForm';
import AdminUserForm from './features/admin/AdminUserForms';
import AdminClassroomForm from './features/admin/AdminClassroomForm';
import { Toaster } from 'react-hot-toast';
import ClassroomMembers from './features/classroom/components/ClassroomMembers.jsx';
import Navbar from './shared/layout/Navbar';

function AppContent() {
  const location = useLocation();
  const hideNavbarPaths = ['/login', '/set-password', '/google-success', '/unauthorized'];
  const isAdminPath = location.pathname.startsWith('/admin');
  const showNavbar = !hideNavbarPaths.includes(location.pathname) && !isAdminPath;

  return (
    <>
      <Toaster position="top-center" reverseOrder={false} />
      {showNavbar && <Navbar />}
      <Routes>
        <Route element={<PublicRoute />}>
          <Route path="/login" element={<Login />} />
          <Route path="/set-password" element={<BodyPassword />} />
          <Route path="/google-success" element={<GoogleCallback />} />
          <Route path="/unauthorized" element={<Unauthorized />} />
        </Route>

        <Route element={<RoleBasedRoute allowedRoles={['admin']} />}>
          <Route path="/admin-dashboard" element={<AdminDashboard />} />
          <Route path="/admin/users/create" element={<AdminUserForm />} />
          <Route path="/admin/users/edit/:id" element={<AdminUserForm />} />
          <Route path="/admin/classrooms/create" element={<AdminClassroomForm />} />
          <Route path="/admin/classrooms/edit/:id" element={<AdminClassroomForm />} />
          <Route path="/admin/news" element={<AdminNewsList />} />
          <Route path="/admin/news/create" element={<NewsForm />} />
          <Route path="/admin/news/edit/:id" element={<NewsForm />} />
        </Route>

        <Route path="/news" element={<NewsList />} />
        <Route path="/news/:slug" element={<NewsDetails />} />

        {/* أي مستخدم مسجّل (الدكتور يفتح نتيجة محاولة من هنا كمان) */}
        <Route element={<ProtectedRoute />}>
          <Route path="/" element={<Home />} />
          <Route path="/home" element={<Home />} />
          <Route path="/profile" element={<ProfileSettings />} />
          <Route path="/myClass" element={<ClassesPage />} />
          <Route path="/notification" element={<Notification />} />
          <Route path="/exam-result/:attemptId" element={<ExamResult />} />
        </Route>

        {/* الدكتور */}
        <Route element={<RoleBasedRoute allowedRoles={['doctor']} />}>
          <Route path="/Doctor" element={<HomeTeacher />} />
          <Route path="/Exams" element={<ExamsManagement />} />
          <Route path="/AddClass" element={<AddClass />} />
          <Route path="/create-assignment" element={<CreateAssignment />} />
          <Route path="/edit-classroom/:id" element={<EditClassroom />} />
          <Route path="/classroom/:id/members" element={<ClassroomMembers />} />
          <Route path="/exam-results/:id" element={<ExamResultsPage />} />
          <Route path="/edit-exam/:id" element={<EditExamPage />} />
          <Route path="/library" element={<LibraryPage />} />
        </Route>

        {/* الطالب */}
        <Route element={<RoleBasedRoute allowedRoles={['student']} />}>
          <Route path="/Student" element={<HomeStudents />} />
          <Route path="/Exam/:code" element={<StudentExamPage />} />
          <Route path="/exam-session/:publicationId" element={<StudentExamPage />} />
          <Route path="/assignment/:id" element={<AssignmentView />} />
          <Route path="/my-exams" element={<StudentExamsList />} />
        </Route>

        <Route element={<ClassroomGuard />}>
          <Route path="/classroom/:id" element={<ClassRoom />} />
        </Route>
      </Routes>
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;