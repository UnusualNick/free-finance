import React, { useState, useEffect } from 'react';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { ArrowLeft, PiggyBank, Plus, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { Skeleton } from '../components/ui/skeleton';

export const Savings = () => {
    const navigate = useNavigate();
    const [deposits, setDeposits] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    
    // Form
    const [name, setName] = useState('');
    const [amount, setAmount] = useState('');
    const [interest, setInterest] = useState('');
    const [endDate, setEndDate] = useState('');

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const res = await api.get('obligations/');
            setDeposits(res.data.filter((o: any) => o.type === 'DEPOSIT'));
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await api.post('obligations/', {
                name,
                amount,
                type: 'DEPOSIT',
                interest_rate: interest || 0,
                end_date: endDate || null,
                status: 'ACTIVE'
            });
            fetchData();
            setName('');
            setAmount('');
            setInterest('');
            setEndDate('');
        } catch (e) {
            alert('Error adding deposit');
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm('Are you sure you want to delete this deposit?')) return;
        try {
            await api.delete(`obligations/${id}/`);
            fetchData();
        } catch (e) {
            console.error(e);
            alert('Failed to delete deposit');
        }
    };

    const totalSavings = deposits.reduce((acc, d) => acc + parseFloat(d.amount), 0);
    const projectedYearly = deposits.reduce((acc, d) => {
        const rate = parseFloat(d.interest_rate || 0) / 100;
        return acc + (parseFloat(d.amount) * (1 + rate));
    }, 0);

    return (
        <div className="min-h-screen bg-background text-foreground p-6">
             <div className="max-w-4xl mx-auto space-y-6">
                <Button variant="ghost" onClick={() => navigate('/')} className="mb-4 pl-0 hover:bg-transparent hover:text-primary transition-colors">
                    <ArrowLeft className="mr-2 h-4 w-4" /> Back to Dashboard
                </Button>

                <h1 className="text-3xl font-bold">Savings & Goals</h1>
                
                <div className="grid gap-6 md:grid-cols-2">
                    <Card>
                        <CardHeader>
                            <CardTitle>Total Savings</CardTitle>
                            <CardDescription>Aggregate of all deposit accounts.</CardDescription>
                        </CardHeader>
                        <CardContent>
                             {loading ? <Skeleton className="h-10 w-[150px]" /> : (
                                <>
                                    <div className="text-4xl font-bold text-green-500">
                                        {totalSavings.toFixed(2)} RUB
                                    </div>
                                    <p className="text-sm text-muted-foreground mt-2">100% of your safety net</p>
                                </>
                             )}
                        </CardContent>
                    </Card>

                     <Card>
                        <CardHeader>
                            <CardTitle>Projected Growth (1 Year)</CardTitle>
                        </CardHeader>
                        <CardContent>
                             <div className="text-3xl font-bold text-primary">
                                {projectedYearly.toFixed(2)} RUB
                             </div>
                             <div className="flex items-center gap-2 mt-2">
                                <p className="text-sm text-green-500 font-medium">
                                    +{(projectedYearly - totalSavings).toFixed(2)} RUB
                                </p>
                                <span className="text-xs text-muted-foreground">
                                    (+{totalSavings > 0 ? ((projectedYearly - totalSavings) / totalSavings * 100).toFixed(2) : 0}%)
                                </span>
                             </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Add New Deposit</CardTitle>
                        </CardHeader>
                        <CardContent>
                             <form onSubmit={handleSubmit} className="space-y-4">
                                <input 
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                    placeholder="Deposit Name (e.g. Rainy Day)" 
                                    value={name} onChange={e => setName(e.target.value)} required 
                                />
                                <div className="grid grid-cols-2 gap-4">
                                    <input 
                                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                        placeholder="Amount" type="number"
                                        value={amount} onChange={e => setAmount(e.target.value)} required 
                                    />
                                    <input 
                                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                        placeholder="Interest Rate %" type="number" step="0.1"
                                        value={interest} onChange={e => setInterest(e.target.value)} 
                                    />
                                    <input 
                                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm col-span-2"
                                        placeholder="Deadline (End Date)" type="date"
                                        value={endDate} onChange={e => setEndDate(e.target.value)} 
                                    />
                                </div>
                                <Button type="submit" className="w-full"><Plus className="mr-2 h-4 w-4" /> Create Deposit</Button>
                             </form>
                        </CardContent>
                    </Card>

                    <Card className="col-span-2 md:col-span-1">
                         <CardHeader>
                            <CardTitle>Active Deposits</CardTitle>
                        </CardHeader>
                        <CardContent>
                             <div className="space-y-4">
                                {deposits.map(d => (
                                    <div key={d.id} className="flex items-center justify-between p-2 border rounded-md group hover:bg-muted/50 transition-colors">
                                        <div className="flex items-center gap-3">
                                            <PiggyBank className="h-5 w-5 text-green-500" />
                                            <div>
                                                <div className="font-medium">{d.name}</div>
                                                <div className="text-xs text-muted-foreground">
                                                    {d.interest_rate}% APY {d.end_date && `• Ends ${d.end_date}`}
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <div className="font-bold">{d.amount}</div>
                                            <Button 
                                                variant="ghost" 
                                                size="icon" 
                                                className="h-8 w-8 text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
                                                onClick={() => handleDelete(d.id)}
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                             </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
};
