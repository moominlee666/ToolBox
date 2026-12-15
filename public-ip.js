(function (root) {
  async function lookup(ip = "", fetchImpl = root.fetch) {
    const controller = new AbortController();
    const timeout = root.setTimeout(() => controller.abort(), 10000);
    const requestedIp = ip.trim();
    const url = requestedIp
      ? `https://ipwho.is/${encodeURIComponent(requestedIp)}`
      : "https://ipwho.is/";

    try {
      const response = await fetchImpl(url, {
        cache: "no-store",
        signal: controller.signal
      });
      if (!response.ok) {
        throw new Error(`IP 查詢服務回應錯誤（HTTP ${response.status}）。`);
      }

      const data = await response.json();
      if (!data || data.success !== true) {
        const detail = data && typeof data.message === "string" ? `：${data.message}` : "。";
        throw new Error(`IP 查詢服務失敗${detail}`);
      }
      if (typeof data.ip !== "string" || data.ip.trim() === "") {
        throw new Error("IP 查詢服務回傳格式不正確。");
      }

      return {
        ip: data.ip.trim(),
        country: typeof data.country === "string" ? data.country.trim() : "",
        city: typeof data.city === "string" ? data.city.trim() : ""
      };
    } finally {
      root.clearTimeout(timeout);
    }
  }

  root.lumatekPublicIp = { lookup };
})(globalThis);
