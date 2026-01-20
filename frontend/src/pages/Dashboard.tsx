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

    // Prepare chart data for Projections (Simple Linear Regression for Demo)
    const projectionData = () => {
        // Just projection of last 10 days into next 5
        const last10Values = last10Tx.map(t => parseFloat(t.amount));
        const avg = last10Values.reduce((a, b) => a + b, 0) / (last10Values.length || 1);
        const projected = Array(5).fill(avg); // Simple average projection
        
        return {
            labels: [...last10Tx.map(t => t.date), 'Next 1', 'Next 2', 'Next 3', 'Next 4', 'Next 5'],
            datasets: [
                {
                    label: 'Historical',
                    data: [...last10Values, null, null, null, null, null],
                    borderColor: 'hsl(222.2 47.4% 11.2%)',
                    backgroundColor: 'hsl(222.2 47.4% 11.2% / 0.5)',
                    tension: 0.3,
                },
                {
                    label: 'Projection',
                    data: [
                         ...Array(last10Values.length - 1).fill(null),
                         last10Values[last10Values.length - 1], // connect lines
                         ...projected
                    ],
                    borderColor: 'hsl(217.2 91.2% 59.8%)', // blue
                    borderDash: [5, 5],
                    tension: 0.3,
                    pointStyle: 'rectRot'
                }
            ],
        };
    };

    const interactiveCardClass = "transition-all duration-300 hover:shadow-lg cursor-pointer group";
    const underlineClass = "relative after:content-[''] after:absolute after:w-0 after:h-0.5 after:bottom-0 after:left-0 after:bg-primary after:transition-all after:duration-300 group-hover:after:w-full";

    return (
        <div className="min-h-screen bg-background text-foreground flex flex-col font-sans">
            <header className="border-b px-6 py-4 flex items-center justify-between bg-card sticky top-0 z-10 shadow-sm">
                <div className="flex items-center gap-2 cursor-pointer" onClick={() => window.location.reload()}>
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
                    <Card className={interactiveCardClass}>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className={`text-sm font-medium ${underlineClass}`}>Total Balance</CardTitle>
                            <Wallet className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{balance.toFixed(2)} RUB</div>
                        </CardContent>
                    </Card>
                     <Card className={interactiveCardClass}>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className={`text-sm font-medium ${underlineClass}`}>Income (MoM)</CardTitle>
                            <ArrowUpRight className="h-4 w-4 text-green-500 group-hover:scale-110 transition-transform" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">+12,340 RUB</div>
                            <p className="text-xs text-muted-foreground">+5% from last month</p>
                        </CardContent>
                    </Card>
                     <Card className={interactiveCardClass}>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className={`text-sm font-medium ${underlineClass}`}>Expenses (MoM)</CardTitle>
                            <ArrowDownLeft className="h-4 w-4 text-red-500 group-hover:scale-110 transition-transform" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">-8,200 RUB</div>
                            <p className="text-xs text-muted-foreground">-2% from last month</p>
                        </CardContent>
                    </Card>
                    <Card className={interactiveCardClass}>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className={`text-sm font-medium ${underlineClass}`}>Active Debts</CardTitle>
                            <Banknote className="h-4 w-4 text-red-500 group-hover:rotate-12 transition-transform" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{obligations.filter(o => o.type === 'DEBT' && o.status === 'ACTIVE').length}</div>
                        </CardContent>
                    </Card>
                </div>

                {/* Main Line Chart with Projection */}
                <Card className={`col-span-2 lg:col-span-4 ${interactiveCardClass}`}>
                    <CardHeader>
                        <CardTitle className={underlineClass}>Overview & Projections</CardTitle>
                        <CardDescription>Historical data vs Future Projection (avg).</CardDescription>
                    </CardHeader>
                    <CardContent className="h-[300px]">
                        {transactions.length > 0 ? (
                            <Line options={chartOptions} data={projectionData()} />
                        ) : (
                            <div className="h-full flex items-center justify-center text-muted-foreground">
                                No data available
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Category Doughnut Chart */}
                 <Card className={`col-span-2 lg:col-span-3 ${interactiveCardClass}`}>
                    <CardHeader>
                        <CardTitle className={underlineClass}>Spending by Category</CardTitle>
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
                 <Card className={`col-span-2 lg:col-span-4 ${interactiveCardClass}`}>
                    <CardHeader>
                        <CardTitle className={underlineClass}>Financial Obligations</CardTitle>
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
                <Card className={`col-span-2 lg:col-span-3 ${interactiveCardClass}`}>
                    <CardHeader>
                        <CardTitle className={underlineClass}>Recent Transactions</CardTitle>
                        <CardDescription>Latest financial activity.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {transactions.slice(0, 5).map((t) => (
                                <div key={t.id} className="flex items-center hover:bg-muted/50 p-2 rounded-lg transition-colors">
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
