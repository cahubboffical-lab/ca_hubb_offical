"use client";
import { seoLanguageUrl } from "@/lib/seo-language-url";
import { getCurrentLangCode } from "@/redux/reducer/languageSlice";
import { getDefaultLanguageCode } from "@/redux/reducer/settingSlice";
import { useRouter } from "next/navigation";
import { useSelector } from "react-redux";

export const useNavigate = () => {
  const router = useRouter();
  const currentLangCode = useSelector(getCurrentLangCode);
  const defaultLangCode = useSelector(getDefaultLanguageCode);

  const langCode = currentLangCode || defaultLangCode;

  const navigate = (path, options = {}) => {
    router.push(seoLanguageUrl(path, langCode), options);
  };

  return { navigate };
};
