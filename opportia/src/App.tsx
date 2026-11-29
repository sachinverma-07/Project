import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';
import { OnboardingPage } from './pages/student/OnboardingPage';
import { DashboardPage } from './pages/student/DashboardPage';
import { ProfilePage } from './pages/student/ProfilePage';
import { SavedOpportunitiesPage } from './pages/student/SavedOpportunitiesPage';
import { EligibilityCheckerPage } from './pages/student/EligibilityCheckerPage';
import { MatchingResultsPage } from './pages/student/MatchingResultsPage';
import { ApplicationsPage } from './pages/student/ApplicationsPage';
import { DeadlinesPage } from './pages/student/DeadlinesPage';
import { DocumentsPage } from './pages/student/DocumentsPage';
import { SkillGapPage } from './pages/student/SkillGapPage';
import { RoadmapPage } from './pages/student/RoadmapPage';
import { AIChatbotPage } from './pages/student/AIChatbotPage';
import { MentorsPage } from './pages/student/MentorsPage';
import { NotificationsPage } from './pages/student/NotificationsPage';
import { ExplorePage } from './pages/opportunities/ExplorePage';
import { OpportunityDetailPage } from './pages/opportunities/OpportunityDetailPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminOpportunitiesPage } from './pages/admin/AdminOpportunitiesPage';
import { VerificationQueuePage } from './pages/admin/VerificationQueuePage';
import { AdminStudentsPage } from './pages/admin/AdminStudentsPage';
import { AdminMentorsPage } from './pages/admin/AdminMentorsPage';
import { AdminAnalyticsPage } from './pages/admin/AdminAnalyticsPage';
import { AdminReportsPage } from './pages/admin/AdminReportsPage';
import { AdminApplicationsPage } from './pages/admin/AdminApplicationsPage';
import { AdminMessagesPage } from './pages/admin/AdminMessagesPage';
import { AdminBroadcastPage } from './pages/admin/AdminBroadcastPage';
import { AdminAuditPage } from './pages/admin/AdminAuditPage';
import { EmployerDashboardPage } from './pages/employer/EmployerDashboardPage';
import { EmployerOpportunitiesPage } from './pages/employer/EmployerOpportunitiesPage';
import { EmployerApplicationsPage } from './pages/employer/EmployerApplicationsPage';
import { EmployerProfilePage } from './pages/employer/EmployerProfilePage';

export function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/explore" element={<ExplorePage />} />
            <Route path="/opportunities/:id" element={<OpportunityDetailPage />} />

            {/* Student Routes */}
            <Route path="/profile/setup" element={<ProtectedRoute allowedRoles={['student']}><OnboardingPage /></ProtectedRoute>} />
            <Route path="/onboarding" element={<ProtectedRoute allowedRoles={['student']}><OnboardingPage /></ProtectedRoute>} />
            <Route path="/dashboard" element={<ProtectedRoute allowedRoles={['student']} requireOnboarding><DashboardPage /></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute allowedRoles={['student']}><ProfilePage /></ProtectedRoute>} />
            <Route path="/eligibility" element={<ProtectedRoute allowedRoles={['student']} requireOnboarding><EligibilityCheckerPage /></ProtectedRoute>} />
            <Route path="/matching" element={<ProtectedRoute allowedRoles={['student']} requireOnboarding><MatchingResultsPage /></ProtectedRoute>} />
            <Route path="/applications" element={<ProtectedRoute allowedRoles={['student']} requireOnboarding><ApplicationsPage /></ProtectedRoute>} />
            <Route path="/deadlines" element={<ProtectedRoute allowedRoles={['student']} requireOnboarding><DeadlinesPage /></ProtectedRoute>} />
            <Route path="/documents" element={<ProtectedRoute allowedRoles={['student']} requireOnboarding><DocumentsPage /></ProtectedRoute>} />
            <Route path="/skill-gaps" element={<ProtectedRoute allowedRoles={['student']} requireOnboarding><SkillGapPage /></ProtectedRoute>} />
            <Route path="/roadmap" element={<ProtectedRoute allowedRoles={['student']} requireOnboarding><RoadmapPage /></ProtectedRoute>} />
            <Route path="/ai-chatbot" element={<ProtectedRoute allowedRoles={['student']} requireOnboarding><AIChatbotPage /></ProtectedRoute>} />
            <Route path="/mentors" element={<ProtectedRoute allowedRoles={['student']} requireOnboarding><MentorsPage /></ProtectedRoute>} />
            <Route path="/notifications" element={<ProtectedRoute allowedRoles={['student', 'employer']}><NotificationsPage /></ProtectedRoute>} />
            <Route path="/saved" element={<ProtectedRoute allowedRoles={['student']} requireOnboarding><SavedOpportunitiesPage /></ProtectedRoute>} />

            {/* Employer Routes */}
            <Route path="/employer" element={<ProtectedRoute allowedRoles={['employer']}><EmployerDashboardPage /></ProtectedRoute>} />
            <Route path="/employer/opportunities" element={<ProtectedRoute allowedRoles={['employer']}><EmployerOpportunitiesPage /></ProtectedRoute>} />
            <Route path="/employer/applications" element={<ProtectedRoute allowedRoles={['employer']}><EmployerApplicationsPage /></ProtectedRoute>} />
            <Route path="/employer/profile" element={<ProtectedRoute allowedRoles={['employer']}><EmployerProfilePage /></ProtectedRoute>} />

            {/* Admin Routes */}
            <Route path="/admin" element={<ProtectedRoute allowedRoles={['admin']}><AdminDashboardPage /></ProtectedRoute>} />
            <Route path="/admin/opportunities" element={<ProtectedRoute allowedRoles={['admin']}><AdminOpportunitiesPage /></ProtectedRoute>} />
            <Route path="/admin/verification" element={<ProtectedRoute allowedRoles={['admin']}><VerificationQueuePage /></ProtectedRoute>} />
            <Route path="/admin/students" element={<ProtectedRoute allowedRoles={['admin']}><AdminStudentsPage /></ProtectedRoute>} />
            <Route path="/admin/applications" element={<ProtectedRoute allowedRoles={['admin']}><AdminApplicationsPage /></ProtectedRoute>} />
            <Route path="/admin/messages" element={<ProtectedRoute allowedRoles={['admin']}><AdminMessagesPage /></ProtectedRoute>} />
            <Route path="/admin/notifications" element={<ProtectedRoute allowedRoles={['admin']}><AdminBroadcastPage /></ProtectedRoute>} />
            <Route path="/admin/audit" element={<ProtectedRoute allowedRoles={['admin']}><AdminAuditPage /></ProtectedRoute>} />
            <Route path="/admin/mentors" element={<ProtectedRoute allowedRoles={['admin']}><AdminMentorsPage /></ProtectedRoute>} />
            <Route path="/admin/analytics" element={<ProtectedRoute allowedRoles={['admin']}><AdminAnalyticsPage /></ProtectedRoute>} />
            <Route path="/admin/reports" element={<ProtectedRoute allowedRoles={['admin']}><AdminReportsPage /></ProtectedRoute>} />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

export default App;
