import React, { useEffect, useState } from 'react';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { ArrowLeft, Wallet as WalletIcon, TrendingUp } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { Skeleton } from '../components/ui/skeleton';

interface Wallet {
    id: number;
    name: string;
    balance: string;
    currency: string;
}

export const Wallets = () => {
    const navigate = useNavigate();
    const [wallets, setWallets] = useState<Wallet[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get('wallets/')
            .then(res => setWallets(res.data))
            .catch(console.error)
            .finally(() => setLoading(false));
    }, []);

    // Simple predictive growth (mock 2% monthly)
    const predictGrowth = (balance: string) => {
        const b = parseFloat(balance);
        return (b * 1.02).toFixed(2);
    };

    return (
        <div className="min-h-screen bg-background text-foreground p-6">
             <div className="max-w-4xl mx-auto space-y-6">
                <Button variant="ghost" onClick={() => navigate('/')} className="mb-4 pl-0 hover:bg-transparent hover:text-primary transition-colors">
                    <ArrowLeft className="mr-2 h-4 w-4" /> Back to Dashboard
                </Button>

                <h1 className="text-3xl font-bold">Accounts & Wallets</h1>
                
                <div className="grid gap-6 md:grid-cols-2">
                    {loading ? (
                         Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-[150px] w-full" />)
                    ) : (
                        wallets.map(w => (
                            <Card key={w.id} className="group hover:shadow-md transition-all duration-300">
                                <CardHeader className="flex flex-row items-center justify-between pb-2">
                                    <CardTitle className="text-lg font-medium">{w.name}</CardTitle>
                                    <WalletIcon className="h-4 w-4 text-muted-foreground" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-3xl font-bold mb-2">{w.balance} {w.currency}</div>
                                    <div className="flex items-center text-sm text-green-500">
                                        <TrendingUp className="mr-1 h-3 w-3" />
                                        Predicted next month: {predictGrowth(w.balance)} {w.currency}
                                    </div>
                                </CardContent>
                            </Card>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};
