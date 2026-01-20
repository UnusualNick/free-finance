import React, { useEffect, useState } from 'react';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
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
  Filler
} from 'chart.js';
import { Skeleton } from '../components/ui/skeleton';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export const Analytics = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [chartData, setChartData] = useState<any>(null);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const res = await api.get('transactions/');
            const transactions = res.data.filter((t: any) => t.category_type === 'EXPENSE');
            processData(transactions);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const processData = (transactions: any[]) => {
        // Group by month and category
        const grouped: Record<string, Record<string, number>> = {};
        const categories = new Set<string>();

        transactions.forEach(t => {
            const date = new Date(t.date);
            const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
            const cat = t.category_name || 'Uncategorized';
            
            categories.add(cat);
            if (!grouped[monthKey]) grouped[monthKey] = {};
            grouped[monthKey][cat] = (grouped[monthKey][cat] || 0) + parseFloat(t.amount);
        });

        const labels = Object.keys(grouped).sort();
        const categoryList = Array.from(categories);

        const colors = [
            'rgba(255, 99, 132, 0.5)',
            'rgba(54, 162, 235, 0.5)',
            'rgba(255, 206, 86, 0.5)',
            'rgba(75, 192, 192, 0.5)',
            'rgba(153, 102, 255, 0.5)',
            'rgba(255, 159, 64, 0.5)'
        ];

        const datasets = categoryList.map((cat, i) => ({
            label: cat,
            data: labels.map(label => grouped[label][cat] || 0),
            borderColor: colors[i % colors.length].replace('0.5', '1'),
            backgroundColor: colors[i % colors.length],
            fill: true,
            tension: 0.4
        }));

        setChartData({ labels, datasets });
    };

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'top' as const,
            },
            title: {
                display: true,
                text: 'Expense Share by Category (Stacked)',
            },
            tooltip: {
                mode: 'index' as const,
                intersect: false,
            }
        },
        scales: {
            y: {
                stacked: true,
                title: {
                    display: true,
                    text: 'Amount (RUB)'
                }
            },
            x: {
                title: {
                    display: true,
                    text: 'Month'
                }
            }
        },
    };

    return (
        <div className="min-h-screen bg-background text-foreground p-6">
             <div className="max-w-6xl mx-auto space-y-6">
                <Button variant="ghost" onClick={() => navigate('/')} className="mb-4 pl-0 hover:bg-transparent hover:text-primary transition-colors">
                    <ArrowLeft className="mr-2 h-4 w-4" /> Back to Dashboard
                </Button>

                <h1 className="text-3xl font-bold">Analytics & Trends</h1>
                
                <Card className="h-[600px]">
                    <CardHeader>
                        <CardTitle>Spending Trends</CardTitle>
                        <CardDescription>Visualizing how your spending habits change over time.</CardDescription>
                    </CardHeader>
                    <CardContent className="h-[500px]">
                        {loading || !chartData ? (
                            <Skeleton className="h-full w-full" />
                        ) : (
                            <Line options={options} data={chartData} />
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};
