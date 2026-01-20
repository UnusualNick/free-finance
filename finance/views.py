from rest_framework import viewsets, permissions
from .models import Wallet, Category, Transaction, FinancialObligation
from .serializers import (
    WalletSerializer,
    CategorySerializer,
    TransactionSerializer,
    FinancialObligationSerializer,
)


class IsOwner(permissions.BasePermission):
    """
    Custom permission to only allow owners of an object to edit it.
    """

    def has_object_permission(self, request, view, obj):
        # We assume all our models have a 'user' field directly, or we traverse to it
        if hasattr(obj, "user"):
            return obj.user == request.user
        if hasattr(obj, "wallet"):
            return obj.wallet.user == request.user
        return False


class BaseOwnerViewSet(viewsets.ModelViewSet):
    """
    Abstract viewset that filters queryset by request.user
    """

    permission_classes = [permissions.IsAuthenticated, IsOwner]

    def perform_create(self, serializer):
        # Allow passing user if the model has a user field
        if hasattr(serializer.Meta.model, "user"):
            serializer.save(user=self.request.user)
        else:
            serializer.save()


class WalletViewSet(BaseOwnerViewSet):
    serializer_class = WalletSerializer

    def get_queryset(self):
        return Wallet.objects.filter(user=self.request.user)


class CategoryViewSet(BaseOwnerViewSet):
    serializer_class = CategorySerializer

    def get_queryset(self):
        return Category.objects.filter(user=self.request.user)


class FinancialObligationViewSet(BaseOwnerViewSet):
    serializer_class = FinancialObligationSerializer

    def get_queryset(self):
        return FinancialObligation.objects.filter(user=self.request.user)


class TransactionViewSet(BaseOwnerViewSet):
    serializer_class = TransactionSerializer

    def get_queryset(self):
        return Transaction.objects.filter(wallet__user=self.request.user).order_by(
            "-date", "-created_at"
        )
