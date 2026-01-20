import React, { useState, useEffect } from 'react';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { ArrowLeft, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { Skeleton } from '../components/ui/skeleton';

export const Expenses = () => {
    const navigate = useNavigate();
    const [transactions, setTransactions] = useState<any[]>([]);
    const [wallets, setWallets] = useState<any[]>([]);
    const [categories, setCategories] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    
    // Form State
    const [amount, setAmount] = useState('');
    const [description, setDescription] = useState('');
    const [walletId, setWalletId] = useState('');
    const [categoryId, setCategoryId] = useState('');
    const [isPreTax, setIsPreTax] = useState(false);
    const [taxRate, setTaxRate] = useState('');

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [txRes, wRes, cRes] = await Promise.all([
                api.get('transactions/'),
                api.get('wallets/'),
                api.get('categories/')
            ]);
            setTransactions(txRes.data.filter((t: any) => t.category_type === 'EXPENSE' || t.target_wallet));
            setWallets(wRes.data);
            setCategories(cRes.data.filter((c: any) => c.type === 'EXPENSE'));
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await api.post('transactions/', {
                amount,
                description,
                wallet: walletId,
                category: categoryId,
                date: new Date().toISOString().split('T')[0],
                is_pre_tax: isPreTax,
                tax_rate: taxRate || 0
            });
            fetchData(); // Refresh
            setAmount('');
            setDescription('');
        } catch (e) {
            alert('Failed to add expense');
        }
    };

    const totalExpenses = transactions.reduce((acc, t) => acc + parseFloat(t.amount), 0);
    const projectedNextMonth = (totalExpenses / (transactions.length || 1)) * 30; // Rough estimate

    return (
        <div className="min-h-screen bg-background text-foreground p-6">
            <div className="max-w-4xl mx-auto space-y-6">
                <Button variant="ghost" onClick={() => navigate('/')} className="mb-4 pl-0 hover:bg-transparent hover:text-primary transition-colors">
                    <ArrowLeft className="mr-2 h-4 w-4" /> Back to Dashboard
                </Button>
                
                <div className="grid gap-6 md:grid-cols-2">
                     <Card>
                        <CardHeader>
                            <CardTitle>Add Expense</CardTitle>
                            <CardDescription>Log a new spending.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <input 
                                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                        placeholder="Amount" 
                                        type="number" 
                                        value={amount} 
                                        onChange={e => setAmount(e.target.value)} 
                                        required 
                                    />
                                     <select 
                                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                        value={walletId}
                                        onChange={e => setWalletId(e.target.value)}
                                        required
                                    >
                                        <option value="">Select Wallet</option>
                                        {wallets.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
                                    </select>
                                </div>
                                <select 
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                    value={categoryId}
                                    onChange={e => setCategoryId(e.target.value)}
                                    required
                                >
                                    <option value="">Select Category</option>
                                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                </select>
                                <div className="flex items-center space-x-2">
                                    <input 
                                        type="checkbox" 
                                        id="pretax" 
                                        checked={isPreTax} 
                                        onChange={e => setIsPreTax(e.target.checked)}
                                        className="h-4 w-4 rounded border-gray-300"
                                    />
                                    <label htmlFor="pretax" className="text-sm">Pre-Tax?</label>
                                    {isPreTax && (
                                        <input 
                                            className="flex h-8 w-20 rounded-md border border-input bg-background px-2 text-sm"
                                            placeholder="Tax %" 
                                            type="number" 
                                            value={taxRate} 
                                            onChange={e => setTaxRate(e.target.value)} 
                                        />
                                    )}
                                </div>
                                <input 
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                    placeholder="Description" 
                                    value={description} 
                                    onChange={e => setDescription(e.target.value)} 
                                />
                                <Button type="submit" className="w-full"><Plus className="mr-2 h-4 w-4"/> Add Expense</Button>
                            </form>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Stats & Projections</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <div className="text-sm text-muted-foreground">Total Expenses</div>
                                <div className="text-2xl font-bold">{totalExpenses.toFixed(2)} RUB</div>
                                <p className="text-xs text-muted-foreground mt-1">100% of tracked spending</p>
                            </div>
                            <div>
                                <div className="text-sm text-muted-foreground">Projected (30 Days)</div>
                                <div className="text-2xl font-bold text-muted-foreground">{projectedNextMonth.toFixed(2)} RUB</div>
                                <p className="text-xs text-muted-foreground mt-1">
                                    {totalExpenses > 0 
                                        ? `~${((projectedNextMonth - totalExpenses) / totalExpenses * 100).toFixed(1)}% change` 
                                        : 'Insufficient data'}
                                </p>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="col-span-2">
                        <CardHeader>
                            <CardTitle>Expense History</CardTitle>
                        </CardHeader>
                        <CardContent>
                            {loading ? <Skeleton className="h-[200px] w-full" /> : (
                                <div className="space-y-2">
                                    {transactions.map(t => (
                                        <div key={t.id} className="flex items-center justify-between p-2 border-b last:border-0">
                                            <div>
                                                <div className="font-medium">{t.description || t.category_name}</div>
                                                <div className="text-xs text-muted-foreground">{t.date} • {t.wallet_name}</div>
                                                {t.is_pre_tax && <span className="text-[10px] bg-yellow-100 text-yellow-800 px-1 rounded">Pre-Tax ({t.tax_rate}%)</span>}
                                            </div>
                                            <div className="font-bold text-red-500">
                                                -{t.amount} {t.currency}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
};
