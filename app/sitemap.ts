import { base, names } from "./routes";
import data from "../catalog.json";
export default function sitemap() {
  return [
    ...Object.keys(names).filter((x) => !["portal", "admin"].includes(x)),
    ...data.map((x) => "projects/" + x.slug),
  ].map((x) => ({ url: base + "/" + x }));
}
