import { base } from "./routes";
export default function robots() {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/portal"] },
    sitemap: base + "/sitemap.xml",
  };
}
