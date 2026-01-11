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
import { LayoutDashboard, Wallet, CreditCard, ArrowUpRight, ArrowDownLeft, LogOut } from 'lucide-react';

import api from './api';
import './App.css';
import { Button } from './components/ui/button';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from './components/ui/card';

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
                label: 'Amount',
                data: transactions.slice(0, 10).map(t => t.amount).reverse(),
                borderColor: 'hsl(222.2 47.4% 11.2%)', // primary color
                backgroundColor: 'hsl(222.2 47.4% 11.2% / 0.5)',
                tension: 0.3,
            },
        ],
    };

    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                display: false,
            },
        },
        scales: {
             x: {
                grid: {
                    display: false,
                }
             },
             y: {
                grid: {
                    color: 'hsl(210 40% 96.1%)', // muted color
                }
             }
        }
    };

    return (
        <div className="min-h-screen bg-background text-foreground flex flex-col font-sans">
            <header className="border-b px-6 py-4 flex items-center justify-between bg-card">
                <div className="flex items-center gap-2">
                    <LayoutDashboard className="h-6 w-6 text-primary" />
                    <h1 className="text-xl font-bold tracking-tight">Free Finance</h1>
                </div>
                <div className="flex items-center gap-4">
                    <a href="/admin/">
                        <Button variant="outline">Admin Panel</Button>
                    </a>
                </div>
            </header>

            <main className="flex-1 p-6 grid gap-6 md:grid-cols-2 lg:grid-cols-7 max-w-7xl mx-auto w-full">
                
                {/* Stats Section */}
                <div className="col-span-2 lg:col-span-7 grid gap-4 md:grid-cols-3">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Balance</CardTitle>
                            <Wallet className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{balance.toFixed(2)} RUB</div>
                            <p className="text-xs text-muted-foreground">+20.1% from last month</p>
                        </CardContent>
                    </Card>
                     <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Income</CardTitle>
                            <ArrowUpRight className="h-4 w-4 text-green-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">+0.00 RUB</div>
                            <p className="text-xs text-muted-foreground">Recent deposits</p>
                        </CardContent>
                    </Card>
                     <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Expenses</CardTitle>
                            <ArrowDownLeft className="h-4 w-4 text-red-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">-0.00 RUB</div>
                            <p className="text-xs text-muted-foreground">Recent spending</p>
                        </CardContent>
                    </Card>
                </div>

                {/* Chart Section */}
                <Card className="col-span-2 lg:col-span-4">
                    <CardHeader>
                        <CardTitle>Overview</CardTitle>
                        <CardDescription>Recent transaction activity across all wallets.</CardDescription>
                    </CardHeader>
                    <CardContent className="h-[300px]">
                        {transactions.length > 0 ? (
                            <Line options={chartOptions} data={chartData} />
                        ) : (
                            <div className="h-full flex items-center justify-center text-muted-foreground">
                                No data available
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Recent Transactions List */}
                <Card className="col-span-2 lg:col-span-3">
                    <CardHeader>
                        <CardTitle>Recent Transactions</CardTitle>
                        <CardDescription>You made {transactions.length} transactions.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {transactions.slice(0, 5).map((t) => (
                                <div key={t.id} className="flex items-center">
                                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-muted">
                                        <CreditCard className="h-4 w-4 text-muted-foreground" />
                                    </div>
                                    <div className="ml-4 space-y-1">
                                        <p className="text-sm font-medium leading-none">{t.description || t.category_name || 'Uncategorized'}</p>
                                        <p className="text-sm text-muted-foreground">{t.wallet_name} • {t.date}</p>
                                    </div>
                                    <div className={`ml-auto font-medium ${t.amount < 0 ? 'text-red-500' : 'text-green-500'}`}>
                                        {t.amount > 0 ? '+' : ''}{t.amount} {t.currency}
                                    </div>
                                </div>
                            ))}
                            {transactions.length === 0 && (
                                <p className="text-sm text-muted-foreground text-center py-4">No recent transactions.</p>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </main>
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
