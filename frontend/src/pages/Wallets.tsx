import React, { useEffect, useState } from 'react';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { ArrowLeft, Wallet as WalletIcon, TrendingUp, Plus, Pencil, Save, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { Skeleton } from '../components/ui/skeleton';

interface Wallet {
    id: number;
    name: string;
    bank_name: string;
    balance: string;
    currency: string;
    monthly_profitability: number;
}

export const Wallets = () => {
    const navigate = useNavigate();
    const [wallets, setWallets] = useState<Wallet[]>([]);
    const [loading, setLoading] = useState(true);
    const [editingWallet, setEditingWallet] = useState<Wallet | null>(null);
    const [isCreating, setIsCreating] = useState(false);

    // Form State
    const [formData, setFormData] = useState({
        name: '',
        bank_name: '',
        balance: '',
        currency: 'RUB'
    });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = () => {
        api.get('wallets/')
            .then(res => setWallets(res.data))
            .catch(console.error)
            .finally(() => setLoading(false));
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (editingWallet) {
                await api.patch(`wallets/${editingWallet.id}/`, formData);
            } else {
                await api.post('wallets/', formData);
            }
            fetchData();
            resetForm();
        } catch (error) {
            console.error("Failed to save wallet", error);
            alert("Failed to save wallet");
        }
    };

    const startEdit = (wallet: Wallet) => {
        setEditingWallet(wallet);
        setFormData({
            name: wallet.name,
            bank_name: wallet.bank_name,
            balance: wallet.balance,
            currency: wallet.currency
        });
        setIsCreating(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const startCreate = () => {
        setEditingWallet(null);
        setFormData({ name: '', bank_name: '', balance: '', currency: 'RUB' });
        setIsCreating(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const resetForm = () => {
        setIsCreating(false);
        setEditingWallet(null);
        setFormData({ name: '', bank_name: '', balance: '', currency: 'RUB' });
    };

    // Predictive growth (mock 2% monthly)
    const GROWTH_RATE = 0.02;
    const predictGrowth = (balance: string) => {
        const b = parseFloat(balance);
        const growth = b * GROWTH_RATE;
        const total = b + growth;
        return {
            growth: growth.toFixed(2),
            total: total.toFixed(2),
            percent: (GROWTH_RATE * 100).toFixed(1)
        };
    };

    // Group by bank
    const walletsByBank = wallets.reduce((acc, wallet) => {
        const bank = wallet.bank_name || 'Other';
        if (!acc[bank]) acc[bank] = [];
        acc[bank].push(wallet);
        return acc;
    }, {} as Record<string, Wallet[]>);

    return (
        <div className="min-h-screen bg-background text-foreground p-6">
             <div className="max-w-4xl mx-auto space-y-6">
                <div className="flex justify-between items-center mb-4">
                    <Button variant="ghost" onClick={() => navigate('/')} className="pl-0 hover:bg-transparent hover:text-primary transition-colors">
                        <ArrowLeft className="mr-2 h-4 w-4" /> Back to Dashboard
                    </Button>
                    <Button onClick={startCreate}><Plus className="mr-2 h-4 w-4" /> Add Wallet</Button>
                </div>

                <h1 className="text-3xl font-bold">Accounts & Wallets</h1>

                {isCreating && (
                    <Card className="border-primary/20">
                        <CardHeader>
                            <CardTitle>{editingWallet ? 'Edit Wallet' : 'New Wallet'}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleSave} className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <input 
                                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                        placeholder="Wallet Name" 
                                        value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required 
                                    />
                                    <input 
                                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                        placeholder="Bank Name" 
                                        value={formData.bank_name} onChange={e => setFormData({...formData, bank_name: e.target.value})} required 
                                    />
                                    <input 
                                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                        placeholder="Initial Balance" type="number" step="0.01"
                                        value={formData.balance} onChange={e => setFormData({...formData, balance: e.target.value})} required 
                                    />
                                    <select 
                                         className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                         value={formData.currency} onChange={e => setFormData({...formData, currency: e.target.value})}
                                    >
                                        <option value="RUB">RUB</option>
                                        <option value="USD">USD</option>
                                        <option value="EUR">EUR</option>
                                    </select>
                                </div>
                                <div className="flex justify-end gap-2">
                                    <Button type="button" variant="ghost" onClick={resetForm}>Cancel</Button>
                                    <Button type="submit"><Save className="mr-2 h-4 w-4" /> Save</Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>
                )}
                
                {loading ? (
                     <div className="grid gap-6 md:grid-cols-2">
                        {Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-[150px] w-full" />)}
                     </div>
                ) : (
                    Object.entries(walletsByBank).map(([bank, bankWallets]) => (
                        <div key={bank} className="space-y-4">
                            <h2 className="text-xl font-semibold border-b pb-2 flex items-center">
                                {bank} 
                                <span className="ml-2 text-xs text-muted-foreground font-normal">({bankWallets.length} accounts)</span>
                            </h2>
                            <div className="grid gap-6 md:grid-cols-2">
                                {bankWallets.map(w => {
                                    const prediction = predictGrowth(w.balance);
                                    const profitPercent = w.balance != "0" && w.balance != "0.00" 
                                        ? ((w.monthly_profitability / parseFloat(w.balance)) * 100).toFixed(1)
                                        : "0.0";

                                    return (
                                        <Card key={w.id} className="group hover:shadow-md transition-all duration-300 relative">
                                            <Button 
                                                variant="ghost" 
                                                size="icon" 
                                                className="absolute top-8 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                                                onClick={() => startEdit(w)}
                                            >
                                                <Pencil className="h-4 w-4" />
                                            </Button>
                                            <CardHeader className="flex flex-row items-center justify-between pb-2">
                                                <CardTitle className="text-lg font-medium">{w.name}</CardTitle>
                                                <WalletIcon className="h-4 w-4 text-muted-foreground" />
                                            </CardHeader>
                                            <CardContent className="space-y-4">
                                                <div>
                                                    <div className="text-3xl font-bold">{w.balance} {w.currency}</div>
                                                    <div className={`flex items-center text-sm ${w.monthly_profitability >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                                                        <TrendingUp className={`mr-1 h-3 w-3 ${w.monthly_profitability < 0 ? 'rotate-180' : ''}`} />
                                                        30d: {w.monthly_profitability > 0 ? '+' : ''}{w.monthly_profitability.toFixed(2)} {w.currency} 
                                                        <span className="ml-1 opacity-80">({profitPercent}%)</span>
                                                    </div>
                                                </div>
                                                
                                                <div className="pt-4 border-t text-sm">
                                                    <div className="text-muted-foreground mb-1">Projected Next Month (+{prediction.percent}%)</div>
                                                    <div className="flex justify-between items-end">
                                                        <span className="font-medium">{prediction.total} {w.currency}</span>
                                                        <span className="text-green-500 text-xs">+{prediction.growth} {w.currency}</span>
                                                    </div>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    );
                                })}
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};
