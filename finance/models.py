from django.db import models, transaction
from django.contrib.auth import get_user_model

User = get_user_model()


class Wallet(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="wallets")
    name = models.CharField(max_length=100)
    bank_name = models.CharField(max_length=100, default="Cash/Other", help_text="Bank or Institution Name")
    balance = models.DecimalField(max_digits=15, decimal_places=2, default=0)
    currency = models.CharField(max_length=3, default="RUB")
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.name} ({self.currency})"


class Category(models.Model):
    CATEGORY_TYPES = [
        ("INCOME", "Income"),
        ("EXPENSE", "Expense"),
    ]
    user = models.ForeignKey(
        User, on_delete=models.CASCADE, related_name="categories", null=True, blank=True
    )
    name = models.CharField(max_length=100)
    type = models.CharField(max_length=20, choices=CATEGORY_TYPES)
    parent = models.ForeignKey(
        "self",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="children",
    )

    class Meta:
        verbose_name_plural = "Categories"

    def __str__(self):
        return f"{self.name} ({self.get_type_display()})"


class FinancialObligation(models.Model):
    TYPES = [
        ("DEBT", "Debt (I owe)"),
        ("CREDIT", "Credit (Owed to me)"),
        ("DEPOSIT", "Deposit/Savings"),
    ]
    STATUS_CHOICES = [
        ("ACTIVE", "Active"),
        ("CLOSED", "Closed/Paid"),
    ]
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="obligations")
    name = models.CharField(max_length=100)
    type = models.CharField(max_length=20, choices=TYPES)
    amount = models.DecimalField(
        max_digits=15, decimal_places=2, help_text="Total amount"
    )
    interest_rate = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        null=True,
        blank=True,
        help_text="Annual interest rate %",
    )
    start_date = models.DateField(null=True, blank=True)
    end_date = models.DateField(
        null=True, blank=True, help_text="Deadline or maturity date"
    )
    description = models.TextField(blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="ACTIVE")
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.name} ({self.get_type_display()})"


class Transaction(models.Model):
    wallet = models.ForeignKey(
        Wallet, on_delete=models.CASCADE, related_name="transactions"
    )
    target_wallet = models.ForeignKey(
        Wallet,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="incoming_transactions",
        help_text="For transfers between wallets",
    )
    category = models.ForeignKey(
        Category,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="transactions",
    )
    amount = models.DecimalField(max_digits=15, decimal_places=2)
    is_pre_tax = models.BooleanField(default=False, help_text="Is this income pre-tax?")
    tax_rate = models.DecimalField(max_digits=5, decimal_places=2, default=0, help_text="Tax rate in %")
    date = models.DateField()
    description = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def save(self, *args, **kwargs):
        # Atomic balance update (simple version, ideally should handle updates/deletes)
        is_new = self.pk is None
        with transaction.atomic():
            super().save(*args, **kwargs)
            if is_new:
                if self.target_wallet:
                    # Transfer Logic
                    self.wallet.balance -= self.amount
                    self.target_wallet.balance += self.amount
                    self.target_wallet.save()
                elif self.category:
                    if self.category.type == "EXPENSE":
                        self.wallet.balance -= self.amount
                    elif self.category.type == "INCOME":
                        if self.is_pre_tax and self.tax_rate > 0:
                            # Calculate net income
                            tax_amount = self.amount * (self.tax_rate / 100)
                            net_amount = self.amount - tax_amount
                            self.wallet.balance += net_amount
                        else:
                            self.wallet.balance += self.amount
                else:
                     # Uncategorized usually treated as expense if not defined, strictly speaking we need logic
                     # For MVP assuming expense if not income category, but here we might have issues if category is null
                     # Let's assume generic logic: if no category, check sign? No, amount is unsigned.
                     # Let's default to Expense if no category for safety, or just do nothing?
                     # Existing logic didn't handle None category.
                     self.wallet.balance -= self.amount

                self.wallet.save()

    def __str__(self):
        return f"{self.amount} - {self.category or 'Transfer'}"
