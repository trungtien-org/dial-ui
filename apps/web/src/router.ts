export type AppRoute =
  | { page: "home" }
  | { page: "components" }
  | { page: "blocks" }
  | { page: "docs"; slug: string }
  | { page: "studios" }
  | { page: "templates" }
  | { page: "icons" }
  | { page: "skills" }
  | { page: "releases" }
  | { page: "not-found"; path: string };

export function getBasePath(): string {
  const raw = import.meta.env.BASE_URL || "/";
  return raw.endsWith("/") ? raw.slice(0, -1) : raw;
}

export function stripBasePath(pathname: string): string {
  const base = getBasePath();
  let rel = pathname;
  if (base && rel.startsWith(base)) {
    rel = rel.slice(base.length);
  }
  if (!rel.startsWith("/")) rel = `/${rel}`;
  if (rel.length > 1 && rel.endsWith("/")) rel = rel.slice(0, -1);
  return rel;
}

export function buildHref(routePath: string, search = ""): string {
  const base = getBasePath();
  const clean = routePath.startsWith("/") ? routePath : `/${routePath}`;
  return `${base}${clean === "/" ? "/" : clean}${search}`;
}

export function parseRoute(pathname: string, search: string): AppRoute {
  const rel = stripBasePath(pathname);
  const params = new URLSearchParams(search);

  // Legacy ?tab= compatibility on root
  if (rel === "/") {
    const legacyTab = params.get("tab");
    if (legacyTab === "components") return { page: "components" };
    if (legacyTab === "studios") return { page: "studios" };
    if (legacyTab === "templates") return { page: "templates" };
    if (legacyTab === "ecosystem") return { page: "skills" };
    return { page: "home" };
  }

  if (rel === "/components") return { page: "components" };
  if (rel === "/blocks") return { page: "blocks" };
  if (rel === "/studios") return { page: "studios" };
  if (rel === "/templates") return { page: "templates" };
  if (rel === "/icons") return { page: "icons" };
  if (rel === "/skills" || rel === "/ecosystem") return { page: "skills" };
  if (rel === "/releases" || rel === "/changelog") return { page: "releases" };

  const docsMatch = rel.match(/^\/docs\/(?:components\/)?([a-z0-9-]+)$/);
  if (docsMatch) {
    return { page: "docs", slug: docsMatch[1] };
  }

  return { page: "not-found", path: rel };
}
