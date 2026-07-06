import json

from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt

# In-memory "database" - just for demonstrating status codes and
# idempotency in isolation. Resets every time the server restarts.
_items: dict[int, dict] = {}
_next_id = 1


@csrf_exempt
def item_list(request):
    """GET: list all items -> 200.
    POST: create a new item -> 201, or 400 if the body is invalid.

    POST is NOT idempotent: calling it twice with the exact same body
    creates two separate items, because a new id is assigned each time.
    """
    global _next_id

    if request.method == "GET":
        return JsonResponse({"items": list(_items.values())}, status=200)

    if request.method == "POST":
        try:
            payload = json.loads(request.body or "{}")
        except json.JSONDecodeError:
            return JsonResponse({"error": "Invalid JSON body"}, status=400)

        name = payload.get("name")
        if not name:
            return JsonResponse({"error": "'name' is required"}, status=400)

        item = {"id": _next_id, "name": name}
        _items[_next_id] = item
        _next_id += 1
        return JsonResponse(item, status=201)

    return JsonResponse({"error": "Method not allowed"}, status=405)


@csrf_exempt
def item_detail(request, item_id):
    """GET: fetch one item -> 200, or 404 if it doesn't exist.
    PUT: create-or-replace the item at this exact id -> 200.

    PUT IS idempotent: calling it 1 time or 100 times with the same body
    leaves the item in exactly the same end state, because it always
    writes to the same id instead of generating a new one.
    """
    if request.method == "GET":
        item = _items.get(item_id)
        if item is None:
            return JsonResponse({"error": "Item not found"}, status=404)
        return JsonResponse(item, status=200)

    if request.method == "PUT":
        try:
            payload = json.loads(request.body or "{}")
        except json.JSONDecodeError:
            return JsonResponse({"error": "Invalid JSON body"}, status=400)

        name = payload.get("name")
        if not name:
            return JsonResponse({"error": "'name' is required"}, status=400)

        item = {"id": item_id, "name": name}
        _items[item_id] = item
        return JsonResponse(item, status=200)

    return JsonResponse({"error": "Method not allowed"}, status=405)


def echo_headers(request):
    """Demonstrates reading a request header and setting a response header."""
    user_agent = request.headers.get("User-Agent", "unknown")
    response = JsonResponse({"your_user_agent": user_agent}, status=200)
    response["X-Playground-Demo"] = "true"
    return response


def error_demo(request):
    """GET ?simulate_error=true -> deliberately returns 500.

    The distinction from 400: a 400 means the CLIENT sent something
    wrong (bad input, the request itself is invalid). A 500 means the
    request was perfectly valid but the SERVER failed while handling
    it - not the client's fault, and not something the client can fix
    by changing what it sent.
    """
    if request.GET.get("simulate_error") == "true":
        return JsonResponse(
            {"error": "Something went wrong on our end"}, status=500
        )
    return JsonResponse({"ok": True}, status=200)
