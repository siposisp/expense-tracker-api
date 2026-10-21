import { Routes, Route, Navigate } from "react-router-dom";
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Expenses from "./pages/Expenses";
import Layout from './components/Layout';
import Dashboard from "./pages/Dashboard";
import './App.css';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password/:token" element={<ResetPassword />} />

      <Route element={<Layout />}>
        <Route path="/expenses/summary" element={<Dashboard />} />
        <Route path="/expenses" element={<Expenses />} />
      </Route>
    </Routes>
  );
}

export default App