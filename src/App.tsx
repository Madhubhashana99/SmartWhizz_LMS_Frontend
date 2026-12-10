import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './auth/AuthContext';
import { ProtectedRoute } from './auth/ProtectedRoute';

// Layouts
import { StaffLayout } from './components/layout/StaffLayout';
import { StudentLayout } from './components/layout/StudentLayout';
import { ParentLayout } from './components/layout/ParentLayout';

// Auth Pages
import { LoginPage } from './portals/auth/LoginPage';
import { RegisterPage } from './portals/auth/RegisterPage';
import { ForgotPasswordPage } from './portals/auth/ForgotPasswordPage';
import { PortalChooserPage } from './portals/auth/PortalChooserPage';

// Staff Portal Pages
import { StaffDashboardPage } from './portals/staff/StaffDashboardPage';
import { ClassesPage } from './portals/staff/ClassesPage';
import { ClassDetailPage } from './portals/staff/ClassDetailPage';
import { StudentsPage } from './portals/staff/StudentsPage';
import { AttendanceSheetPage } from './portals/staff/AttendanceSheetPage';
import { PaymentReviewPage } from './portals/staff/PaymentReviewPage';
import { QuizzesManagementPage } from './portals/staff/QuizzesManagementPage';
import { ExamsManagementPage } from './portals/staff/ExamsManagementPage';
import { DuesReportPage } from './portals/staff/DuesReportPage';
import { AuditLogsPage } from './portals/staff/AuditLogsPage';
import { SettingsPage } from './portals/staff/SettingsPage';

// Student Portal Pages
import { StudentHomePage } from './portals/student/StudentHomePage';
import { MyClassesPage } from './portals/student/MyClassesPage';
import { ClassContentPage } from './portals/student/ClassContentPage';
import { QuizPlayerPage } from './portals/student/QuizPlayerPage';
import { StudentFeesPage } from './portals/student/StudentFeesPage';
import { StudentResultsPage } from './portals/student/StudentResultsPage';
import { StudentAttendancePage } from './portals/student/StudentAttendancePage';
import { StudentMorePage } from './portals/student/StudentMorePage';

// Parent Portal Pages
import { ParentHomePage } from './portals/parent/ParentHomePage';
import { ParentAttendancePage } from './portals/parent/ParentAttendancePage';
import { ParentResultsPage } from './portals/parent/ParentResultsPage';
import { ParentFeesPage } from './portals/parent/ParentFeesPage';
import { ParentTimetablePage } from './portals/parent/ParentTimetablePage';
import { LinkChildPage } from './portals/parent/LinkChildPage';

const RootRedirect: React.FC = () => {
  const { user, loading, portals } = useAuth();

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (portals.length === 1) {
    return <Navigate to={`/${portals[0]}`} replace />;
  }

  return <Navigate to="/portals" replace />;
};

export const App: React.FC = () => {
  return (
    <Routes>
      {/* Root redirect */}
      <Route path="/" element={<RootRedirect />} />

      {/* Public / Auth routes */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route
        path="/portals"
        element={
          <ProtectedRoute>
            <PortalChooserPage />
          </ProtectedRoute>
        }
      />

      {/* Staff Portal */}
      <Route
        path="/staff"
        element={
          <ProtectedRoute allowedRoles={['Admin', 'Teacher']} portal="staff">
            <StaffLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<StaffDashboardPage />} />
        <Route path="classes" element={<ClassesPage />} />
        <Route path="classes/:id" element={<ClassDetailPage />} />
        <Route path="students" element={<StudentsPage />} />
        <Route path="attendance" element={<AttendanceSheetPage />} />
        <Route path="payments" element={<PaymentReviewPage />} />
        <Route path="quizzes" element={<QuizzesManagementPage />} />
        <Route path="exams" element={<ExamsManagementPage />} />
        <Route path="dues" element={<DuesReportPage />} />
        <Route path="audit" element={<AuditLogsPage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>

      {/* Student Portal */}
      <Route
        path="/student"
        element={
          <ProtectedRoute allowedRoles={['Student']} portal="student">
            <StudentLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<StudentHomePage />} />
        <Route path="classes" element={<MyClassesPage />} />
        <Route path="classes/:id" element={<ClassContentPage />} />
        <Route path="fees" element={<StudentFeesPage />} />
        <Route path="results" element={<StudentResultsPage />} />
        <Route path="attendance" element={<StudentAttendancePage />} />
        <Route path="more" element={<StudentMorePage />} />
      </Route>

      {/* Student Fullscreen Quiz Runner */}
      <Route
        path="/student/quiz/:id"
        element={
          <ProtectedRoute allowedRoles={['Student']} portal="student">
            <QuizPlayerPage />
          </ProtectedRoute>
        }
      />

      {/* Parent Portal */}
      <Route
        path="/parent"
        element={
          <ProtectedRoute allowedRoles={['Parent']} portal="parent">
            <ParentLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<ParentHomePage />} />
        <Route path="attendance" element={<ParentAttendancePage />} />
        <Route path="results" element={<ParentResultsPage />} />
        <Route path="fees" element={<ParentFeesPage />} />
        <Route path="timetable" element={<ParentTimetablePage />} />
        <Route path="link" element={<LinkChildPage />} />
      </Route>

      {/* 404 Catch-All */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};
