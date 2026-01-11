import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import api from './api';
import './App.css';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const Dashboard = () => {
    const [transactions, setTransactions] = useState([]);
    const [balance, setBalance] = useState(0);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const txRes = await api.get('transactions/');
            const walletRes = await api.get('wallets/');
            setTransactions(txRes.data);
            const total = walletRes.data.reduce((acc, curr) => acc + parseFloat(curr.balance), 0);
            setBalance(total);
        } catch (e) {
            console.error("Not authenticated or error", e);
            if (e.response && e.response.status === 403) {
                 // For hybrid app, redirect to django admin login if API is forbidden
                 window.location.href = "/admin/login/?next=/";
            }
        }
    };

    const chartData = {
        labels: transactions.slice(0, 10).map(t => t.date).reverse(),
        datasets: [
            {
                label: 'Recent Amounts',
                data: transactions.slice(0, 10).map(t => t.amount).reverse(),
                borderColor: 'rgb(75, 192, 192)',
                backgroundColor: 'rgba(75, 192, 192, 0.5)',
                tension: 0.1,
            },
        ],
    };

    return (
        <div className="dashboard-container">
            <header className="app-header">
                <h1>Free Finance Tracker</h1>
                <div className="user-controls">
                    <a href="/admin/">Admin Panel</a>
                </div>
            </header>

            <div className="stats-grid">
                <div className="stat-card balance-card">
                    <h2>Total Balance</h2>
                    <p className="big-number">{balance.toFixed(2)} <span className="currency">RUB</span></p>
                </div>
            </div>
            
            <div className="chart-section">
                <h3>Financial Overview</h3>
                <div className="chart-wrapper">
                    <Line options={{ responsive: true, maintainAspectRatio: false }} data={chartData} />
                </div>
            </div>

            <div className="transactions-section">
                <h3>Recent Transactions</h3>
                <div className="transactions-list">
                    {transactions.map(t => (
                        <div key={t.id} className="transaction-item">
                            <div className="tx-date">{t.date}</div>
                            <div className="tx-details">
                                <span className="tx-category">{t.category_name || 'Uncategorized'}</span>
                                <span className="tx-wallet">{t.wallet_name}</span>
                            </div>
                            <div className={`tx-amount ${t.amount < 0 ? 'expense' : 'income'}`}>
                                {t.amount} {t.currency}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

function App() {
  return (
    <Router>
        <Routes>
            <Route path="/" element={<Dashboard />} />
        </Routes>
    </Router>
  );
}

export default App;
