from rest_framework import serializers
from .models import Wallet, Category, Transaction, FinancialObligation


class WalletSerializer(serializers.ModelSerializer):
    class Meta:
        model = Wallet
        fields = ["id", "name", "balance", "currency", "created_at"]
        read_only_fields = [
            "balance",
            "created_at",
        ]  # Balance is updated via transactions


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ["id", "name", "type", "parent"]


class FinancialObligationSerializer(serializers.ModelSerializer):
    class Meta:
        model = FinancialObligation
        fields = [
            "id",
            "name",
            "type",
            "amount",
            "interest_rate",
            "start_date",
            "end_date",
            "description",
            "status",
            "created_at",
        ]

    def validate(self, data):
        # Additional validation if needed
        return data


class TransactionSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source="category.name", read_only=True)
    category_type = serializers.CharField(source="category.type", read_only=True)
    wallet_name = serializers.CharField(source="wallet.name", read_only=True)
    target_wallet_name = serializers.CharField(
        source="target_wallet.name", read_only=True
    )

    class Meta:
        model = Transaction
        fields = [
            "id",
            "wallet",
            "wallet_name",
            "target_wallet",
            "target_wallet_name",
            "category",
            "category_name",
            "category_type",
            "amount",
            "is_pre_tax",
            "tax_rate",
            "date",
            "description",
            "created_at",
        ]

    def validate(self, data):
        user = self.context["request"].user

        # Ensure wallet belongs to user
        if data["wallet"].user != user:
            raise serializers.ValidationError({"wallet": "You do not own this wallet."})

        # Transfer Logic Validation
        target_wallet = data.get("target_wallet")
        if target_wallet:
            if target_wallet.user != user:
                raise serializers.ValidationError(
                    {"target_wallet": "You do not own the target wallet."}
                )
            if target_wallet == data["wallet"]:
                raise serializers.ValidationError(
                    {
                        "target_wallet": "Target wallet cannot be the same as source wallet."
                    }
                )
            # Category should ideally be empty for transfers, or specific
            if data.get("category"):
                # Optional: enforce no category for transfers, or allow it as tag
                pass
        else:
            # If not transfer, require category (unless we allow uncategorized)
            if not data.get("category"):
                # It's okay to allow null category if that's the design, but usually we want one.
                # For now, let's keep it optional but recommend it.
                pass

        # Ensure category belongs to user if present
        if data.get("category") and data["category"].user != user:
            raise serializers.ValidationError(
                {"category": "You do not own this category."}
            )

        return data
