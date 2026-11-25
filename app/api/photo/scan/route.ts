const maxUploadBytes = 16 * 1024 * 1024;

export async function POST(request: Request) {
  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.startsWith("multipart/form-data;")) {
    return Response.json({ detail: "Choose a photo to simplify." }, { status: 415 });
  }
  if (Number(request.headers.get("content-length")) > maxUploadBytes) {
    return Response.json({ detail: "Choose a photo under 15 MB." }, { status: 413 });
  }
  const api = (process.env.CLEARPAGE_API_URL || process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api/v1").replace(/\/+$/, "");

  try {
    const form = await request.formData();
    const result = await fetch(`${api}/intelligence/photo/analyze`, {
      method: "POST",
      body: form,
      cache: "no-store",
      signal: AbortSignal.timeout(60_000),
    });
    return Response.json(await result.json(), { status: result.status });
  } catch {
    return Response.json({ detail: "The photo service couldn’t be reached. Try again in a moment." }, { status: 503 });
  }
}
