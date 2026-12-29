"use client";
import { cleanCategoryUrl } from "@/lib/seo-clean-category";
import { useCategorySearchParams } from "@/lib/use-category-search-params";
import { publicCategorySlug, backendCategorySlug } from "@/lib/seo-category-url";

import { seoLanguageUrl } from "@/lib/seo-language-url";
import { useEffect, useMemo, useState, useRef } from "react";
import { RotateCcw } from "lucide-react";
import { listingCategory, ListingPagination } from "./ListingPresentation";
import "./AdsRedesign.css";
import { useSearchParams } from "next/navigation";
import Filter from "../../Filter/Filter";
import {
  allItemApi,
  FeaturedSectionApi,
  getCustomFieldsApi,
  getParentCategoriesApi,
  getSeoSettingsApi,
} from "@/utils/api";
import ProductCard from "@/components/Common/ProductCard";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TbTransferVertical } from "react-icons/tb";
import ProductHorizontalCard from "@/components/Common/ProductHorizontalCard";
import ProductCardSkeleton from "@/components/Common/ProductCardSkeleton";
import ProductHorizontalCardSkeleton from "@/components/Common/ProductHorizontalCardSkeleton";
import NoData from "@/components/EmptyStates/NoData";
import { IoGrid } from "react-icons/io5";
import { CiGrid2H } from "react-icons/ci";
import { Badge } from "@/components/ui/badge";
import { IoIosCloseCircle } from "react-icons/io";
import BreadCrumb from "@/components/BreadCrumb/BreadCrumb";
import Layout from "@/components/Layout/Layout";
import { Button } from "@/components/ui/button";
import { useDispatch, useSelector } from "react-redux";
import {
  BreadcrumbPathData,
  setBreadcrumbPath,
} from "@/redux/reducer/breadCrumbSlice";
import { seoData, t } from "@/utils";
import { getSelectedLocation } from "@/redux/reducer/globalStateSlice";
import { generateKeywords } from "@/utils/generateKeywords";

// CAHUBB_CATEGORY_BANNER_V14
const listingBanners = {
  "vehicles": {
    "label": "EXPLORE VEHICLES",
    "first": "Buy, Sell & Discover",
    "second": "Your Next Vehicle",
    "description": "Cars, bikes and commercial vehicles.",
    "image": "/ca-hubb-landing-hero/motors.webp"
  },
  "property": {
    "label": "EXPLORE PROPERTY",
    "first": "Find Your Next",
    "second": "Dream Property",
    "description": "Houses, apartments, plots and more.",
    "image": "/ca-hubb-landing-hero/property.webp"
  },
  "electronics": {
    "label": "EXPLORE ELECTRONICS",
    "first": "Discover the Best",
    "second": "in Electronics",
    "description": "Computers, appliances and accessories.",
    "image": "/ca-hubb-landing-hero/electronics-hero.webp"
  },
  "mobiles": {
    "label": "EXPLORE MOBILES",
    "first": "Find Your Next",
    "second": "Mobile Phone",
    "description": "Smartphones and mobile accessories.",
    "image": "/ca-hubb-hero-v85/iphone.jpg"
  },
  "general": {
    "label": "EXPLORE CLASSIFIED ADS",
    "first": "Buy, Sell & Discover",
    "second": "Everything in One Place",
    "description": "Cars, properties, electronics and more easily, safely and quickly.",
    "image": "/ca-hubb-design/listings-marketplace-bg.webp"
  }
};

const Ads = () => {
  const dispatch = useDispatch();
  const searchParams = useCategorySearchParams();
  const newSearchParams = new URLSearchParams(searchParams);
  const BreadcrumbPath = useSelector(BreadcrumbPathData);

  const [view, setView] = useState("grid");
  // CAHUBB LISTINGS V2
  // CAHUBB LISTINGS V3
  const requestSequence = useRef(0);
  const listingTop = useRef(null);
  const PAGE_SIZE = 30;
  const [advertisements, setAdvertisements] = useState({
    data: [],
    currentPage: 1,
    totalPages: 1,
    total: null,
    error: "",
    hasMore: false,
    isLoading: false,
    isLoadMore: false,
  });
  const [featuredTitle, setFeaturedTitle] = useState("");

  const selectedLocation = useSelector(getSelectedLocation);

  const query = searchParams.get("query") || "";
  const slug = backendCategorySlug(searchParams.get("category") || "");
  const country = searchParams.get("country") || "";
  const state = searchParams.get("state") || "";
  const city = searchParams.get("city") || "";
  const area = searchParams.get("area") || "";
  const areaId = Number(searchParams.get("areaId")) || "";
  const lat = Number(searchParams.get("lat"));
  const lng = Number(searchParams.get("lng"));
  const min_price = searchParams.get("min_price")
    ? Number(searchParams.get("min_price"))
    : "";
  const max_price = searchParams.get("max_price")
    ? Number(searchParams.get("max_price"))
    : "";
  const date_posted = searchParams.get("date_posted") || "";
  const km_range = searchParams.get("km_range") || "";
  const sortBy = searchParams.get("sort_by") || "new-to-old";
  const langCode = searchParams.get("lang") || "en";
  const featured_section = searchParams.get("featured_section") || "";

  const isMinPrice =
    min_price !== "" &&
    min_price !== null &&
    min_price !== undefined &&
    min_price >= 0;

  const knownParams = [
    "country",
    "state",
    "city",
    "area",
    "areaId",
    "lat",
    "lng",
    "min_price",
    "max_price",
    "date_posted",
    "km_range",
    "sort_by",
    "category",
    "query",
    "lang",
    "featured_section",
  ];

  const title = useMemo(() => {
    if (BreadcrumbPath.length === 2) {
      return BreadcrumbPath[1]?.name;
    }

    if (BreadcrumbPath.length > 2) {
      const last = BreadcrumbPath[BreadcrumbPath.length - 1]?.name;
      const secondLast = BreadcrumbPath[BreadcrumbPath.length - 2]?.name;
      return `${last} ${t("in")} ${secondLast}`;
    }

    return t("ads");
  }, [BreadcrumbPath, t]);

  const category =
    BreadcrumbPath.length > 1 &&
    BreadcrumbPath[BreadcrumbPath.length - 1]?.name;

  const bannerCategory = useMemo(() => {
    if (!slug) return "general";

    const direct = String(slug).toLowerCase();
    const path = BreadcrumbPath.filter(item => !item.isAllCategories);

    const leaf = path.at(-1);
    const leafSlug = String(leaf?.slug || "")
      .split("/").filter(Boolean).at(-1);

    const verifiedPath = leafSlug &&
      backendCategorySlug(leafSlug) === slug;

    const names = verifiedPath
      ? path.map(item => item.name || "").join(" ").toLowerCase()
      : "";

    const value = direct + " " + names;

    if (/\b(mobiles?|mobile phones?|smartphones?)\b/.test(value))
      return "mobiles";

    if (/\b(vehicles?|motors?|cars?|motorcycles?|bikes?)\b/.test(value))
      return "vehicles";

    if (/\b(property|properties|real estate|houses?|plots?|apartments?|flats?)\b/.test(value))
      return "property";

    if (/\b(electronics|computers?|laptops?|appliances?|cameras?)\b/.test(value))
      return "electronics";

    return "general";
  }, [slug, BreadcrumbPath]);

  const banner = listingBanners[bannerCategory];

  const [customFields, setCustomFields] = useState([]);

  const initialExtraDetails = useMemo(() => {
    const temprorayExtraDet = {};
    Array.from(searchParams.entries() || []).forEach(([key, value]) => {
      if (!knownParams?.includes(key)) {
        temprorayExtraDet[key] = value?.includes(",")
          ? value?.split(",")
          : value;
      }
    });
    return temprorayExtraDet;
  }, [
    JSON.stringify(
      Array.from(searchParams.entries()).filter(
        ([key]) => !knownParams.includes(key)
      )
    ),
  ]);

  const [extraDetails, setExtraDetails] = useState(initialExtraDetails);

  // Count active filters
  const getActiveFilterCount = () => {
    let count = 0;

    // Location filter
    if (country || state || city || areaId) count++;

    // KM Range filter
    if (km_range) count++;

    if (category) count++;

    if (featured_section) count++;

    // Query filter
    if (query) count++;

    // Date Posted filter
    if (date_posted) count++;

    // Price Range filter
    if (isMinPrice && max_price) count++;

    // Extra Details filters
    if (initialExtraDetails && Object.keys(initialExtraDetails).length > 0) {
      count += Object.keys(initialExtraDetails).length;
    }

    return count;
  };

  const activeFilterCount = getActiveFilterCount();

  useEffect(() => {
    const fetchFeaturedSectionData = async () => {
      try {
        const response = await FeaturedSectionApi.getFeaturedSections({
          slug: featured_section,
        });

        if (response?.data?.error === false) {
          setFeaturedTitle(
            response?.data?.data?.[0]?.translated_name ||
            response?.data?.data?.[0]?.title
          );
        } else {
          console.error(response?.data?.message);
        }
      } catch (error) {
        console.error("Error:", error);
      }
    };
    if (featured_section) {
      fetchFeaturedSectionData();
    }
  }, [langCode, featured_section]);

  useEffect(() => {
    if (slug) {
      constructBreadcrumbPath();
    } else {
      dispatch(
        setBreadcrumbPath([
          {
            name: t("allCategories"),
            key: "all-categories",
            slug: "/ads",
            isAllCategories: true,
          },
        ])
      );
      setCustomFields([]);
      setExtraDetails({});
      const fetchSeoSettings = async () => {
        const res = await getSeoSettingsApi.getSeoSettings({
          page: "ad-listing",
        });
        const data = res.data.data[0];
        const title =
          data?.translated_title ||
          data?.title ||
          process.env.NEXT_PUBLIC_META_TITLE;
        const description =
          data?.translated_description ||
          process.env.NEXT_PUBLIC_META_DESCRIPTION;
        const keywords =
          data?.translated_keywords || process.env.NEXT_PUBLIC_META_kEYWORDS;
        const image = data?.image || "";
        const canonicalUrl = seoLanguageUrl(`${process.env.NEXT_PUBLIC_WEB_URL.replace(/\/$/, "")}/ads`, langCode);
        seoData({ title, description, keywords, image, canonicalUrl });
      };
      fetchSeoSettings();
    }
  }, [slug, langCode]);

  const getCustomFieldsData = async (categoryIds) => {
    try {
      const res = await getCustomFieldsApi.getCustomFields({
        category_ids: categoryIds,
        filter: true,
      });
      const data = Array.isArray(res?.data?.data) ? res.data.data : [];
      setCustomFields(data);
      const isShowCustomfieldFilter =
        data.length > 0 &&
        data.some(
          (field) =>
            field.type === "checkbox" ||
            field.type === "radio" ||
            field.type === "dropdown"
        );

      if (isShowCustomfieldFilter) {
        const initialExtraDetails = {};
        data.forEach((field) => {
          const value = searchParams.get(field.id);
          if (value) {
            initialExtraDetails[field.id] =
              field.type === "checkbox" ? value.split(",") : value;
          }
        });
        setExtraDetails(initialExtraDetails);
      } else {
        setExtraDetails({});
      }
    } catch (error) {
      console.log(error);
    }
  };

  const constructBreadcrumbPath = async () => {
    try {
      const res = await getParentCategoriesApi.getPaymentCategories({
        slug,
        tree: 0,
      });
      const data = res?.data?.data || [];
      const selectedCategory = data?.at(-1);
      if (selectedCategory) {
        seoData({
          title:
            selectedCategory?.translated_name || process.env.NEXT_PUBLIC_META_TITLE,
          description:
            selectedCategory?.translated_description ||
            process.env.NEXT_PUBLIC_META_DESCRIPTION,
          keywords:
            generateKeywords(selectedCategory?.translated_description) ||
            process.env.NEXT_PUBLIC_META_kEYWORDS,
          image: selectedCategory?.image,
          canonicalUrl: seoLanguageUrl(`${process.env.NEXT_PUBLIC_WEB_URL.replace(/\/$/, "")}/ads?category=${encodeURIComponent(selectedCategory?.slug)}`, langCode),
        });
      }
      const breadcrumbArray = [
        {
          name: t("allCategories"),
          key: "all-categories",
          slug: "/ads",
          isAllCategories: true,
        },
        ...data.map((item) => ({
          name: item.translated_name,
          key: item.slug,
          slug: `/ads?category=${encodeURIComponent(publicCategorySlug(item.slug))}`,
        })),
      ];
      dispatch(setBreadcrumbPath(breadcrumbArray));
      const categoryIds = data.map((category) => category.id).join(",");
      await getCustomFieldsData(categoryIds);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    getSingleCatItem(1);
  }, [
    lat,
    lng,
    areaId,
    city,
    state,
    country,
    min_price,
    max_price,
    date_posted,
    km_range,
    sortBy,
    initialExtraDetails,
    slug,
    query,
    langCode,
    featured_section,
  ]);

  const getSingleCatItem = async (page) => {
    const requestId = ++requestSequence.current;
    try {
      const parameters = { page, limit: PAGE_SIZE };
      if (sortBy) parameters.sort_by = sortBy;
      if (isMinPrice) parameters.min_price = min_price;
      if (max_price) parameters.max_price = max_price;
      if (date_posted) parameters.posted_since = date_posted;
      if (slug) parameters.category_slug = slug;
      if (initialExtraDetails) parameters.custom_fields = initialExtraDetails;
      if (featured_section) parameters.featured_section_slug = featured_section;

      if (Number(km_range) > 0) {
        parameters.latitude = lat;
        parameters.longitude = lng;
        parameters.radius = km_range;
      } else {
        if (areaId) {
          parameters.area_id = areaId;
        } else if (city) {
          parameters.city = city;
        } else if (state) {
          parameters.state = state;
        } else if (country) {
          parameters.country = country;
        }
      }
      if (query) {
        parameters.search = query;
      }
      setAdvertisements(prev => ({
        ...prev,
        isLoading: true,
        error: ""
      }));

      const res = await allItemApi.getItems(parameters);
      if (requestId !== requestSequence.current) return;

      const payload = res?.data?.data;

      if (
        res?.data?.error !== false ||
        !Array.isArray(payload?.data)
      ) {
        throw new Error("Unable to load listings.");
      }

      if (page === 1 && parameters.search?.trim()) window.caPixel?.send("Search", {}, "search:"+parameters.search.trim());
      let rows = payload.data;
      let total = payload.total == null
        ? null
        : Number(payload.total);

      let totalPages = Math.max(
        1,
        Number(payload.last_page) || 1
      );

      const serverSize = Number(payload.per_page) || PAGE_SIZE;

      // Support APIs that impose their own page size.
      if (serverSize !== PAGE_SIZE) {
        if (total === null || !Number.isFinite(total)) {
          throw new Error("Backend pagination metadata is incomplete.");
        }

        totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

        const offset = (page - 1) * PAGE_SIZE;
        const firstPage = Math.floor(offset / serverSize) + 1;
        const lastPage = Math.min(
          Number(payload.last_page) || 1,
          Math.ceil((offset + PAGE_SIZE) / serverSize)
        );

        let combined = [];

        for (let p = firstPage; p <= lastPage; p++) {
          if (requestId !== requestSequence.current) return;

          const response = p === page
            ? res
            : await allItemApi.getItems({
                ...parameters,
                page: p
              });

          const part = response?.data?.data?.data;

          if (
            response?.data?.error !== false ||
            !Array.isArray(part)
          ) {
            throw new Error("Unable to load listing page.");
          }

          combined.push(...part);
        }

        const startIndex = offset - (firstPage - 1) * serverSize;
        rows = combined.slice(startIndex, startIndex + PAGE_SIZE);
      }

      if (requestId !== requestSequence.current) return;

      setAdvertisements(prev => ({
        ...prev,
        data: rows,
        currentPage: page,
        totalPages,
        total: Number.isFinite(total) ? total : null,
        hasMore: page < totalPages,
        error: ""
      }));
    } catch (error) {
      if (requestId !== requestSequence.current) return;

      console.log(error);

      setAdvertisements(prev => ({
        ...prev,
        data: [],
        error: "Unable to load listings. Please try again."
      }));
    } finally {
      if (requestId === requestSequence.current) {
        setAdvertisements(prev => ({
          ...prev,
          isLoading: false,
          isLoadMore: false
        }));
      }
    }
  };

  const handlePageChange = (page) => {
    if (
      advertisements.isLoading ||
      page < 1 ||
      page > advertisements.totalPages ||
      page === advertisements.currentPage
    ) return;

    getSingleCatItem(page);

    listingTop.current?.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  };

  const handleSortBy = (value) => {
    newSearchParams.set("sort_by", value);
    window.history.pushState(null, "", cleanCategoryUrl(`/ads?${newSearchParams.toString()}`));
  };

  const handleLike = (id) => {
    setAdvertisements(prev => ({ ...prev, data: prev.data.map(item => item.id === id ? { ...item, is_liked: !item.is_liked } : item) }));
  };

  const handleClearLocation = () => {
    newSearchParams.delete("country");
    newSearchParams.delete("state");
    newSearchParams.delete("city");
    newSearchParams.delete("area");
    newSearchParams.delete("areaId");
    newSearchParams.delete("lat");
    newSearchParams.delete("lng");
    newSearchParams.delete("km_range");
    window.history.pushState(null, "", cleanCategoryUrl(`/ads?${newSearchParams.toString()}`));
  };

  const handleClearRange = () => {
    newSearchParams.delete("km_range");
    window.history.pushState(null, "", cleanCategoryUrl(`/ads?${newSearchParams.toString()}`));
  };

  const handleClearDatePosted = () => {
    newSearchParams.delete("date_posted");
    window.history.pushState(null, "", cleanCategoryUrl(`/ads?${newSearchParams.toString()}`));
  };

  const handleClearBudget = () => {
    newSearchParams.delete("min_price");
    newSearchParams.delete("max_price");
    window.history.pushState(null, "", cleanCategoryUrl(`/ads?${newSearchParams.toString()}`));
  };

  const handleClearFeaturedSection = () => {
    newSearchParams.delete("featured_section");
    window.history.pushState(null, "", cleanCategoryUrl(`/ads?${newSearchParams.toString()}`));
  };

  const handleClearCategory = () => {
    newSearchParams.delete("category");
    Object.keys(extraDetails || {})?.forEach((key) => {
      newSearchParams.delete(key);
    });
    window.history.pushState(null, "", cleanCategoryUrl(`/ads?${newSearchParams.toString()}`));
  };

  const handleClearExtraDetail = (keyToRemove) => {
    const updatedExtraDetails = { ...extraDetails };
    delete updatedExtraDetails[keyToRemove];
    setExtraDetails(updatedExtraDetails);

    newSearchParams.delete(keyToRemove);
    window.history.pushState(null, "", cleanCategoryUrl(`/ads?${newSearchParams.toString()}`));
  };

  const handleClearAll = () => {
    newSearchParams.delete("country");
    newSearchParams.delete("state");
    newSearchParams.delete("city");
    newSearchParams.delete("area");
    newSearchParams.delete("areaId");
    newSearchParams.delete("lat");
    newSearchParams.delete("lng");
    newSearchParams.delete("km_range");
    newSearchParams.delete("date_posted");
    newSearchParams.delete("min_price");
    newSearchParams.delete("max_price");
    newSearchParams.delete("category");
    newSearchParams.delete("query");
    newSearchParams.delete("featured_section");
    Object.keys(initialExtraDetails || {})?.forEach((key) => {
      newSearchParams.delete(key);
    });
    setExtraDetails({});
    window.history.pushState(null, "", cleanCategoryUrl(`/ads?${newSearchParams.toString()}`));
  };

  const handleClearQuery = () => {
    newSearchParams.delete("query");
    window.history.pushState(null, "", cleanCategoryUrl(`/ads?${newSearchParams.toString()}`));
  };

  const postedSince =
    date_posted === "all-time"
      ? t("allTime")
      : date_posted === "today"
        ? t("today")
        : date_posted === "within-1-week"
          ? t("within1Week")
          : date_posted === "within-2-week"
            ? t("within2Weeks")
            : date_posted === "within-1-month"
              ? t("within1Month")
              : date_posted === "within-3-month"
                ? t("within3Months")
                : "";

  return (
    <Layout>
      <BreadCrumb />
      <div className="container cah-listings-v2">
        <section className="cah-listings-banner" style={{ "--cah-listing-banner-image": `url("/ca-hubb-design/listings-marketplace-bg.webp")` }}>
          <div className="cah-listings-banner-copy">
            <span>{banner.label}</span>
            <h2 className="cah-balanced-heading">
              <span>{banner.first}</span>
              <span>{banner.second}</span>
            </h2>
            <p>{banner.description}</p>
          </div>

        </section>
        <div className="flex flex-col">
          <div className="cah-listings-topbar" ref={listingTop}>
          <div className="cah-listings-heading">
            <h1>{slug ? title : "All Listings"}</h1>
            {!advertisements.isLoading &&
              !advertisements.error &&
              advertisements.total !== null && (
                <span className="cah-listings-count">
                  {advertisements.total.toLocaleString()} {advertisements.total === 1 ? "Listing" : "Listings"}
                </span>
            )}
          </div>
          <div className="cah-listings-toolbar">
                <div>
                  <div className="flex flex-col md:flex-row  items-start md:items-center gap-2">
                    <div className="flex gap-2 items-center whitespace-nowrap">
                      <TbTransferVertical />
                      {t("sortBy")}
                    </div>
                    <Select value={sortBy} onValueChange={handleSortBy}>
                      <SelectTrigger className="max-w-[180px] font-semibold">
                        <SelectValue
                          placeholder={t("sortBy")}
                          className="font-semibold"
                        />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup className="font-semibold">
                          <SelectItem value="new-to-old">
                            {t("newestToOldest")}
                          </SelectItem>
                          <SelectItem value="old-to-new">
                            {t("oldestToNewest")}
                          </SelectItem>
                          <SelectItem value="price-high-to-low">
                            {t("priceHighToLow")}
                          </SelectItem>
                          <SelectItem value="price-low-to-high">
                            {t("priceLowToHigh")}
                          </SelectItem>
                          <SelectItem value="popular_items">
                            {t("popular")}
                          </SelectItem>
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button" aria-label="List view" aria-pressed={view === "list"} onClick={() => setView("list")}
                    className={`text-muted-foreground p-3 rounded-full ${view === "list" ? "bg-primary text-white" : ""
                      }`}
                  >
                    <CiGrid2H size={22} />
                  </button>
                  <button
                    type="button" aria-label="Grid view" aria-pressed={view === "grid"} onClick={() => setView("grid")}
                    className={` text-muted-foreground  p-3 rounded-full  ${view === "grid" ? "bg-primary text-white" : ""
                      }`}
                  >
                    <IoGrid size={22} />
                  </button>
                </div>
              </div>
          </div>
          <div className="cah-listings-layout">
            <div className="cah-listings-sidebar">
              <Filter
                marketplace={true}
                onReset={handleClearAll}
                customFields={customFields}
                extraDetails={extraDetails}
                setExtraDetails={setExtraDetails}
                newSearchParams={newSearchParams}
                country={country}
                state={state}
                city={city}
                area={area}
              />
              <div className="cah-listings-filter-actions">
                <button
                  type="button"
                  className="cah-listings-reset"
                  onClick={handleClearAll}
                >
                  <RotateCcw size={15} /> Reset Filters
                </button>
              </div>
            </div>
            <div className="cah-listings-results">
              <div className="flex items-center justify-between gap-2">
                <div className="flex gap-2 flex-wrap">
                  {category && (
                    <Badge
                      variant="outline"
                      className="px-4 text-base font-normal py-2 rounded-full flex items-center gap-2 bg-muted"
                    >
                      <span>
                        {t("category")}: {category}
                      </span>
                      <IoIosCloseCircle
                        size={22}
                        className="cursor-pointer "
                        onClick={handleClearCategory}
                      />
                    </Badge>
                  )}

                  {query && (
                    <Badge
                      variant="outline"
                      className="px-4 text-base font-normal py-2 rounded-full flex items-center gap-2 bg-muted"
                    >
                      <span>
                        {t("search")}: {query}
                      </span>
                      <IoIosCloseCircle
                        size={22}
                        className="cursor-pointer "
                        onClick={handleClearQuery}
                      />
                    </Badge>
                  )}

                  {(country || state || city || area) && (
                    <Badge
                      variant="outline"
                      className="px-4 text-base font-normal py-2 rounded-full flex items-center gap-2 bg-muted"
                    >
                      <span>
                        {t("location")}:{" "}
                        {[area, city, state, country]
                          .filter(Boolean)
                          .join(", ")}
                      </span>
                      <IoIosCloseCircle
                        size={22}
                        className="cursor-pointer "
                        onClick={handleClearLocation}
                      />
                    </Badge>
                  )}
                  {Number(km_range) > 0 && (
                    <Badge
                      variant="outline"
                      className="px-4 text-base font-normal py-2 rounded-full flex items-center gap-2 bg-muted"
                    >
                      <span>
                        {t("nearByRange")}: {km_range} KM
                      </span>
                      <IoIosCloseCircle
                        size={22}
                        className="cursor-pointer "
                        onClick={handleClearRange}
                      />
                    </Badge>
                  )}

                  {date_posted && (
                    <Badge
                      variant="outline"
                      className="px-4 text-base font-normal py-2 rounded-full flex items-center gap-2 bg-muted"
                    >
                      <span>
                        {t("datePosted")}: {postedSince}
                      </span>
                      <IoIosCloseCircle
                        size={22}
                        className="cursor-pointer "
                        onClick={handleClearDatePosted}
                      />
                    </Badge>
                  )}

                  {isMinPrice && max_price && (
                    <Badge
                      variant="outline"
                      className="px-4 text-base font-normal py-2 rounded-full flex items-center gap-2 bg-muted"
                    >
                      <span>
                        {t("budget")}: {min_price}-{max_price}
                      </span>
                      <IoIosCloseCircle
                        size={22}
                        className="cursor-pointer "
                        onClick={handleClearBudget}
                      />
                    </Badge>
                  )}

                  {featured_section && (
                    <Badge
                      variant="outline"
                      className="px-4 text-base font-normal py-2 rounded-full flex items-center gap-2 bg-muted"
                    >
                      <span>
                        {t("featuredSection")}: {featuredTitle}
                      </span>
                      <IoIosCloseCircle
                        size={22}
                        className="cursor-pointer "
                        onClick={handleClearFeaturedSection}
                      />
                    </Badge>
                  )}
                  {initialExtraDetails &&
                    Object.entries(initialExtraDetails || {}).map(
                      ([key, value]) => {
                        const field = customFields.find(
                          (f) => f.id.toString() === key.toString()
                        );

                        const fieldName = field?.translated_name || field?.name;

                        // Function to get translated value
                        const getTranslatedValue = (val) => {
                          if (!field?.values || !field?.translated_value)
                            return val;
                          const idx = field.values.indexOf(val);
                          return idx !== -1 ? field.translated_value[idx] : val;
                        };

                        const displayValue = Array.isArray(value)
                          ? value.map((v) => getTranslatedValue(v)).join(", ")
                          : getTranslatedValue(value);

                        return (
                          <Badge
                            key={key}
                            variant="outline"
                            className="px-4 text-base font-normal py-2 rounded-full flex items-center gap-2 bg-muted"
                          >
                            <span>
                              {fieldName}: {displayValue}
                            </span>
                            <IoIosCloseCircle
                              size={22}
                              className="cursor-pointer"
                              onClick={() => handleClearExtraDetail(key)}
                            />
                          </Badge>
                        );
                      }
                    )}
                </div>
                {activeFilterCount > 1 && (
                  <button
                    className="text-primary whitespace-nowrap"
                    onClick={handleClearAll}
                  >
                    {t("clearAll")}
                  </button>
                )}
              </div>

              <div className={`cah-listings-grid ${view === "list" ? "is-list" : ""}`}>
                {advertisements?.isLoading ? (
                  Array.from({ length: 6 }).map((_, index) =>
                    view === "list" ? (
                      <div className="col-span-12" key={index}>
                        <ProductHorizontalCardSkeleton />
                      </div>
                    ) : (
                      <div
                        key={index}
                        className="cah-listing-card-wrap"
                      >
                        <ProductCardSkeleton />
                      </div>
                    )
                  )
                ) : advertisements.data && advertisements.data.length > 0 ? (
                  advertisements.data?.map((item, index) =>
                    view === "list" ? (
                      <div className="col-span-12" key={index}>
                        <ProductHorizontalCard
                          item={item}
                          handleLike={handleLike}
                        />
                      </div>
                    ) : (
                      <div
                        className="cah-listing-card-wrap"
                        key={index}
                      >
                        <>
                          <ProductCard item={item} handleLike={handleLike} marketplace={true} />
                          {(item?.category?.translated_name || item?.category?.name) && (
                            <span className="cah-listing-category">
                              {(() => { const { label, Icon } = listingCategory(item.category); return <><Icon size={13} />{label}</>; })()}
                            </span>
                          )}
                        </>
                      </div>
                    )
                  )
                ) : (
                  <div className="col-span-12">
                    <div className="cah-listings-empty">
                      {advertisements.error ? (
                        <>
                          <h3>{advertisements.error}</h3>
                          <button
                            type="button"
                            onClick={() => getSingleCatItem(1)}
                          >
                            Retry
                          </button>
                        </>
                      ) : (
                        <>
                          <NoData name={t("advertisement")} />

                          <button type="button" onClick={handleClearAll}>
                            Clear Filters
                          </button>
                        </>
                      )}
                  </div>
                  </div>
                )}
              </div>
              {!advertisements.isLoading &&
                !advertisements.error &&
                advertisements.data.length > 0 && (
                  <div className="cah-listings-pagination">
                    <ListingPagination
                      currentPage={advertisements.currentPage}
                      totalPages={advertisements.totalPages}
                      onPageChange={handlePageChange}
                    />
                    <span className="cah-page-size">30 per page</span>
                  </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Ads;
