import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import LandingPage from './pages/LandingPage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import SignupPage from './pages/SignupPage.jsx'

import AdminLayout from './layouts/AdminLayout.jsx'

import AdminHome from './pages/admin/AdminHome.jsx'
import AdminProblems from './pages/admin/AdminProblems.jsx'
import AdminUsers from './pages/admin/AdminUsers.jsx'
import AdminSubmissions from './pages/admin/AdminSubmissions.jsx'

import UserLayout from './layouts/UserLayout.jsx'

import UserDashboard from './pages/user/UserDashboard.jsx'

function App() {
  return (
    <BrowserRouter>
      <Routes>

        <Route path="/" element={<LandingPage />} />

        <Route path="/login" element={<LoginPage />} />

        <Route path="/signup" element={<SignupPage />} />

        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminHome />} />
          <Route path="problems" element={<AdminProblems />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="submissions" element={<AdminSubmissions />} />
        </Route>

        <Route path="/user" element={<UserLayout />}>
          <Route index element={<UserDashboard />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />

      </Routes>
    </BrowserRouter>
  )
}

export default App
