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
import { Skeleton } from '../components/ui/skeleton';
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
    category_type: string;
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

import { useNavigate } from 'react-router-dom';

export const Dashboard = () => {
    const navigate = useNavigate();
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [obligations, setObligations] = useState<FinancialObligation[]>([]);
    const [balance, setBalance] = useState(0);
    const [loading, setLoading] = useState(true);
    const { logout, user } = useAuth();

    useEffect(() => {
        console.log("DEBUG: Dashboard loaded v2");
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            const txRes = await api.get('transactions/');
            const walletRes = await api.get('wallets/');
            const obRes = await api.get('obligations/');
            setTransactions(txRes.data);
            setObligations(obRes.data);
            const total = walletRes.data.reduce((acc: number, curr: any) => acc + parseFloat(curr.balance), 0);
            setBalance(total);
        } catch (e) {
            console.error("Error fetching data", e);
        } finally {
            setLoading(false);
        }
    };

    // Derived Data
    const last10Tx = [...transactions].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 10).reverse();
    
    // Expenses By Category
    const expensesByCategory = transactions
        .filter(t => t.category_type === 'EXPENSE')
        .reduce((acc, t) => {
            const cat = t.category_name || 'Uncategorized';
            acc[cat] = (acc[cat] || 0) + parseFloat(t.amount);
            return acc;
        }, {} as Record<string, number>);

    const doughnutData = {
        labels: Object.keys(expensesByCategory),
        datasets: [
            {
                data: Object.values(expensesByCategory),
                backgroundColor: [
                    'hsl(340 75% 55%)', // pink
                    'hsl(200 80% 60%)', // sky
                    'hsl(280 65% 60%)', // purple
                    'hsl(160 60% 50%)', // green
                    'hsl(30 80% 55%)',  // orange
                    'hsl(0 0% 50%)',    // gray
                ],
                borderWidth: 0,
            },
        ],
    };

    const obligationsData = {
        labels: obligations.map(o => o.name),
        datasets: [
            {
                label: 'Amount',
                data: obligations.map(o => parseFloat(o.amount)),
                backgroundColor: obligations.map(o => 
                    o.type === 'DEBT' ? 'hsl(0 84.2% 60.2%)' : 
                    o.type === 'CREDIT' ? 'hsl(142.1 76.2% 36.3%)' : 'hsl(217.2 91.2% 59.8%)'
                ),
            }
        ]
    };

    const lineChartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'top' as const,
            },
            tooltip: {
                callbacks: {
                    label: function(context: any) {
                        return context.parsed.y.toFixed(2) + ' RUB';
                    }
                }
            }
        },
        scales: {
            y: {
                title: {
                    display: true,
                    text: 'Monthly Expenses (RUB)'
                }
            }
        }
    };

    // Prepare chart data for Projections (Seasonal/Periodic)
    const projectionData = () => {
        // 1. Process all transactions into monthly totals (Expenses only for "Spend Trend")
        const monthlyTotals: Record<string, number> = {};
        const expenseTx = transactions.filter(t => t.category_type === 'EXPENSE');
        
        expenseTx.forEach(t => {
            const date = new Date(t.date);
            const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`; // YYYY-MM
            monthlyTotals[key] = (monthlyTotals[key] || 0) + parseFloat(t.amount);
        });

        // Sort keys
        const sortedMonths = Object.keys(monthlyTotals).sort();
        
        // Take last 12 months for "Historical" view
        const last12Months = sortedMonths.slice(-12);
        
        // 2. Calculate Seasonal Projections for next 6 months
        const next6Months = [];
        const projectedValues = [];
        const lastDateStr = sortedMonths[sortedMonths.length - 1] || new Date().toISOString();
        let currentDate = new Date(lastDateStr);
        // Move to next month start
        currentDate.setDate(15); // Safety mid-month
        currentDate.setMonth(currentDate.getMonth() + 1);

        for (let i = 0; i < 6; i++) {
            const targetMonth = currentDate.getMonth() + 1; // 1-12
            const targetMonthStr = String(targetMonth).padStart(2, '0');
            const label = `${currentDate.toLocaleString('default', { month: 'short' })} ${currentDate.getFullYear()}`;
            next6Months.push(label);

            // Find all historical data for this specific month (e.g. all "May"s)
            const seasonalValues = Object.entries(monthlyTotals)
                .filter(([key, val]) => key.endsWith(`-${targetMonthStr}`))
                .map(([_, val]) => val);
            
            // Average them
            const avg = seasonalValues.length > 0 
                ? seasonalValues.reduce((a, b) => a + b, 0) / seasonalValues.length 
                : (Object.values(monthlyTotals).reduce((a, b) => a + b, 0) / (Object.values(monthlyTotals).length || 1)); // Fallback to general avg
            
            projectedValues.push(avg);
            currentDate.setMonth(currentDate.getMonth() + 1);
        }

        // 3. Construct Chart Data
        return {
            labels: [...last12Months, ...next6Months],
            datasets: [
                {
                    label: 'Historical Expenses',
                    data: [...last12Months.map(m => monthlyTotals[m]), ...Array(6).fill(null)],
                    borderColor: 'hsl(222.2 47.4% 11.2%)',
                    backgroundColor: 'hsl(222.2 47.4% 11.2% / 0.5)',
                    tension: 0.3,
                },
                {
                    label: 'Seasonal Projection',
                    data: [
                         ...Array(last12Months.length - 1).fill(null),
                         monthlyTotals[last12Months[last12Months.length - 1]], // connect
                         ...projectedValues
                    ],
                    borderColor: 'hsl(217.2 91.2% 59.8%)',
                    borderDash: [5, 5],
                    tension: 0.3,
                    pointStyle: 'rectRot'
                }
            ],
        };
    };

    const interactiveCardClass = "transition-all duration-300 hover:shadow-lg cursor-pointer group";
    const underlineClass = "relative w-fit after:content-[''] after:absolute after:w-0 after:h-0.5 after:bottom-0 after:left-0 after:bg-primary after:transition-all after:duration-500 after:ease-cubic group-hover:after:w-full";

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
                    <Card className={interactiveCardClass} onClick={() => navigate('/wallets')}>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className={`text-sm font-medium ${underlineClass}`}>Total Balance</CardTitle>
                            <Wallet className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                        </CardHeader>
                        <CardContent>
                            {loading ? <Skeleton className="h-8 w-[100px]" /> : <div className="text-2xl font-bold">{balance.toFixed(2)} RUB</div>}
                        </CardContent>
                    </Card>
                     <Card className={interactiveCardClass} onClick={() => navigate('/savings')}>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className={`text-sm font-medium ${underlineClass}`}>Income (MoM)</CardTitle>
                            <ArrowUpRight className="h-4 w-4 text-green-500 group-hover:scale-110 transition-transform" />
                        </CardHeader>
                        <CardContent>
                             {loading ? (
                                <div className="space-y-2">
                                    <Skeleton className="h-8 w-[120px]" />
                                    <Skeleton className="h-3 w-[80px]" />
                                </div>
                            ) : (
                                <>
                                    <div className="text-2xl font-bold">+12,340 RUB</div>
                                    <p className="text-xs text-muted-foreground">+5% from last month</p>
                                </>
                            )}
                        </CardContent>
                    </Card>
                     <Card className={interactiveCardClass} onClick={() => navigate('/expenses')}>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className={`text-sm font-medium ${underlineClass}`}>Expenses (MoM)</CardTitle>
                            <ArrowDownLeft className="h-4 w-4 text-red-500 group-hover:scale-110 transition-transform" />
                        </CardHeader>
                        <CardContent>
                            {loading ? (
                                <div className="space-y-2">
                                    <Skeleton className="h-8 w-[120px]" />
                                    <Skeleton className="h-3 w-[80px]" />
                                </div>
                            ) : (
                                <>
                                    <div className="text-2xl font-bold">-8,200 RUB</div>
                                    <p className="text-xs text-muted-foreground">-2% from last month</p>
                                </>
                            )}
                        </CardContent>
                    </Card>
                    <Card className={interactiveCardClass} onClick={() => navigate('/debts')}>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className={`text-sm font-medium ${underlineClass}`}>Active Debts</CardTitle>
                            <Banknote className="h-4 w-4 text-red-500 group-hover:rotate-12 transition-transform" />
                        </CardHeader>
                        <CardContent>
                             {loading ? <Skeleton className="h-8 w-[50px]" /> : <div className="text-2xl font-bold">{obligations.filter(o => o.type === 'DEBT' && o.status === 'ACTIVE').length}</div>}
                        </CardContent>
                    </Card>
                </div>

                {/* Main Line Chart with Projection */}
                <Card className={`col-span-2 lg:col-span-4 ${interactiveCardClass}`}>
                    <CardHeader>
                        <CardTitle className={underlineClass}>Monthly Expenses Trend</CardTitle>
                        <CardDescription>Last 12 Months vs Seasonal Projection (Next 6 Mo).</CardDescription>
                    </CardHeader>
                    <CardContent className="h-[300px]">
                        {loading ? <Skeleton className="h-full w-full" /> : (
                            transactions.length > 0 ? (
                                <Line options={lineChartOptions} data={projectionData()} />
                            ) : (
                                <div className="h-full flex items-center justify-center text-muted-foreground">
                                    No data available
                                </div>
                            )
                        )}
                    </CardContent>
                </Card>

                {/* Category Doughnut Chart */}
                 <Card className={`col-span-2 lg:col-span-3 ${interactiveCardClass}`} onClick={() => navigate('/analytics')}>
                    <CardHeader>
                        <CardTitle className={underlineClass}>Spending by Category</CardTitle>
                        <CardDescription>Distribution of expenses.</CardDescription>
                    </CardHeader>
                    <CardContent className="h-[300px] flex justify-center">
                         {loading ? <Skeleton className="h-full w-full rounded-full" /> : (
                            Object.keys(expensesByCategory).length > 0 ? (
                                <Doughnut data={doughnutData} options={{ maintainAspectRatio: false }} />
                            ) : (
                                 <div className="h-full flex items-center justify-center text-muted-foreground">
                                    No data available
                                </div>
                            )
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
                        {loading ? <Skeleton className="h-full w-full" /> : (
                            obligations.length > 0 ? (
                                 <Bar data={obligationsData} options={{ maintainAspectRatio: false }} />
                            ) : (
                                 <div className="h-full flex items-center justify-center text-muted-foreground">
                                    No obligations found
                                </div>
                            )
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
                         {loading ? (
                            <div className="space-y-4">
                                {[1, 2, 3, 4, 5].map(i => (
                                    <div key={i} className="flex items-center">
                                        <Skeleton className="h-9 w-9 rounded-full" />
                                        <div className="ml-4 space-y-2">
                                            <Skeleton className="h-4 w-[150px]" />
                                            <Skeleton className="h-3 w-[100px]" />
                                        </div>
                                        <Skeleton className="ml-auto h-4 w-[80px]" />
                                    </div>
                                ))}
                            </div>
                        ) : (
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
                        )}
                    </CardContent>
                </Card>
            </main>
        </div>
    );
};
