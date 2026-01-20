import random
from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from finance.models import Wallet, Category, Transaction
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
            "INCOME": ["Salary", "Freelance", "Crypto", "Gifts"],
            "EXPENSE": [
                "Food",
                "Rent",
                "Transport",
                "Entertainment",
                "Health",
                "Education",
            ],
        }

        cat_objs = []
        for type, names in categories.items():
            for name in names:
                cat, _ = Category.objects.get_or_create(user=user, name=name, type=type)
                cat_objs.append(cat)

        self.stdout.write(self.style.SUCCESS(f"Created {len(cat_objs)} categories"))

        # Create Wallets
        wallets_data = ["Main Card", "Cash Stash", "Savings"]
        wallet_objs = []
        for name in wallets_data:
            wallet, _ = Wallet.objects.get_or_create(
                user=user, name=name, defaults={"currency": "RUB", "balance": 0}
            )
            wallet_objs.append(wallet)

        self.stdout.write(self.style.SUCCESS(f"Created {len(wallet_objs)} wallets"))

        # Create Transactions
        # Clear existing transactions to avoid duplicating balance changes if run multiple times (optional)
        # Transaction.objects.all().delete()
        # But wait, deleting will not revert balance if logic is only in save().
        # Ideally we reset balances first.

        # Reset balances
        for w in wallet_objs:
            w.balance = 0
            w.save()

        # Delete old transactions for this user
        Transaction.objects.filter(wallet__in=wallet_objs).delete()

        transactions_count = 100
        for _ in range(transactions_count):
            wallet = random.choice(wallet_objs)
            # Pick a category
            # 70% chance of expense
            if random.random() < 0.7:
                cat = random.choice([c for c in cat_objs if c.type == "EXPENSE"])
                amount = round(random.uniform(100, 5000), 2)
            else:
                cat = random.choice([c for c in cat_objs if c.type == "INCOME"])
                amount = round(random.uniform(10000, 50000), 2)

            date = fake.date_between(start_date="-1y", end_date="today")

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
