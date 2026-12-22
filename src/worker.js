// Worker: serves the eSewa web app from ./public.
// Also exposes /api/chunk?path=<file>&off=<n>&len=<n> which returns a byte slice of a
// whitelisted app file. Used by /download.html to pack the all-in-one ZIP in the browser
// (fetching large files in slices keeps every response small).

const ZIP_ALLOWED_FILES = (() => {
  const files = [
    "README.md", "app.html", "icons-src.webp", "index.html", "jsqr.min.js", "manifest.json", "sw.js",
  ];
  const icons = [
    "airlines.webp", "app-144.png", "app-192.png", "app-48.png", "app-512.png",
    "app-72.png", "app-96.png", "app-maskable-512.png", "avatar.mp4", "avatar.webm", "avatar.webp", "bank.webp", "splash.jpg", "check.mp4", "check.webm", "stmt-esewa.webp", "splash.jpg", "bus.webp",
    "datavoice.webp", "education.webp", "electricity.webp", "events.webp",
    "govt.webp", "home.webp", "hotels.webp", "internet.webp", "intl.webp",
    "khanepani.webp", "load.webp", "more.webp", "movies.webp", "ntag.webp", "qr.webp", "remit.webp",
    "send.webp", "statement.webp", "support.webp", "topup.webp",
  ];
  for (const f of icons) files.push("icons/" + f);
  const apk = [
    "apk/AndroidManifest.xml",
    "apk/src/com/esewa/app/MainActivity.java",
    "apk/res/values/styles.xml",
    "apk/build-apk.yml",
  ];
  for (const d of ["mdpi", "hdpi", "xhdpi", "xxhdpi", "xxxhdpi"]) {
    apk.push("apk/res/mipmap-" + d + "/ic_launcher.png");
    apk.push("apk/res/mipmap-" + d + "/ic_launcher_round.png");
  }
  for (const f of apk) files.push(f);
  return new Set(files);
})();

const MAX_CHUNK = 1500000;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/chunk") {
      const path = url.searchParams.get("path") || "";
      if (!ZIP_ALLOWED_FILES.has(path)) {
        return new Response("Not found", { status: 404 });
      }
      const off = Math.max(0, parseInt(url.searchParams.get("off") || "0", 10) || 0);
      const len = Math.min(MAX_CHUNK, Math.max(0, parseInt(url.searchParams.get("len") || String(MAX_CHUNK), 10) || MAX_CHUNK));

      const asset = await env.ASSETS.fetch(new Request(new URL("/" + path, url.origin).toString()));
      if (!asset.ok) {
        return new Response("Missing asset: " + path, { status: 404 });
      }
      const bytes = new Uint8Array(await asset.arrayBuffer());
      const slice = bytes.subarray(off, Math.min(bytes.length, off + len));
      return new Response(slice, {
        headers: {
          "Content-Type": "application/octet-stream",
          "X-Total-Length": String(bytes.length),
          "Cache-Control": "no-store",
        },
      });
    }

    return env.ASSETS.fetch(request);
  },
};
