"""
URL configuration for config project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/5.2/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""

from django.contrib import admin
from django.urls import path, include, re_path
from django.views.generic import TemplateView
from core.views import login_view, logout_view, user_view, get_csrf_token

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/", include("finance.urls")),
    path("api/auth/login/", login_view, name="api_login"),
    path("api/auth/logout/", logout_view, name="api_logout"),
    path("api/auth/user/", user_view, name="api_user"),
    path("api/auth/csrf/", get_csrf_token, name="api_csrf"),
    path("auth/", include("rest_framework.urls")),
    # Catch-all for React frontend (handles client-side routing)
    re_path(r"^(?!api|admin|static|media).*$", TemplateView.as_view(template_name="index.html")),
]
