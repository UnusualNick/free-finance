import React, { useState, useEffect } from 'react';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { ArrowLeft, AlertCircle, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { Skeleton } from '../components/ui/skeleton';

export const Debts = () => {
    const navigate = useNavigate();
    const [debts, setDebts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    // Form
    const [name, setName] = useState('');
    const [amount, setAmount] = useState('');
    const [type, setType] = useState('DEBT');

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const res = await api.get('obligations/');
            setDebts(res.data.filter((o: any) => o.type === 'DEBT' || o.type === 'CREDIT'));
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
                type: type,
                status: 'ACTIVE'
            });
            fetchData();
            setName('');
            setAmount('');
        } catch (e) {
            alert('Error adding obligation');
        }
    };

    const totalDebt = debts.filter(d => d.type === 'DEBT').reduce((acc, d) => acc + parseFloat(d.amount), 0);
    const totalCredit = debts.filter(d => d.type === 'CREDIT').reduce((acc, d) => acc + parseFloat(d.amount), 0);
    const netPosition = totalCredit - totalDebt;

    return (
        <div className="min-h-screen bg-background text-foreground p-6">
             <div className="max-w-4xl mx-auto space-y-6">
                <Button variant="ghost" onClick={() => navigate('/')} className="mb-4 pl-0 hover:bg-transparent hover:text-primary transition-colors">
                    <ArrowLeft className="mr-2 h-4 w-4" /> Back to Dashboard
                </Button>

                <h1 className="text-3xl font-bold">Debt Management</h1>
                
                <div className="grid gap-6 md:grid-cols-2">
                     <Card className="border-red-200 bg-red-50 dark:bg-red-900/10">
                        <CardHeader>
                            <CardTitle className="text-red-600">Total Outstanding Debt</CardTitle>
                        </CardHeader>
                        <CardContent>
                             {loading ? <Skeleton className="h-10 w-[150px]" /> : (
                                <div>
                                    <div className="text-4xl font-bold text-red-600">
                                        {totalDebt.toFixed(2)} RUB
                                    </div>
                                    <p className="text-sm text-muted-foreground mt-2">
                                        Net Position: <span className={netPosition >= 0 ? "text-green-600" : "text-red-600"}>{netPosition >= 0 ? '+' : ''}{netPosition.toFixed(2)} RUB</span>
                                    </p>
                                </div>
                             )}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Add Obligation</CardTitle>
                        </CardHeader>
                        <CardContent>
                             <form onSubmit={handleSubmit} className="space-y-4">
                                <input 
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                    placeholder="Name (e.g. Credit Card)" 
                                    value={name} onChange={e => setName(e.target.value)} required 
                                />
                                <div className="grid grid-cols-2 gap-4">
                                    <input 
                                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                        placeholder="Amount" type="number"
                                        value={amount} onChange={e => setAmount(e.target.value)} required 
                                    />
                                    <select 
                                         className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                         value={type} onChange={e => setType(e.target.value)}
                                    >
                                        <option value="DEBT">I Owe (Debt)</option>
                                        <option value="CREDIT">Owed to Me (Credit)</option>
                                    </select>
                                </div>
                                <Button type="submit" className="w-full"><Plus className="mr-2 h-4 w-4" /> Add Record</Button>
                             </form>
                        </CardContent>
                    </Card>

                    <Card className="col-span-2">
                         <CardHeader>
                            <CardTitle>Debt Details</CardTitle>
                            <CardDescription>Manage your loans and credits.</CardDescription>
                        </CardHeader>
                        <CardContent>
                             <div className="space-y-2">
                                {debts.map(d => (
                                    <div key={d.id} className="flex items-center justify-between p-4 border rounded-lg">
                                        <div className="flex items-center gap-3">
                                            <AlertCircle className={`h-5 w-5 ${d.type === 'DEBT' ? 'text-red-500' : 'text-blue-500'}`} />
                                            <div>
                                                <div className="font-bold">{d.name}</div>
                                                <div className="text-xs text-muted-foreground">{d.type}</div>
                                            </div>
                                        </div>
                                        <div className="font-mono font-bold text-lg">{d.amount}</div>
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
