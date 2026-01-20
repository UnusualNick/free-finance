import random
from datetime import timedelta
from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from django.utils import timezone
from finance.models import Wallet, Category, Transaction, FinancialObligation
from faker import Faker

User = get_user_model()


class Command(BaseCommand):
    help = "Seeds the database with initial data for testing"

    def handle(self, *args, **kwargs):
        self.stdout.write("Seeding data...")
        fake = Faker()

        # Create User
        user, created = User.objects.get_or_create(
            username="admin", email="admin@example.com"
        )
        if created:
            user.set_password("admin")
            user.is_superuser = True
            user.is_staff = True
            user.save()
            self.stdout.write(
                self.style.SUCCESS("Created admin user (password: admin)")
            )

        # Create Categories
        categories = {
            "INCOME": ["Salary", "Freelance", "Crypto", "Gifts", "Dividends"],
            "EXPENSE": [
                "Food",
                "Rent",
                "Transport",
                "Entertainment",
                "Health",
                "Education",
                "Utilities",
                "Shopping",
                "Travel",
            ],
        }

        cat_objs = []
        for type, names in categories.items():
            for name in names:
                cat, _ = Category.objects.get_or_create(user=user, name=name, type=type)
                cat_objs.append(cat)

        self.stdout.write(self.style.SUCCESS(f"Created {len(cat_objs)} categories"))

        # Create Wallets
        wallets_data = [
            ("Main Card", "Tinkoff"),
            ("Cash Stash", "Cash"),
            ("Savings Account", "Sberbank"),
            ("Crypto Wallet", "Binance")
        ]
        wallet_objs = []
        for name, bank in wallets_data:
            wallet, _ = Wallet.objects.get_or_create(
                user=user, 
                name=name, 
                defaults={"currency": "RUB", "balance": 0, "bank_name": bank}
            )
            if wallet.bank_name != bank: # Update if exists but different
                 wallet.bank_name = bank
                 wallet.save()
            wallet_objs.append(wallet)

        self.stdout.write(self.style.SUCCESS(f"Created {len(wallet_objs)} wallets"))
        
        # Reset balances
        for w in wallet_objs:
            w.balance = 0
            w.save()

        # Delete old transactions for this user
        Transaction.objects.filter(wallet__in=wallet_objs).delete()

        transactions_count = 600
        start_date = timezone.now().date() - timedelta(days=730)
        
        for _ in range(transactions_count):
            wallet = random.choice(wallet_objs)
            date = fake.date_between(start_date=start_date, end_date="today")
            
            # Weighted probability for realistic spending patterns
            is_income = random.random() < 0.2  # 20% income, 80% expense
            
            if is_income:
                cat = random.choice([c for c in cat_objs if c.type == "INCOME"])
                # Income usually larger
                amount = round(random.uniform(30000, 150000), 2)
            else:
                cat = random.choice([c for c in cat_objs if c.type == "EXPENSE"])
                # Expenses usually smaller
                amount = round(random.uniform(100, 5000), 2)

            Transaction.objects.create(
                wallet=wallet,
                category=cat,
                amount=amount,
                date=date,
                description=fake.sentence(nb_words=4),
            )

        self.stdout.write(
            self.style.SUCCESS(f"Created {transactions_count} transactions")
        )
        
        # Create Financial Obligations
        FinancialObligation.objects.filter(user=user).delete()
        
        # Debt
        FinancialObligation.objects.create(
            user=user,
            name="Mortgage",
            type="DEBT",
            amount=5000000,
            interest_rate=12.5,
            start_date=start_date,
            end_date=start_date + timedelta(days=365*15),
            description="Apartment mortgage",
            status="ACTIVE"
        )
        
        # Credit
        FinancialObligation.objects.create(
            user=user,
            name="Loan to Bob",
            type="CREDIT",
            amount=50000,
            start_date=timezone.now().date() - timedelta(days=30),
            end_date=timezone.now().date() + timedelta(days=60),
            description="Lent money to Bob",
            status="ACTIVE"
        )

        # Savings
        FinancialObligation.objects.create(
            user=user,
            name="Emergency Fund",
            type="DEPOSIT",
            amount=100000,
            interest_rate=5.0,
            start_date=timezone.now().date() - timedelta(days=100),
            description="Rainy day fund",
            status="ACTIVE"
        )
        
        self.stdout.write(self.style.SUCCESS("Created financial obligations"))
