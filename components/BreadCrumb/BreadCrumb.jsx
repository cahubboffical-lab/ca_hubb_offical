"use client";
import { cleanCategoryUrl } from "@/lib/seo-clean-category";
import { useCategorySearchParams } from "@/lib/use-category-search-params";
import { seoLanguageUrl } from "@/lib/seo-language-url";
import { Fragment } from "react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { useSelector } from "react-redux";
import { t } from "@/utils";
import { useSearchParams } from "next/navigation";
import CustomLink from "@/components/Common/CustomLink";
import { getCurrentLangCode } from "@/redux/reducer/languageSlice";

const BreadCrumb = ({ title2, parentLink }) => {
  const langCode = useSelector(getCurrentLangCode);
  const searchParams = useCategorySearchParams();
  const BreadcrumbPath = useSelector(
    (state) => state.BreadcrumbPath.BreadcrumbPath
  );

  const items = [
    {
      title: t("home"),
      key: "home",
      href: "/",
      isLink: true,
    },
    ...(title2 && parentLink
      ? [{
          title: parentLink.title,
          key: "custom-parent",
          href: parentLink.href,
          isLink: true,
        }]
      : []),
    ...(title2
      ? [
          {
            title: title2,
            key: "custom",
            isLink: false,
          },
        ]
      : BreadcrumbPath && BreadcrumbPath.length > 0
      ? BreadcrumbPath.map((crumb, index) => {
          const isLast = index === BreadcrumbPath.length - 1;
          return {
            title: crumb.name,
            key: index + 1,
            href: crumb?.slug,
            isLink: !isLast && !crumb.isCurrent,
            onClick: (e) => {
              e.preventDefault();
              if (crumb.isAllCategories) {
                // For "All Categories", preserve other URL parameters but remove category
                const newSearchParams = new URLSearchParams(searchParams);
                newSearchParams.delete("category");
                newSearchParams.set("lang", langCode);
                const newUrl = seoLanguageUrl(`/ads?${newSearchParams.toString()}`, langCode);
                window.history.pushState(null, "", cleanCategoryUrl(newUrl));
              } else {
                // ✅ ensure lang param is present
                const newSearchParams = new URLSearchParams(searchParams);
                newSearchParams.set("lang", langCode);

                // if crumb.slug already has query params, merge them
                let newUrl = seoLanguageUrl(crumb.slug, langCode);

                window.history.pushState(null, "", cleanCategoryUrl(newUrl));
              }
            },
          };
        })
      : []),
  ];

  return (
    <div className="bg-muted">
      <div className="container py-5" style={{ width: "100%", maxWidth: "1310px", marginInline: "auto", paddingInline: "16px", boxSizing: "border-box" }}>
        <Breadcrumb>
          <BreadcrumbList>
            {items?.map((item, index) => {
              return (
                <Fragment key={index}>
                  <BreadcrumbItem>
                    {item.isLink && item.onClick ? (
                      <BreadcrumbLink
                        href="#"
                        className="text-black"
                        onClick={(e) => {
                          e.preventDefault();
                          item.onClick(e);
                        }}
                      >
                        {item.title}
                      </BreadcrumbLink>
                    ) : item.isLink ? (
                      <CustomLink href={item?.href} passHref>
                        <BreadcrumbLink asChild className="text-black">
                          <span>{item.title}</span>
                        </BreadcrumbLink>
                      </CustomLink>
                    ) : (
                      <p className="text-black">{item.title}</p>
                    )}
                  </BreadcrumbItem>
                  {index !== items?.length - 1 && <BreadcrumbSeparator />}
                </Fragment>
              );
            })}
          </BreadcrumbList>
        </Breadcrumb>
      </div>
    </div>
  );
};

export default BreadCrumb;
