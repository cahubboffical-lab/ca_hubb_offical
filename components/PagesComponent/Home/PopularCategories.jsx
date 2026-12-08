"use client";
import { useSelector } from "react-redux";
import PopularCategoriesSkeleton from "./PopularCategoriesSkeleton.jsx";
import PopularCategoryCard from "@/components/PagesComponent/Home/PopularCategoryCard";
import { t } from "@/utils";
import { getIsRtl } from "@/redux/reducer/languageSlice.js";
import { Loader2 } from "lucide-react";
import useGetCategories from "@/components/Layout/useGetCategories.jsx";

const slugify = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-_]/g, "");

const PopularCategories = () => {
  const {
    cateData,
    getCategories,
    isCatLoading,
    isCatLoadMore,
    catLastPage,
    catCurrentPage,
  } = useGetCategories();

  const isRTL = useSelector(getIsRtl);
  const canLoadMore = Number(catCurrentPage) < Number(catLastPage);

  const loadMore = async () => {
    if (!isCatLoadMore && canLoadMore) {
      await getCategories(Number(catCurrentPage) + 1);
    }
  };

  if (isCatLoading && !cateData?.length) {
    return <PopularCategoriesSkeleton />;
  }

  if (!cateData?.length) return null;

  return (
    <section className="container mt-12 ca-popular-categories" dir={isRTL ? "rtl" : "ltr"}>
      <div className="ca-popular-heading">
        <h5 className="text-xl sm:text-2xl font-medium">{t("popularCategories")}</h5>
      </div>

      <div className="ca-popular-grid">
        {cateData.map((item) => {
          const translatedName = item?.translated_name || item?.name || "category";
          const slug = item?.slug || slugify(translatedName);
          return (
            <div
              className="ca-popular-grid-item"
              key={item?.id}
              data-category-slug={slug}
              data-category-name={String(translatedName).toLowerCase()}
            >
              <PopularCategoryCard item={item} />
            </div>
          );
        })}
      </div>

      {canLoadMore && (
        <div className="ca-popular-load-wrap">
          <button
            type="button"
            className="ca-popular-load-more"
            disabled={isCatLoadMore}
            onClick={loadMore}
            aria-busy={isCatLoadMore}
          >
            {isCatLoadMore && <Loader2 size={17} className="animate-spin" />}
            {isCatLoadMore ? "Loading categories..." : "Show more categories"}
          </button>
        </div>
      )}
    </section>
  );
};

export default PopularCategories;