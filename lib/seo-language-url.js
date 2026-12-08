import { cleanCategoryUrl } from "./seo-clean-category";
import { publicCategorySlug } from "./seo-category-url";
export function seoLanguageUrl(href, language = "en") {
  if (typeof href !== "string") return href;
  if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(href) && !/^https?:\/\/(?:www\.)?cahubb\.com(?:[/?#]|$)/i.test(href)) return href;
  const hashIndex = href.indexOf("#");
  const hash = hashIndex < 0 ? "" : href.slice(hashIndex);
  const base = hashIndex < 0 ? href : href.slice(0, hashIndex);
  const queryIndex = base.indexOf("?");
  const path = queryIndex < 0 ? base : base.slice(0, queryIndex);
  const params = new URLSearchParams(queryIndex < 0 ? "" : base.slice(queryIndex + 1));
  if (/^(?:https?:\/\/(?:www\.)?cahubb\.com)?\/ads\/?$/i.test(path) && params.has("category")) params.set("category", publicCategorySlug(params.get("category")));
  const code = String(language || "en").toLowerCase();
  params.delete("lang");
  if (code !== "en") params.set("lang", code);
  const query = params.toString();
  return cleanCategoryUrl(path + (query ? "?" + query : "") + hash);
}
