from rest_framework import serializers
from .models import Wallet, Category, Transaction

class WalletSerializer(serializers.ModelSerializer):
    class Meta:
        model = Wallet
        fields = ['id', 'name', 'balance', 'currency', 'created_at']
        read_only_fields = ['balance', 'created_at'] # Balance is updated via transactions

class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ['id', 'name', 'type', 'parent']

class TransactionSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.name', read_only=True)
    wallet_name = serializers.CharField(source='wallet.name', read_only=True)

    class Meta:
        model = Transaction
        fields = ['id', 'wallet', 'wallet_name', 'category', 'category_name', 'amount', 'date', 'description', 'created_at']
    
    def validate(self, data):
        # Ensure wallet belongs to user
        if data['wallet'].user != self.context['request'].user:
             raise serializers.ValidationError("You do not own this wallet.")
        # Ensure category belongs to user or is null (optional: global categories?)
        if data.get('category') and data['category'].user != self.context['request'].user:
             raise serializers.ValidationError("You do not own this category.")
        return data
