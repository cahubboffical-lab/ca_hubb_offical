import { cleanCategoryUrl } from "@/lib/seo-clean-category";
import { productSeoPath } from "@/lib/seo-product-url";
import { publicCategorySlug, backendCategorySlug } from "@/lib/seo-category-url";
import { seoPriceCurrency } from "@/lib/seo-product-currency";
import StructuredData from "@/components/Layout/StructuredData";
import Products from "@/components/PagesComponent/Ads/Ads";
import { SEO_REVALIDATE_SECONDS } from "@/lib/constants";
import { generateKeywords } from "@/utils/generateKeywords";

export const dynamic = "force-dynamic";


const buildIndexableParams = (searchParams) => {
  const indexableFilters = [
    "category",
    "query",
    "country",
    "state",
    "city",
    "areaId",
    "sortBy",
    "min_price",
    "max_price",
    "date_posted",
  ];

  const params = new URLSearchParams();

  const { country, state, city, areaId } = searchParams || {};

  const locationPriority = areaId
    ? "areaId"
    : city
      ? "city"
      : state
        ? "state"
        : country
          ? "country"
          : null;

  indexableFilters.forEach((key) => {
    let value = searchParams[key];
    if (value === undefined || value === "") return;

    // 🧹 Skip non-selected location levels
    if (["country", "state", "city", "areaId"].includes(key)) {
      if (key !== locationPriority) return;
    }

    if (["areaId", "min_price", "max_price"].includes(key))
      value = Number(value);
    if (key === "category") params.append("category_slug", backendCategorySlug(value));
    else if (key === "query") params.append("search", value);
    else if (key === "date_posted") params.append("posted_since", value);
    else params.append(key, value);
  });

  return params.toString();
};

// Search and faceted filter combinations are not useful as independent Google URLs.
// Only /ads and clean /ads?category=... pages are indexable.
const buildCanonicalParams = (searchParams) => {
  const params = new URLSearchParams();
  const category = Array.isArray(searchParams?.category) ? searchParams.category[0] : searchParams?.category;
  const lang = Array.isArray(searchParams?.lang) ? searchParams.lang[0] : searchParams?.lang;
  if (category) params.set("category", publicCategorySlug(category));
  if (lang && lang.toLowerCase() !== "en") params.set("lang", lang);
  return params.toString();
};

const hasFacetedFilters = (params = {}) =>
  Object.entries(params).some(([key, value]) =>
    !["category", "lang"].includes(key) &&
    value !== undefined && value !== null && value !== ""
  );

export const generateMetadata = async ({ searchParams }) => {
  if (process.env.NEXT_PUBLIC_SEO === "false") return;

  try {
    const originalSearchParams = await searchParams;
    const langCode = originalSearchParams?.lang || "en";
    const slug = backendCategorySlug(originalSearchParams?.category || ""); // change to your param name if needed

    let title = process.env.NEXT_PUBLIC_META_TITLE;
    let description = process.env.NEXT_PUBLIC_META_DESCRIPTION;
    let keywords = process.env.NEXT_PUBLIC_META_kEYWORDS;
    let image = "";

    if (slug) {
      // Fetch category-specific SEO
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}${process.env.NEXT_PUBLIC_END_POINT}get-categories?slug=${encodeURIComponent(slug)}`,
        {
          headers: { "Content-Language": langCode || "en" },
          next: {
            revalidate: SEO_REVALIDATE_SECONDS,
          },
        }
      );

      const data = await response.json();
      const selfCategory = data?.self_category;

      title = selfCategory?.translated_name || title;
      description = selfCategory?.translated_description || description;
      keywords =
        generateKeywords(selfCategory?.translated_description) || keywords;
      image = selfCategory?.image || image;
    } else {
      // Fetch default ad listing SEO
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}${process.env.NEXT_PUBLIC_END_POINT}seo-settings?page=ad-listing`,
        {
          headers: { "Content-Language": langCode || "en" },
          next: {
            revalidate: SEO_REVALIDATE_SECONDS,
          },
        }
      );
      const data = await res.json();
      const adListing = data?.data?.[0];

      title = adListing?.translated_title || title;
      description = adListing?.translated_description || description;
      keywords = adListing?.translated_keywords || keywords;
      image = adListing?.image || image;
    }

    const baseUrl = (process.env.NEXT_PUBLIC_WEB_URL || "https://cahubb.com").replace(/\/$/, "");
    const paramsStr = buildCanonicalParams(originalSearchParams);
    const canonicalUrl = cleanCategoryUrl(`${baseUrl}/ads${paramsStr ? `?${paramsStr}` : ""}`);

    return {
      title,
      description,
      openGraph: {
        images: image ? [image] : [],
      },
      keywords,
      alternates: {
        canonical: canonicalUrl,
      },
      robots: hasFacetedFilters(originalSearchParams)
        ? { index: false, follow: true }
        : { index: true, follow: true },
    };
  } catch (error) {
    console.error("Error fetching MetaData:", error);
    const originalSearchParams = await searchParams;
    const baseUrl = (process.env.NEXT_PUBLIC_WEB_URL || "https://cahubb.com").replace(/\/$/, "");
    const canonicalParams = buildCanonicalParams(originalSearchParams);
    return {
      alternates: { canonical: cleanCategoryUrl(`${baseUrl}/ads${canonicalParams ? `?${canonicalParams}` : ""}`) },
      robots: hasFacetedFilters(originalSearchParams)
        ? { index: false, follow: true }
        : { index: true, follow: true },
    };
  }
};

const getAllItems = async (langCode, searchParams) => {
  if (process.env.NEXT_PUBLIC_SEO === "false") return;

  try {
    const queryString = buildIndexableParams(searchParams)
      ? buildIndexableParams(searchParams)
      : "";
    const url = `${process.env.NEXT_PUBLIC_API_URL}${process.env.NEXT_PUBLIC_END_POINT
      }get-item?page=1${queryString ? `&${queryString}` : ""}`;

    const res = await fetch(url, {
      headers: {
        "Content-Language": langCode || "en",
      },
      next: {
        revalidate: SEO_REVALIDATE_SECONDS,
      },
    });

    const data = await res.json();
    return data?.data?.data || [];
  } catch (error) {
    console.error("Error fetching Product Items Data:", error);
    return [];
  }
};

const AdsPage = async ({ searchParams }) => {
  const originalSearchParams = await searchParams;
  const langCode = originalSearchParams?.lang || "en";
  const AllItems = await getAllItems(langCode, originalSearchParams);

  const jsonLd = AllItems
    ? {
      "@context": "https://schema.org",
      "@type": "ItemList",
      itemListElement: AllItems.map((product, index) => ({
        "@type": "ListItem",
        position: index + 1, // Position starts at 1
        item: {
          "@type": "Product",
          productID: product?.id,
          name: product?.translated_item?.name || "",
          description: product?.translated_item?.description || "",
          image: product?.image || "",
          url: `${process.env.NEXT_PUBLIC_WEB_URL}${productSeoPath(product)}`,
          category: {
            "@type": "Thing",
            name: product?.category?.translated_name || "",
          },
          ...(product?.price && seoPriceCurrency(product) && {
            offers: {
              "@type": "Offer",
              price: product.price,
              priceCurrency: seoPriceCurrency(product),
              availability: "https://schema.org/InStock",
            },
          }),
          countryOfOrigin: product?.translated_item?.country || "",
        },
      })),
    }
    : null;

  return (
    <>
      <StructuredData data={jsonLd} />
      <Products searchParams={originalSearchParams} />
    </>
  );
};
export default AdsPage;
