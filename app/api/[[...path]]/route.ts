const BACKEND_ORIGIN = "https://eduenroll-server-evez.onrender.com";

const HOP_BY_HOP_HEADERS = new Set([
  "connection",
  "keep-alive",
  "proxy-authenticate",
  "proxy-authorization",
  "te",
  "trailer",
  "transfer-encoding",
  "upgrade",
]);

function rewriteSetCookie(cookie: string): string {
  const parts = cookie.split(";").map((part) => part.trim());
  const attributes = parts.slice(1).filter((attribute) => {
    const name = attribute.split("=", 1)[0].toLowerCase();
    return name !== "domain" && name !== "path";
  });

  if (!attributes.some((attribute) => attribute.toLowerCase() === "httponly")) {
    attributes.push("HttpOnly");
  }
  if (!attributes.some((attribute) => attribute.toLowerCase() === "secure")) {
    attributes.push("Secure");
  }
  if (!attributes.some((attribute) => attribute.toLowerCase().startsWith("samesite="))) {
    attributes.push("SameSite=Lax");
  }

  return [parts[0], "Path=/", ...attributes].join("; ");
}

function isSafeRedirect(location: string, requestUrl: URL): boolean {
  try {
    const target = new URL(location, BACKEND_ORIGIN);
    if (target.origin === BACKEND_ORIGIN) return true;
    if (requestUrl.protocol !== "https:") return false;
    return ["www.sslcommerz.com", "sslcommerz.com", "sandbox.sslcommerz.com", "securepay.sslcommerz.com", "sandbox.sslcommerz.com.bd", "www.sslcommerz.com.bd", "sslcommerz.com.bd", "securepay.sslcommerz.com.bd"].includes(target.hostname);
  } catch {
    return false;
  }
}

async function proxy(request: Request): Promise<Response> {
  const incomingUrl = new URL(request.url);
  const upstreamUrl = new URL(`${incomingUrl.pathname}${incomingUrl.search}`, BACKEND_ORIGIN);
  const headers = new Headers();

  for (const name of ["accept", "content-type", "cookie", "authorization"]) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }

  const hasBody = request.method !== "GET" && request.method !== "HEAD";
  const upstream = await fetch(upstreamUrl, {
    method: request.method,
    headers,
    body: hasBody ? await request.arrayBuffer() : undefined,
    cache: "no-store",
    redirect: "manual",
  });

  const responseHeaders = new Headers();
  upstream.headers.forEach((value, name) => {
    if (name.toLowerCase() !== "set-cookie" && !HOP_BY_HOP_HEADERS.has(name.toLowerCase())) {
      responseHeaders.append(name, value);
    }
  });

  for (const cookie of upstream.headers.getSetCookie()) {
    responseHeaders.append("Set-Cookie", rewriteSetCookie(cookie));
  }

  const location = upstream.headers.get("location");
  if (location && isSafeRedirect(location, incomingUrl)) {
    responseHeaders.set("Location", location);
  } else if (location) {
    return new Response("Blocked unsafe upstream redirect", {
      status: 502,
      headers: { "Cache-Control": "no-store" },
    });
  }

  responseHeaders.set("Cache-Control", "no-store");
  const body = request.method === "HEAD" || upstream.status === 204 || upstream.status === 304
    ? null
    : await upstream.arrayBuffer();

  return new Response(body, { status: upstream.status, statusText: upstream.statusText, headers: responseHeaders });
}

export async function GET(request: Request) { return proxy(request); }
export async function HEAD(request: Request) { return proxy(request); }
export async function POST(request: Request) { return proxy(request); }
export async function PUT(request: Request) { return proxy(request); }
export async function PATCH(request: Request) { return proxy(request); }
export async function DELETE(request: Request) { return proxy(request); }
export async function OPTIONS(request: Request) { return proxy(request); }
