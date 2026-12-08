import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { GoogleOAuthProvider } from '@react-oauth/google'
import LandingPage from './pages/LandingPage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import ForgotPasswordPage from './pages/ForgotPasswordPage.jsx'
import SignupPage from './pages/SignupPage.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'

import AdminLayout from './layouts/AdminLayout.jsx'

import AdminHome from './pages/admin/AdminHome.jsx'
import AdminProblems from './pages/admin/AdminProblems.jsx'
import AdminUsers from './pages/admin/AdminUsers.jsx'
import AdminAdmins from './pages/admin/AdminAdmins.jsx'
import AdminSubmissions from './pages/admin/AdminSubmissions.jsx'
import AdminLeaderboard from './pages/admin/AdminLeaderboard.jsx'
import AdminContests from './pages/admin/AdminContests.jsx'
import BulkAddProblemsPage from './pages/admin/BulkAddProblemsPage.jsx'
import AdminPageControlPage from './pages/admin/AdminPageControlPage.jsx'
import AdminAvatarsPage from './pages/admin/AdminAvatarsPage.jsx'
import AdminSupport from './pages/admin/AdminSupport.jsx'

import UserLayout from './layouts/UserLayout.jsx'
import FullScreenLayout from './layouts/FullScreenLayout.jsx'

import UserDashboard from './pages/user/UserDashboard.jsx'
import UserProblems from './pages/user/UserProblems.jsx'
import UserProblemDetail from './pages/user/UserProblemDetail.jsx'
import UserSubmissions from './pages/user/UserSubmissions.jsx'
import UserLeaderboard from './pages/user/UserLeaderboard.jsx'
import UserProfile from './pages/user/UserProfile.jsx'
import UserSettings from './pages/user/UserSettings.jsx'
import UserCertificates from './pages/user/UserCertificates.jsx'
import UserContests from './pages/user/UserContests.jsx'
import RoomsHub from './pages/user/RoomsHub.jsx'
import RoomLobby from './pages/user/RoomLobby.jsx'
import ExamRoom from './pages/user/ExamRoom.jsx'
import ContestRoom from './pages/user/ContestRoom.jsx'
import RoomLeaderboard from './pages/user/RoomLeaderboard.jsx'
import SupportCenter from './pages/user/SupportCenter.jsx'

function App() {
  useEffect(() => {
    if (localStorage.getItem('theme') !== 'dark') {
      document.body.classList.add('light-mode')
    }
  }, [])

  return (
    <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
    <BrowserRouter>
      <Routes>

        <Route path="/" element={<LandingPage />} />

        <Route path="/login" element={<LoginPage />} />

        <Route path="/forgot-password" element={<ForgotPasswordPage />} />

        <Route path="/signup" element={<SignupPage />} />

        <Route path="/admin" element={
          <ProtectedRoute allowedRole="ADMIN">
            <AdminLayout />
          </ProtectedRoute>
        }>
          <Route index element={<AdminHome />} />
          <Route path="problems" element={<AdminProblems />} />
          <Route path="bulk-add" element={<BulkAddProblemsPage />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="admins" element={<AdminAdmins />} />
          <Route path="submissions" element={<AdminSubmissions />} />
          <Route path="leaderboard" element={<AdminLeaderboard />} />
          <Route path="contests" element={<AdminContests />} />
          <Route path="page-control" element={<AdminPageControlPage />} />
          <Route path="avatars" element={<AdminAvatarsPage />} />
          <Route path="support" element={<AdminSupport />} />
        </Route>

        <Route path="/user" element={
          <ProtectedRoute allowedRole="USER">
            <UserLayout />
          </ProtectedRoute>
        }>
          <Route index element={<UserDashboard />} />
          <Route path="problems" element={<UserProblems />} />
          <Route path="submissions" element={<UserSubmissions />} />
          <Route path="leaderboard" element={<UserLeaderboard />} />
          <Route path="certificates" element={<UserCertificates />} />
          <Route path="contests" element={<UserContests />} />
          <Route path="rooms" element={<RoomsHub />} />
          <Route path="rooms/:roomId" element={<RoomLobby />} />
          <Route path="profile" element={<UserProfile />} />
          <Route path="support" element={<SupportCenter />} />
          <Route path="settings" element={<UserSettings />} />
        </Route>

        {/* Full-screen workspaces: no sidebar/header */}
        <Route element={<FullScreenLayout />}>
          <Route path="/user/problems/:id" element={
            <ProtectedRoute allowedRole="USER">
              <UserProblemDetail />
            </ProtectedRoute>
          } />

          <Route path="/user/rooms/:roomId/exam" element={
            <ProtectedRoute allowedRole="USER">
              <ExamRoom />
            </ProtectedRoute>
          } />

          <Route path="/user/contests/:contestId/room" element={
            <ProtectedRoute allowedRole="USER">
              <ContestRoom />
            </ProtectedRoute>
          } />


          <Route path="/leaderboard/:roomId" element={
            <ProtectedRoute allowedRole="USER">
              <RoomLeaderboard />
            </ProtectedRoute>
          } />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />

      </Routes>
    </BrowserRouter>
    </GoogleOAuthProvider>
  )
}

export default App
