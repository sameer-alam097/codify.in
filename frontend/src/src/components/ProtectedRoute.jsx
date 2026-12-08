import { Navigate } from 'react-router-dom'

// Simple route guard: checks localStorage for token + role
// allowedRole = "ADMIN" ya "USER" — jo bhi is route ko allowed hai
function ProtectedRoute({ children, allowedRole }) {
  const token = localStorage.getItem('token')
  const role = localStorage.getItem('role')

  // Login hi nahi kiya -> login page pe bhejo
  if (!token) {
    return <Navigate to="/login" replace />
  }

  // Login hai lekin galat role se access kar raha hai (e.g. USER trying /admin)
  if (allowedRole && role !== allowedRole) {
    return <Navigate to="/login" replace />
  }

  return children
}

export default ProtectedRoute
