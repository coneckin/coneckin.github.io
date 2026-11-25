// Utilitas pengambilan data JSON dari API dengan batas waktu aman (timeout).

export async function getJSON(url, timeoutMs = 8000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      method: "GET",
      headers: { Accept: "application/json" },
      signal: controller.signal
    });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
}

// Memastikan tautan unduhan APK dari konfigurasi tetap berasal dari repositori resmi Coneckin.
export function isTrustedApkUrl(url) {
  return (
    typeof url === "string" &&
    url.startsWith("https://github.com/coneckin/coneckin/releases/")
  );
}
