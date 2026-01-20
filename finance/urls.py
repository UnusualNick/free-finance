from rest_framework.routers import DefaultRouter
from .views import (
    WalletViewSet,
    CategoryViewSet,
    TransactionViewSet,
    FinancialObligationViewSet,
)

router = DefaultRouter()
router.register(r"wallets", WalletViewSet, basename="wallet")
router.register(r"categories", CategoryViewSet, basename="category")
router.register(r"transactions", TransactionViewSet, basename="transaction")
router.register(r"obligations", FinancialObligationViewSet, basename="obligation")

urlpatterns = router.urls
