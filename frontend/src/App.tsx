import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Dashboard } from './pages/Dashboard';
import { Expenses } from './pages/Expenses';
import { Savings } from './pages/Savings';
import { Debts } from './pages/Debts';
import { Wallets } from './pages/Wallets';
import { Login } from './pages/Login';
import { useAuth } from './hooks/useAuth';

const PrivateRoute = ({ children }: { children: React.ReactNode }) => {
    const { user, loading } = useAuth();
    
    if (loading) {
        return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
    }
    
    return user ? <>{children}</> : <Navigate to="/login" />;
}

const PublicRoute = ({ children }: { children: React.ReactNode }) => {
    const { user, loading } = useAuth();
    
    if (loading) {
        return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
    }
    
    return !user ? <>{children}</> : <Navigate to="/" />;
}

function App() {
  return (
    <Router>
        <Routes>
            <Route path="/login" element={
                <PublicRoute>
                    <Login />
                </PublicRoute>
            } />
            <Route path="/" element={
                <PrivateRoute>
                    <Dashboard />
                </PrivateRoute>
            } />
            <Route path="/expenses" element={
                <PrivateRoute>
                    <Expenses />
                </PrivateRoute>
            } />
            <Route path="/savings" element={
                <PrivateRoute>
                    <Savings />
                </PrivateRoute>
            } />
            <Route path="/debts" element={
                <PrivateRoute>
                    <Debts />
                </PrivateRoute>
            } />
            <Route path="/wallets" element={
                <PrivateRoute>
                    <Wallets />
                </PrivateRoute>
            } />
        </Routes>
    </Router>
  );
}

export default App;
