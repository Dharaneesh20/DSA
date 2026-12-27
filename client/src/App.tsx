import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/Navbar';
import { ProtectedRoute } from './components/ProtectedRoute';
import { BackgroundPixelStars } from './components/ui/background-pixel-stars';
import { AuthProvider } from './context/AuthContext';
import { ArraysCurriculumPage } from './pages/ArraysCurriculumPage';
import { ConnectionDashboard } from './pages/ConnectionDashboard';
import { CurriculumCatalogPage } from './pages/CurriculumCatalogPage';
import { DashboardPage } from './pages/DashboardPage';
import { LandingPage } from './pages/LandingPage';
import { LearningProfilePage } from './pages/LearningProfilePage';
import { LessonPage } from './pages/LessonPage';
import { LoginPage } from './pages/LoginPage';
import { PlaygroundPage } from './pages/PlaygroundPage';
import { PracticePage } from './pages/PracticePage';
import { RegisterPage } from './pages/RegisterPage';
import { TutorPage } from './pages/TutorPage';

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <BackgroundPixelStars />
        <AppShell>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <DashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/tutor"
              element={
                <ProtectedRoute>
                  <TutorPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/learn"
              element={
                <ProtectedRoute>
                  <CurriculumCatalogPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/learn/:topicSlug"
              element={
                <ProtectedRoute>
                  <ArraysCurriculumPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/learn/:topicSlug/:lessonSlug"
              element={
                <ProtectedRoute>
                  <LessonPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/practice"
              element={
                <ProtectedRoute>
                  <PracticePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/playground"
              element={
                <ProtectedRoute>
                  <PlaygroundPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <LearningProfilePage />
                </ProtectedRoute>
              }
            />
            <Route path="/status" element={<ConnectionDashboard />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AppShell>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
