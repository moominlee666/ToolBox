(function (root) {
  async function lookup(fetchImpl = root.fetch) {
    const controller = new AbortController();
    const timeout = root.setTimeout(() => controller.abort(), 10000);

    try {
      const response = await fetchImpl("https://api64.ipify.org?format=json", {
        cache: "no-store",
        signal: controller.signal
      });
      if (!response.ok) {
        throw new Error(`公開 IP 查詢服務回應錯誤（HTTP ${response.status}）。`);
      }

      const data = await response.json();
      if (!data || typeof data.ip !== "string" || data.ip.trim() === "") {
        throw new Error("公開 IP 查詢服務回傳格式不正確。");
      }
      return data.ip.trim();
    } finally {
      root.clearTimeout(timeout);
    }
  }

  root.lumatekPublicIp = { lookup };
})(globalThis);
