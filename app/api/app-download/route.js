export const dynamic = "force-dynamic";
export const runtime = "nodejs";
const ANDROID = "https://play.google.com/store/apps/details?id=com.cahubb.pakistan&hl=en";
const IOS = "https://apps.apple.com/us/app/ca-hubb/id6774878754";
const headers = { "Cache-Control": "private, no-store", Vary: "User-Agent, Sec-CH-UA-Platform" };
function destination(request) {
  const ua = request.headers.get("user-agent") || "";
  const platform = (request.headers.get("sec-ch-ua-platform") || "").replace(/"/g, "");
  if (/android/i.test(ua) || /^Android$/i.test(platform)) return ANDROID;
  if (/iPhone|iPad|iPod/i.test(ua) || /^iOS$/i.test(platform)) return IOS;
  return null;
}
export function GET(request) {
  const target = destination(request);
  if (target) return new Response(null, { status: 302, headers: { ...headers, Location: target } });
  // iPadOS desktop-mode Safari may identify itself as a Mac. Detect touch on the fallback page.
  return new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Download CA HUBB</title></head><body><main style="font:16px system-ui;max-width:420px;margin:15vh auto;padding:24px;text-align:center"><h1>Download CA HUBB</h1><p><a href="${ANDROID}">Google Play Store</a></p><p><a href="${IOS}">Apple App Store</a></p></main><script>if(navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1) location.replace(${JSON.stringify(IOS)});</script></body></html>`, { headers: { ...headers, "Content-Type": "text/html; charset=utf-8", "X-Content-Type-Options": "nosniff" } });
}
