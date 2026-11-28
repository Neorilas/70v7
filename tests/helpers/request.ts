import { NextRequest } from "next/server"

export function createRequest(
  url: string,
  options?: { method?: string; body?: unknown; headers?: Record<string, string> }
): NextRequest {
  const { method = "GET", body, headers = {} } = options || {}
  const init: RequestInit = { method, headers }
  if (body) {
    init.body = typeof body === "string" ? body : JSON.stringify(body)
    if (!headers["content-type"]) {
      (init.headers as Record<string, string>)["content-type"] = "application/json"
    }
  }
  return new NextRequest(new URL(url, "http://localhost:3000"), init as never)
}
