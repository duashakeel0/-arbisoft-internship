import time


class RequestLoggingMiddleware:
    """Demonstrates what middleware actually is: code that wraps every
    request/response, running before Django picks a view AND after that
    view returns - not something to do with URLs or one specific view.
    """

    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        start = time.monotonic()
        print(f"[middleware] --> {request.method} {request.path}", flush=True)

        response = self.get_response(request)

        duration_ms = (time.monotonic() - start) * 1000
        print(
            f"[middleware] <-- {response.status_code} in {duration_ms:.1f}ms",
            flush=True,
        )
        response["X-Response-Time-Ms"] = f"{duration_ms:.1f}"

        return response
