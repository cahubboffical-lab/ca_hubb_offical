"use client";
import { seoLanguageUrl } from "@/lib/seo-language-url";
import { getCurrentLangCode } from "@/redux/reducer/languageSlice";
import { getDefaultLanguageCode } from "@/redux/reducer/settingSlice";
import Link from "next/link";
import { useSelector } from "react-redux";

const CustomLink = ({ href, children, ...props }) => {
  const defaultLangCode = useSelector(getDefaultLanguageCode);
  const currentLangCode = useSelector(getCurrentLangCode);

  const langCode = currentLangCode || defaultLangCode;

  const newHref = seoLanguageUrl(href, langCode);

  return (
    <Link href={newHref} {...props}>
      {children}
    </Link>
  );
};

export default CustomLink;
