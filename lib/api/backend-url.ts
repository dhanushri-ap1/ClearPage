export function getBackendApiUrl() {
  const serviceUrl = process.env.CLEARPAGE_BACKEND_URL;
  if (serviceUrl) {
    return new URL("/api/v1", serviceUrl).toString();
  }

  return (
    process.env.CLEARPAGE_API_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://127.0.0.1:8000/api/v1"
  ).replace(/\/+$/, "");
}
