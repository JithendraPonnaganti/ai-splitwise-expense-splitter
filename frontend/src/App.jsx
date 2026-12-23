import { Routes, Route, Navigate } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'
import ProtectedRoute from './routes/ProtectedRoute'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Groups from './pages/Groups'
import GroupForm from './pages/GroupForm'
import GroupDetail from './pages/GroupDetail'
import AddExpense from './pages/AddExpense'
import TransactionHistory from './pages/TransactionHistory'

const P = (el) => <ProtectedRoute>{el}</ProtectedRoute>

export default function App() {
  return (
    <>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={P(<Dashboard />)} />
        <Route path="/groups" element={P(<Groups />)} />
        <Route path="/groups/new" element={P(<GroupForm />)} />
        <Route path="/groups/:id" element={P(<GroupDetail />)} />
        <Route path="/groups/:id/add-expense" element={P(<AddExpense />)} />
        <Route path="/history" element={P(<TransactionHistory />)} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
      <ToastContainer position="top-right" autoClose={2500} />
    </>
  )
}
