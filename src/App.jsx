import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import Register from './pages/Register'
import Home from './pages/public/Home'
import AdminDashboard from './pages/admin/Dashboard'
import HelperDashboard from './pages/helper/Dashboard'
import Chickens from './pages/admin/Chickens'
import Orders from './pages/admin/Orders'
import Expenses from './pages/admin/Expenses'
import Users from './pages/admin/Users'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/home" element={<Home />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/chickens" element={<Chickens />} />
        <Route path="/admin/orders" element={<Orders />} />
        <Route path="/admin/expenses" element={<Expenses />} />
        <Route path="/admin/users" element={<Users />} />
        <Route path="/helper" element={<HelperDashboard />} />
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App