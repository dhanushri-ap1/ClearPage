export async function POST(request: Request) {
  if (Number(request.headers.get("content-length")) > 32_000) {
    return Response.json({ detail: "This lesson is too long to map." }, { status: 413 });
  }

  const api = (process.env.CLEARPAGE_API_URL || process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api/v1").replace(/\/+$/, "");
  try {
    const payload = await request.json();
    const response = await fetch(`${api}/intelligence/concept-map`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      cache: "no-store",
      signal: AbortSignal.timeout(50_000),
    });
    return Response.json(await response.json(), { status: response.status });
  } catch {
    return Response.json({ detail: "The diagram service is unavailable." }, { status: 503 });
  }
}
