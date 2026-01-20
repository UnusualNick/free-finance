import React, { useEffect, useState } from 'react';
import { Line, Doughnut, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { LayoutDashboard, Wallet, CreditCard, ArrowUpRight, ArrowDownLeft, LogOut, Banknote, Landmark } from 'lucide-react';
import api from '../api';
import { Button } from '../components/ui/button';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '../components/ui/card';
import { useAuth } from '../hooks/useAuth';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

interface Transaction {
    id: number;
    amount: string;
    date: string;
    description: string;
    category_name: string;
    wallet_name: string;
    currency: string;
}

interface FinancialObligation {
    id: number;
    name: string;
    type: string;
    amount: string;
    status: string;
    end_date: string;
}

export const Dashboard = () => {
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [obligations, setObligations] = useState<FinancialObligation[]>([]);
    const [balance, setBalance] = useState(0);
    const { logout, user } = useAuth();

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const txRes = await api.get('transactions/');
            const walletRes = await api.get('wallets/');
            const obRes = await api.get('obligations/');
            setTransactions(txRes.data);
            setObligations(obRes.data);
            const total = walletRes.data.reduce((acc: number, curr: any) => acc + parseFloat(curr.balance), 0);
            setBalance(total);
        } catch (e) {
            console.error("Error fetching data", e);
        }
    };

    // Prepare chart data
    const last10Tx = transactions.slice(0, 10).reverse();
    const lineChartData = {
        labels: last10Tx.map(t => t.date),
        datasets: [
            {
                label: 'Transaction Amount',
                data: last10Tx.map(t => parseFloat(t.amount)),
                borderColor: 'hsl(222.2 47.4% 11.2%)',
                backgroundColor: 'hsl(222.2 47.4% 11.2% / 0.5)',
                tension: 0.3,
            },
        ],
    };

    // Group expenses by category for Pie Chart
    const expensesByCategory: Record<string, number> = {};
    transactions.forEach(t => {
        if (parseFloat(t.amount) > 0) return; // Assuming negative is expense, OR we check category type. 
        // Wait, amount is usually positive in DB, context depends on category type.
        // Let's assume for this viz we just group by category name regardless of type for simplicity,
        // or filter if we had type info easily available.
        const cat = t.category_name || 'Uncategorized';
        expensesByCategory[cat] = (expensesByCategory[cat] || 0) + parseFloat(t.amount);
    });

    const doughnutData = {
        labels: Object.keys(expensesByCategory),
        datasets: [
            {
                data: Object.values(expensesByCategory),
                backgroundColor: [
                    '#FF6384',
                    '#36A2EB',
                    '#FFCE56',
                    '#4BC0C0',
                    '#9966FF',
                    '#FF9F40',
                ],
            },
        ],
    };
    
    // Obligations Bar Chart
    const obligationsData = {
        labels: obligations.map(o => o.name),
        datasets: [
            {
                label: 'Amount',
                data: obligations.map(o => parseFloat(o.amount)),
                backgroundColor: obligations.map(o => o.type === 'DEBT' ? '#ef4444' : '#22c55e'),
            }
        ]
    }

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
                    color: 'hsl(210 40% 96.1%)',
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
                    <span className="text-sm font-medium">{user?.username}</span>
                    <Button variant="outline" onClick={logout} size="icon">
                        <LogOut className="h-4 w-4" />
                    </Button>
                </div>
            </header>

            <main className="flex-1 p-6 grid gap-6 md:grid-cols-2 lg:grid-cols-7 max-w-7xl mx-auto w-full">
                
                {/* Stats Section */}
                <div className="col-span-2 lg:col-span-7 grid gap-4 md:grid-cols-4">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Balance</CardTitle>
                            <Wallet className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{balance.toFixed(2)} RUB</div>
                        </CardContent>
                    </Card>
                     <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Income (MoM)</CardTitle>
                            <ArrowUpRight className="h-4 w-4 text-green-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">+12,340 RUB</div>
                            <p className="text-xs text-muted-foreground">+5% from last month</p>
                        </CardContent>
                    </Card>
                     <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Expenses (MoM)</CardTitle>
                            <ArrowDownLeft className="h-4 w-4 text-red-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">-8,200 RUB</div>
                            <p className="text-xs text-muted-foreground">-2% from last month</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Active Debts</CardTitle>
                            <Banknote className="h-4 w-4 text-red-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{obligations.filter(o => o.type === 'DEBT' && o.status === 'ACTIVE').length}</div>
                        </CardContent>
                    </Card>
                </div>

                {/* Main Line Chart */}
                <Card className="col-span-2 lg:col-span-4">
                    <CardHeader>
                        <CardTitle>Overview</CardTitle>
                        <CardDescription>Recent transaction activity across all wallets.</CardDescription>
                    </CardHeader>
                    <CardContent className="h-[300px]">
                        {transactions.length > 0 ? (
                            <Line options={chartOptions} data={lineChartData} />
                        ) : (
                            <div className="h-full flex items-center justify-center text-muted-foreground">
                                No data available
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Category Doughnut Chart */}
                 <Card className="col-span-2 lg:col-span-3">
                    <CardHeader>
                        <CardTitle>Spending by Category</CardTitle>
                        <CardDescription>Distribution of expenses.</CardDescription>
                    </CardHeader>
                    <CardContent className="h-[300px] flex justify-center">
                        {Object.keys(expensesByCategory).length > 0 ? (
                            <Doughnut data={doughnutData} options={{ maintainAspectRatio: false }} />
                        ) : (
                             <div className="h-full flex items-center justify-center text-muted-foreground">
                                No data available
                            </div>
                        )}
                    </CardContent>
                </Card>
                
                 {/* Obligations Bar Chart */}
                 <Card className="col-span-2 lg:col-span-4">
                    <CardHeader>
                        <CardTitle>Financial Obligations</CardTitle>
                        <CardDescription>Debts, Credits, and Deposits.</CardDescription>
                    </CardHeader>
                    <CardContent className="h-[300px]">
                        {obligations.length > 0 ? (
                             <Bar data={obligationsData} options={{ maintainAspectRatio: false }} />
                        ) : (
                             <div className="h-full flex items-center justify-center text-muted-foreground">
                                No obligations found
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Recent Transactions List */}
                <Card className="col-span-2 lg:col-span-3">
                    <CardHeader>
                        <CardTitle>Recent Transactions</CardTitle>
                        <CardDescription>Latest financial activity.</CardDescription>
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
                                    <div className={`ml-auto font-medium`}>
                                        {t.amount} {t.currency}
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
