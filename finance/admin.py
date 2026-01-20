from django.contrib import admin
from django.contrib.auth.models import User
from .models import Wallet, Category, Transaction, FinancialObligation


class OwnerFilter(admin.SimpleListFilter):
    title = "owner"
    parameter_name = "owner"

    def lookups(self, request, model_admin):
        if request.user.is_superuser:
            return [(u.id, u.username) for u in User.objects.all()]
        return []

    def queryset(self, request, queryset):
        if request.user.is_superuser:
            if self.value():
                if hasattr(queryset.model, "user"):
                    return queryset.filter(user__id=self.value())
                elif hasattr(queryset.model, "wallet"):
                    return queryset.filter(wallet__user__id=self.value())
            return queryset
        # Non-superusers only see their own data
        if hasattr(queryset.model, "user"):
            return queryset.filter(user=request.user)
        elif hasattr(queryset.model, "wallet"):
            return queryset.filter(wallet__user=request.user)
        return queryset


@admin.register(Wallet)
class WalletAdmin(admin.ModelAdmin):
    list_display = ("name", "user", "balance", "currency")
    list_filter = (OwnerFilter, "currency")
    search_fields = ("name", "user__username")

    def get_queryset(self, request):
        qs = super().get_queryset(request)
        if request.user.is_superuser:
            return qs
        return qs.filter(user=request.user)

    def has_change_permission(self, request, obj=None):
        if not obj:
            return True
        if request.user.is_superuser:
            return True
        return obj.user == request.user

    def has_delete_permission(self, request, obj=None):
        if not obj:
            return True
        if request.user.is_superuser:
            return True
        return obj.user == request.user


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ("name", "user", "type")
    list_filter = ("type", OwnerFilter)

    def get_queryset(self, request):
        qs = super().get_queryset(request)
        if request.user.is_superuser:
            return qs
        return qs.filter(user=request.user)

    def has_change_permission(self, request, obj=None):
        if not obj:
            return True
        if request.user.is_superuser:
            return True
        return obj.user == request.user


@admin.register(Transaction)
class TransactionAdmin(admin.ModelAdmin):
    list_display = ("amount", "category", "wallet", "target_wallet", "date")
    list_filter = ("date", "wallet__currency", OwnerFilter)

    def get_queryset(self, request):
        qs = super().get_queryset(request)
        if request.user.is_superuser:
            return qs
        return qs.filter(wallet__user=request.user)

    def has_change_permission(self, request, obj=None):
        if not obj:
            return True
        if request.user.is_superuser:
            return True
        return obj.wallet.user == request.user


@admin.register(FinancialObligation)
class FinancialObligationAdmin(admin.ModelAdmin):
    list_display = ("name", "user", "type", "amount", "end_date")
    list_filter = ("type", OwnerFilter)
    search_fields = ("name", "user__username")

    def get_queryset(self, request):
        qs = super().get_queryset(request)
        if request.user.is_superuser:
            return qs
        return qs.filter(user=request.user)

    def has_change_permission(self, request, obj=None):
        if not obj:
            return True
        if request.user.is_superuser:
            return True
        return obj.user == request.user
