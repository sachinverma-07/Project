import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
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
import { ExplorePage } from './pages/opportunities/ExplorePage';
import { OpportunityDetailPage } from './pages/opportunities/OpportunityDetailPage';
import { AdminOpportunitiesPage } from './pages/admin/AdminOpportunitiesPage';
import { ModuleShellPage } from './pages/ModuleShellPage';

export function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />

            {/* Student Routes */}
            <Route
              path="/onboarding"
              element={
                <ProtectedRoute>
                  <OnboardingPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute requireOnboarding>
                  <DashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <ProfilePage />
                </ProtectedRoute>
              }
            />
            <Route path="/explore" element={<ExplorePage />} />
            <Route path="/opportunities/:id" element={<OpportunityDetailPage />} />
            <Route path="/eligibility" element={<ProtectedRoute requireOnboarding><EligibilityCheckerPage /></ProtectedRoute>} />
            <Route path="/matching" element={<ProtectedRoute requireOnboarding><MatchingResultsPage /></ProtectedRoute>} />
            <Route path="/applications" element={<ProtectedRoute requireOnboarding><ModuleShellPage title="Applications" moduleNumber={6} /></ProtectedRoute>} />
            <Route path="/deadlines" element={<ProtectedRoute requireOnboarding><ModuleShellPage title="Deadlines" moduleNumber={6} /></ProtectedRoute>} />
            <Route path="/documents" element={<ProtectedRoute requireOnboarding><ModuleShellPage title="Documents" moduleNumber={6} /></ProtectedRoute>} />
            <Route path="/skill-gaps" element={<ProtectedRoute requireOnboarding><ModuleShellPage title="Skill Gap Analysis" moduleNumber={7} /></ProtectedRoute>} />
            <Route path="/roadmap" element={<ProtectedRoute requireOnboarding><ModuleShellPage title="30-Day Roadmap" moduleNumber={7} /></ProtectedRoute>} />
            <Route path="/ai-chatbot" element={<ProtectedRoute requireOnboarding><ModuleShellPage title="AI Chatbot" moduleNumber={8} /></ProtectedRoute>} />
            <Route path="/mentors" element={<ProtectedRoute requireOnboarding><ModuleShellPage title="Mentor Connect" moduleNumber={9} /></ProtectedRoute>} />
            <Route path="/notifications" element={<ProtectedRoute requireOnboarding><ModuleShellPage title="Notifications" moduleNumber={9} /></ProtectedRoute>} />
            <Route path="/saved" element={<ProtectedRoute requireOnboarding><SavedOpportunitiesPage /></ProtectedRoute>} />

            {/* Admin Routes */}
            <Route path="/admin" element={<ProtectedRoute allowedRoles={['admin']}><ModuleShellPage title="Admin Dashboard" moduleNumber={10} mode="admin" /></ProtectedRoute>} />
            <Route path="/admin/opportunities" element={<ProtectedRoute allowedRoles={['admin']}><AdminOpportunitiesPage /></ProtectedRoute>} />
            <Route path="/admin/verification" element={<ProtectedRoute allowedRoles={['admin']}><ModuleShellPage title="Verification Queue" moduleNumber={10} mode="admin" /></ProtectedRoute>} />
            <Route path="/admin/students" element={<ProtectedRoute allowedRoles={['admin']}><ModuleShellPage title="Student Management" moduleNumber={10} mode="admin" /></ProtectedRoute>} />
            <Route path="/admin/mentors" element={<ProtectedRoute allowedRoles={['admin']}><ModuleShellPage title="Mentor Management" moduleNumber={10} mode="admin" /></ProtectedRoute>} />
            <Route path="/admin/analytics" element={<ProtectedRoute allowedRoles={['admin']}><ModuleShellPage title="Admin Analytics" moduleNumber={10} mode="admin" /></ProtectedRoute>} />
            <Route path="/admin/reports" element={<ProtectedRoute allowedRoles={['admin']}><ModuleShellPage title="Reported Listings" moduleNumber={10} mode="admin" /></ProtectedRoute>} />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
