from django.urls import path

from . import views

app_name = "playground"

urlpatterns = [
    path("items/", views.item_list, name="item_list"),
    path("items/<int:item_id>/", views.item_detail, name="item_detail"),
    path("headers/", views.echo_headers, name="echo_headers"),
    path("error-demo/", views.error_demo, name="error_demo"),
]
