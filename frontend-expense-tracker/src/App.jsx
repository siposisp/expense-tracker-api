import { Routes, Route, Navigate, useNavigate } from "react-router-dom";
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Expenses from "./pages/Expenses";
import Layout from './components/Layout';
import Dashboard from "./pages/Dashboard";
import './App.css';
import { useEffect } from "react";


function getSessionExpiry(token) {
    if (!token) {
        return 0;
    }

    try {
        const segments = token.split(".");

        if (segments.length !== 3) {
            return 0;
        }

        const encoded = segments[1].replace(/-/g, "+").replace(/_/g, "/");
        const { exp } = JSON.parse(atob(encoded));

        if (!Number.isFinite(exp)) {
            return 0;
        }

        return exp * 1000;
    } catch {
        return 0;
    }
}

function ProtectedLayout() {
    const navigate = useNavigate();
    const token = localStorage.getItem("token");
    const sessionIsActive = getSessionExpiry(token) > Date.now();

    useEffect(() => {
        let timeoutId;

        function checkSession() {
            window.clearTimeout(timeoutId);

            const currentToken = localStorage.getItem("token");
            const remaining = getSessionExpiry(currentToken) - Date.now();

            if (remaining <= 0) {
                localStorage.removeItem("token");
                navigate("/login", { replace: true });
                return;
            }

            timeoutId = window.setTimeout(
                checkSession,
                Math.min(remaining, 2_147_483_647),
            );
        }

        checkSession();
        window.addEventListener("focus", checkSession);
        window.addEventListener("storage", checkSession);

        return () => {
            window.clearTimeout(timeoutId);
            window.removeEventListener("focus", checkSession);
            window.removeEventListener("storage", checkSession);
        };
    }, [navigate, token]);

    if (!sessionIsActive) {
        return null;
    }

    return <Layout />;
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password/:token" element={<ResetPassword />} />

      <Route element={<ProtectedLayout />}>
        <Route path="/expenses/summary" element={<Dashboard />} />
        <Route path="/expenses" element={<Expenses />} />
      </Route>
    </Routes>
  );
}

export default App