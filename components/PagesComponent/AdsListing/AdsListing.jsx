"use client";
import { useEffect, useRef, useState } from "react";
import ComponentOne from "./ComponentOne";
import ListingMethod from "./ListingMethod";
import ListingAssistant from "./ListingAssistant";
import {
  addItemApi,
  getLimitsApi,
  categoryApi,
  getCurrenciesApi,
  getCustomFieldsApi,
  getParentCategoriesApi,
} from "@/utils/api";
import ComponentTwo from "./ComponentTwo";
import {
  filterNonDefaultTranslations,
  getDefaultCountryCode,
  isValidURL,
  prepareCustomFieldFiles,
  prepareCustomFieldTranslations,
  t,
  validateExtraDetails,
} from "@/utils";
import { toast } from "sonner";
import { invalidWords } from "@/lib/caListingWords.mjs";
import ComponentThree from "./ComponentThree";
import ComponentFour from "./ComponentFour";
import ComponentFive from "./ComponentFive";
import { useSelector } from "react-redux";
import AdSuccessModal from "./AdSuccessModal";
import BreadCrumb from "@/components/BreadCrumb/BreadCrumb";
import Layout from "@/components/Layout/Layout";
import Checkauth from "@/HOC/Checkauth";
import { CurrentLanguageData } from "@/redux/reducer/languageSlice";
import AdLanguageSelector from "./AdLanguageSelector";
import {
  getDefaultLanguageCode,
  getIsFreAdListing,
  getLanguages,
} from "@/redux/reducer/settingSlice";
import { userSignUpData } from "@/redux/reducer/authSlice";
import { isValidPhoneNumber } from "libphonenumber-js/max";
import { getCurrentCountry } from "@/redux/reducer/locationSlice";

const AdsListing = () => {
  // CAHUBB_CATEGORY_SUBSCRIPTION_V1
  const IsFreeAdListing = useSelector(getIsFreAdListing);
  const checkingListingPackage = useRef(false);

  const verifyNormalListingPackage = async () => {
    if (IsFreeAdListing) return true;

    if (checkingListingPackage.current) return false;
    checkingListingPackage.current = true;

    try {
      const res = await getLimitsApi.getLimits({
        package_type: "item_listing",
      });

      if (res?.data?.error === false) {
        return true;
      }

      if (res?.data?.error === true) {
        toast.error(t("purchasePlan"));
        window.location.assign("/subscription");
        return false;
      }

      toast.error("Unable to verify your subscription. Please try again.");
      return false;
    } catch (error) {
      console.error("Listing subscription verification:", error);
      toast.error("Unable to verify your subscription. Please try again.");
      return false;
    } finally {
      checkingListingPackage.current = false;
    }
  };

  const isShortStayCategory = (category) => {
    const normalize = (value) =>
      String(value || "").trim().toLowerCase().replace(/[-_]+/g, " ");

    return normalize(category?.name) === "short stay" ||
           normalize(category?.slug) === "short stay";
  };
  const initialCategoryHandled = useRef(false);
  const CurrentLanguage = useSelector(CurrentLanguageData);
  const currentCountry = useSelector(getCurrentCountry);
  const [step, setStep] = useState(1);
  const [categories, setCategories] = useState();
  const [categoriesLoading, setCategoriesLoading] = useState(false);
  const [isLoadMoreCat, setIsLoadMoreCat] = useState(false);
  const [categoryPath, setCategoryPath] = useState([]);
  const [listingMethod, setListingMethod] = useState(null);

  const schemaRequest = useRef(0);
  const [schemaError,setSchemaError] = useState("");
  const [lastDraft,setLastDraft] = useState(null);
  const [aiFieldsReady, setAiFieldsReady] = useState("");
  const choosingMethod = listingMethod === null;
  const [currentPage, setCurrentPage] = useState();
  const [lastPage, setLastPage] = useState();
  const [disabledTab, setDisabledTab] = useState({
    categoryTab: false,
    detailTab: true,
    extraDetailTabl: true,
    images: true,
    location: true,
  });
  const [customFields, setCustomFields] = useState([]);
  const [filePreviews, setFilePreviews] = useState({});
  const [uploadedImages, setUploadedImages] = useState([]);
  const [otherImages, setOtherImages] = useState([]);
  const [location, setLocation] = useState({});
  const [currencies, setCurrencies] = useState([]);
  const [isAdPlaced, setIsAdPlaced] = useState(false);
  const [openSuccessModal, setOpenSuccessModal] = useState(false);
  const [createdAdSlug, setCreatedAdSlug] = useState("");
  const userData = useSelector(userSignUpData);

  const languages = useSelector(getLanguages);
  const defaultLanguageCode = useSelector(getDefaultLanguageCode);
  const defaultLangId = languages?.find(
    (lang) => lang.code === defaultLanguageCode
  )?.id;

  const [extraDetails, setExtraDetails] = useState({
    [defaultLangId]: {},
  });
  const [langId, setLangId] = useState(defaultLangId);

  const countryCode =
    userData?.country_code?.replace("+", "") || getDefaultCountryCode();
  const mobile = userData?.mobile || "";
  const regionCode =
    userData?.region_code?.toLowerCase() ||
    process.env.NEXT_PUBLIC_DEFAULT_COUNTRY?.toLowerCase() ||
    "in";

  const [translations, setTranslations] = useState({
    [langId]: {
      contact: mobile,
      country_code: countryCode,
      region_code: regionCode,
    },
  });
  const hasTextbox = customFields.some((field) => field.type === "textbox");

  const defaultDetails = translations[defaultLangId] || {};
  const currentDetails = translations[langId] || {};
  const currentExtraDetails = extraDetails[langId] || {};

  const is_job_category =
    Number(categoryPath[categoryPath.length - 1]?.is_job_category) === 1;
  const isPriceOptional =
    Number(categoryPath[categoryPath.length - 1]?.price_optional) === 1;

  const allCategoryIdsString = categoryPath
    .map((category) => category.id)
    .join(",");
  const resumeKey = userData?.id ? "ca-listing-resume:"+userData.id : "";
  useEffect(()=>{
    try {setLastDraft(resumeKey ? JSON.parse(sessionStorage.getItem(resumeKey)) : null);}
    catch {setLastDraft(null);}
  },[resumeKey]);
  function rememberDraft(info){
    if(!resumeKey) return;
    setLastDraft(info);
    try {
      if(info) sessionStorage.setItem(resumeKey,JSON.stringify(info));
      else sessionStorage.removeItem(resumeKey);
    } catch { /* The user can still reselect the same category. */ }
  }
  const guided = listingMethod === "chat" || listingMethod === "voice";
  const draftKey = "listing-chat-v1:"+userData?.id+":"+allCategoryIdsString;
  async function resumeCategory(){
    try {
      const path=[];
      for(const id of lastDraft.ids){
        let page=1, found;
        do {
          const result=await categoryApi.getCategory({listing:1,category_id:path.at(-1)?.id??null,page});
          const payload=result?.data?.data;
          found=payload?.data?.find(c=>String(c.id)===String(id));
          if(found||page>=Number(payload?.last_page||1)) break;
          page++;
        } while(page<=100);
        if(!found) throw Error();
        path.push(found);
      }
      if(!path.length || Number(path.at(-1).subcategories_count)!==0) throw Error();

      if (path.some(isShortStayCategory)) {
        window.location.assign("/property/short-stay/host/new/smart" + (guided ? "?mode=" + listingMethod : ""));
        return;
      }

      if (!(await verifyNormalListingPackage())) return;
      setCategoryPath(path);
      setListingMethod(lastDraft.mode==="voice"?"voice":"chat");
      setStep(2);
      setDisabledTab({categoryTab:true,detailTab:false,extraDetailTabl:false,images:false,location:false});
    } catch {toast.error("Please select the saved category again to resume.");}
  }
  let lastItemId = categoryPath[categoryPath.length - 1]?.id;

  useEffect(() => {
    if (step !== 1) return;

    let active = true;

    const initializeCategories = async () => {
      if (initialCategoryHandled.current) {
        handleFetchCategories(categoryPath.at(-1));
        return;
      }

      const requestedCategory =
        new URLSearchParams(window.location.search).get("category");

      const allowedCategories = [
        "cars-vehicles",
        "property",
        "electronics"
      ];

      if (!allowedCategories.includes(requestedCategory)) {
        initialCategoryHandled.current = true;
        handleFetchCategories();
        return;
      }

      setCategoriesLoading(true);

      try {
        let page = 1;
        let rootCategory = null;

        while (active) {
          const res = await categoryApi.getCategory({
            listing: 1,
            page
          });

          if (!active) return;

          const payload = res?.data?.data;

          if (
            res?.data?.error !== false ||
            !Array.isArray(payload?.data)
          ) {
            throw new Error("Unable to load listing categories");
          }

          rootCategory = payload.data.find(
            item => String(item?.slug || "").toLowerCase()
              === requestedCategory
          );

          if (rootCategory) break;

          const lastPage = Number(payload.last_page) || 1;

          if (page >= lastPage) break;

          page++;
        }

        if (!active) return;

        initialCategoryHandled.current = true;

        if (rootCategory) {
          await handleFetchCategories(rootCategory, true);
        } else {
          toast.error("Category unavailable. Please select a category.");
          await handleFetchCategories();
        }
      } catch (error) {
        if (!active) return;

        initialCategoryHandled.current = true;
        console.error("Listing category initialization:", error);

        await handleFetchCategories();
      } finally {
        if (active) setCategoriesLoading(false);
      }
    };

    initializeCategories();

    return () => {
      active = false;
    };
  }, [CurrentLanguage.id]);

  useEffect(() => {
    if (step !== 1 && allCategoryIdsString) {
      getCustomFieldsData();
    }
  }, [allCategoryIdsString, CurrentLanguage.id, step !== 1]);

  useEffect(() => {
    // Update category path translations when language changes
    if (categoryPath.length > 0) {
      const lastCategoryId = categoryPath[categoryPath.length - 1]?.id;
      if (lastCategoryId) {
        getParentCategoriesApi
          .getPaymentCategories({
            child_category_id: lastCategoryId,
          })
          .then((res) => {
            const updatedPath = res?.data?.data;
            if (updatedPath?.length > 0) {
              setCategoryPath(updatedPath);
            }
          })
          .catch((err) => {
            console.log("Error updating category path:", err);
          });
      }
    }
  }, [CurrentLanguage.id]);

  useEffect(() => {
    getCurrencies();
  }, [countryCode]);

  const getCurrencies = async () => {
    try {
      let params = {};

      if (currentCountry) {
        params.country = currentCountry;
      }
      const res = await getCurrenciesApi.getCurrencies(params);
      const currenciesData = res?.data?.data || [];
      setCurrencies(currenciesData);
      // ÃƒÂ°Ã…Â¸Ã…Â¡Ã‚Â« IMPORTANT: If no currencies, REMOVE currency_id
      if (currenciesData.length === 0) {
        setTranslations((prev) => {
          const updated = { ...prev };

          if (updated[langId]?.currency_id) {
            delete updated[langId].currency_id;
          }

          return updated;
        });
        return;
      }
      // ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ Normal case: set default currency
      const defaultCurrency =
        currenciesData.find((c) => c.selected == 1) || currenciesData[0];

      if (defaultCurrency && !translations[langId]?.currency_id) {
        setTranslations((prev) => ({
          ...prev,
          [langId]: {
            ...prev[langId],
            currency_id: defaultCurrency.id,
          },
        }));
      }
    } catch (error) {
      console.log("error", error);
    }
  };

  const handleFetchCategories = async (
    category,
    isWaitForApiResToUpdatePath = false
  ) => {
    if (isWaitForApiResToUpdatePath && category) {
      if (isShortStayCategory(category)) {
        window.location.assign("/property/short-stay/host/new/smart" + (guided ? "?mode=" + listingMethod : ""));
        return;
      }

      if (Number(category.subcategories_count) === 0) {
        const permitted = await verifyNormalListingPackage();
        if (!permitted) return;
      }
    }
    setCategoriesLoading(true);
    try {
      const categoryId = category ? category?.id : null;

      const res = await categoryApi.getCategory({
        category_id: categoryId,
        listing: 1,
      });
      if (res?.data?.error === false) {
        const data = res?.data?.data?.data;
        setCategories(data);
        setCurrentPage(res?.data?.data?.current_page);
        setLastPage(res?.data?.data?.last_page);
        if (isWaitForApiResToUpdatePath) {
          setCategoryPath((prevPath) => [...prevPath, category]);
          if (category.subcategories_count == 0) {
            setStep(2);
            setDisabledTab({
              categoryTab: true,
              detailTab: false,
              extraDetailTabl: false,
              images: false,
              location: false,
            });
          }
        } else {
          const index = categoryPath.findIndex(
            (item) => item.id === category?.id
          );
          setCategoryPath((prevPath) => prevPath.slice(0, index + 1));
        }
      } else {
        toast.error(res?.data?.message);
      }
    } catch (error) {
      console.log("error", error);
    } finally {
      setCategoriesLoading(false);
    }
  };

  const getCustomFieldsData = async () => {
    const request = ++schemaRequest.current;
    setSchemaError("");
    setAiFieldsReady("");
    try {
      const res = await getCustomFieldsApi.getCustomFields({
        category_ids: allCategoryIdsString,
      });
      const data = res?.data?.data;
      if (request !== schemaRequest.current) return;
      if (res?.data?.error || !Array.isArray(data)) throw new Error("Unable to load category fields.");
      setCustomFields(data);
      setAiFieldsReady(allCategoryIdsString);

      const initializedDetails = {};

      languages.forEach((lang) => {
        const langFields = {};

        data.forEach((item) => {
          if (lang.id !== defaultLangId && item.type !== "textbox") return;

          let initialValue = "";
          switch (item.type) {
            case "checkbox":
            case "radio":
              initialValue = [];
              break;
            case "fileinput":
              initialValue = null;
              break;
            case "dropdown":
            case "textbox":
            case "number":
            case "text":
              initialValue = "";
              break;
            default:
              break;
          }
          langFields[item.id] = initialValue;
        });
        initializedDetails[lang.id] = langFields;
      });
      setExtraDetails(initializedDetails);
    } catch (error) {
      if(request === schemaRequest.current) setSchemaError("Could not load the category questions.");
    }
  };

  const handleCategoryTabClick = async (category) => {
    const categoryName = String(category?.name || "")
        .trim().toLowerCase().replace(/[-_]+/g, " ");

    const categorySlug = String(category?.slug || "")
        .trim().toLowerCase().replace(/[-_]+/g, " ");

    if (categoryName === "short stay" || categorySlug === "short stay") {
        window.location.assign("/property/short-stay/host/new/smart" + (guided ? "?mode=" + listingMethod : ""));
        return;
    }
    await handleFetchCategories(category, true);
  };

  const handleSelectedTabClick = (id) => {
    ++schemaRequest.current;
    setCustomFields([]);
    setAiFieldsReady("");

    setLangId(defaultLangId);
    setTranslations({
      [defaultLangId]: {
        contact: mobile,
        country_code: countryCode,
        region_code: regionCode,
      },
    });
    setExtraDetails({
      [defaultLangId]: {},
    });
    if (step !== 1) {
      setStep(1);
      setDisabledTab({
        categoryTab: false,
        detailTab: true,
        extraDetailTabl: true,
        images: true,
        location: true,
      });
    }
    // ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ SINGLE CATEGORY EDGE CASE

    const index = categoryPath.findIndex((item) => item.id === id);

    if (index === 0) {
      setCategoryPath([]);
      // Fetch root / all categories
      handleFetchCategories(null);
      return;
    }

    // ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ NORMAL BACK-NAVIGATION FLOW
    const secondLast = categoryPath[index - 1];

    if (secondLast) {
      handleFetchCategories(secondLast);
    }
  };

  const handleDetailsSubmit = () => {
    if (customFields?.length === 0) {
      setStep(4);
    } else {
      setStep(3);
    }
  };
  const SLUG_RE = /^[a-z0-9-]+$/i;
  const isEmpty = (x) => !x || !x.toString().trim();
  const isNegative = (n) => Number(n) < 0;

  const handleFullSubmission = () => {
    const invalid = invalidWords(translations);
    if (invalid) {
      const selected = typeof defaultLangId === "number" && /^\d+$/.test(invalid.language) ? Number(invalid.language) : invalid.language;
      setLangId(selected);
      setStep(2);
      toast.error(invalid.message);
      return;
    }
    const {
      name,
      description,
      price,
      slug,
      contact,
      video_link,
      min_salary,
      max_salary,
      country_code,
    } = defaultDetails;

    // Step 1: Must pick a category
    const catId = categoryPath.at(-1)?.id;

    if (!catId) {
      toast.error(t("selectCategory"));
      return setStep(1);
    }
    // Step 2: Get data for default (selected) language
    if (isEmpty(name) || isEmpty(description)) {
      toast.error(t("completeDetails")); // Title, desc, phone required
      return setStep(2);
    }

    // ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ Validate phone number ONLY if user entered one as it is optional
    if (Boolean(contact) && !isValidPhoneNumber(`+${country_code}${contact}`)) {
      toast.error(t("invalidPhoneNumber"));
      return setStep(2);
    }

    // Step 3: Validate job or price fields
    if (is_job_category) {
      const min = min_salary ? Number(min_salary) : null;
      const max = max_salary ? Number(max_salary) : null;

      if (min !== null && min < 0) {
        toast.error(t("enterValidSalaryMin"));
        return setStep(2);
      }
      if (max !== null && max < 0) {
        toast.error(t("enterValidSalaryMax"));
        return setStep(2);
      }
      if (min !== null && max !== null) {
        if (min === max) {
          toast.error(t("salaryMinCannotBeEqualMax"));
          return setStep(2);
        }
        if (min > max) {
          toast.error(t("salaryMinCannotBeGreaterThanMax"));
          return setStep(2);
        }
      }
    } else {
      if (!isPriceOptional && isEmpty(price)) {
        toast.error(t("completeDetails")); // Price is required
        return setStep(2);
      }
      if (!isEmpty(price) && !/^[0-9]{1,10}$/.test(String(price))) {
        toast.error(t("enterValidPrice"));
        return setStep(2);
      }
    }

    // Step 4: Video URL check
    if (!isEmpty(video_link) && !isValidURL(video_link)) {
      toast.error(t("enterValidUrl"));
      return setStep(2);
    }

    // Step 5: Slug validation
    if (!isEmpty(slug) && !SLUG_RE.test(slug.trim())) {
      toast.error(t("addValidSlug"));
      return setStep(2);
    }

    if (
      customFields.length !== 0 &&
      !validateExtraDetails({
        languages,
        defaultLangId,
        extraDetails,
        customFields,
        filePreviews,
      })
    ) {
      return setStep(3);
    }
    if (uploadedImages.length === 0) {
      toast.error(t("uploadMainPicture"));
      setStep(4);
      return;
    }

    if (
      !location?.country ||
      !location?.state ||
      !location?.city ||
      !location?.formattedAddress
    ) {
      toast.error(t("pleaseSelectCity"));
      return;
    }
    postAd();
  };

  const postAd = async (review) => {
    if (categoryPath.some(isShortStayCategory)) {
      window.location.assign("/property/short-stay/host/new/smart" + (guided ? "?mode=" + listingMethod : ""));
      if (review) throw Error("Continue through the Short Stay listing form.");
      return;
    }

    if (!(await verifyNormalListingPackage())) {
      if (review) throw Error("A valid listing subscription is required.");
      return;
    }
    const details = review?.details ?? defaultDetails;
    const extras = review?.extras ?? extraDetails;
    const place = review?.location ?? location;
    const cover = review?.cover ?? uploadedImages;
    const gallery = review?.gallery ?? otherImages;
    if (review) {
      const invalid = invalidWords({[defaultLangId]:details});
      if(invalid) throw Error(invalid.message);
      if(!validateExtraDetails({languages,defaultLangId,extraDetails:extras,customFields,filePreviews:{}}))
        throw Error("Review the category answers.");
    }
    const catId = categoryPath.at(-1)?.id;
    const customFieldTranslations =
      prepareCustomFieldTranslations(extras);

    const customFieldFiles = prepareCustomFieldFiles(
      extras,
      defaultLangId
    );
    const nonDefaultTranslations = filterNonDefaultTranslations(
      review ? {} : translations,
      defaultLangId
    );

    const allData = {
      name: details.name,
      slug: details.slug.trim(),
      description: details?.description,
      category_id: catId,
      all_category_ids: allCategoryIdsString,
      price: details.price,
      contact: details.contact,
      video_link: details?.video_link,
      // custom_fields: transformedCustomFields,
      image: cover[0],
      gallery_images: gallery,
      address: place?.formattedAddress,
      latitude: place?.lat,
      longitude: place?.long,
      custom_field_files: customFieldFiles,
      country: place?.country,
      state: place?.state,
      city: place?.city,
      ...(place?.area_id ? { area_id: Number(place?.area_id) } : {}),
      ...(Object.keys(nonDefaultTranslations).length > 0 && {
        translations: nonDefaultTranslations,
      }),
      ...(Object.keys(customFieldTranslations).length > 0 && {
        custom_field_translations: customFieldTranslations,
      }),
      ...(details?.currency_id && {
        currency_id: details?.currency_id,
      }),
      region_code: details?.region_code?.toUpperCase() || "",
    };
    if (is_job_category) {
      // Only add salary fields if they're provided
      if (details.min_salary) {
        allData.min_salary = details.min_salary;
      }
      if (details.max_salary) {
        allData.max_salary = details.max_salary;
      }
    } else {
      allData.price = details.price;
    }

    try {
      setIsAdPlaced(true);
      const res = await addItemApi.addItem(allData);
      if (res?.data?.error === false) {
        const created = res.data.data?.[0] ?? res.data.data;
        if(review && !created?.id && !created?.slug)
          throw Error("The server did not return a listing ID. Check My Ads before retrying.");
        try { window.caPixel?.send("AdPosted",created?.id ? {content_ids:[String(created.id)]} : {},created?.id ? "post:"+created.id : undefined); } catch { /* Analytics must not resubmit a saved listing. */ }
        setOpenSuccessModal(true);
        setCreatedAdSlug(created?.slug || created?.id || "");
        return created;
      } else {
        if(review) throw Error(res?.data?.message || "Listing was not saved.");
        toast.error(res?.data?.message);
      }
    } catch (error) {
      if(review) throw Error(error?.response?.data?.message || error.message || "Unable to confirm submission.");
      console.error(error);
    } finally {
      setIsAdPlaced(false);
    }
  };

  const handleGoBack = () => {
    setStep((prev) => {
      if (customFields.length === 0 && step === 4) {
        return prev - 2;
      } else {
        return prev - 1;
      }
    });
  };

  const fetchMoreCategory = async () => {
    setIsLoadMoreCat(true);
    try {
      const response = await categoryApi.getCategory({
        page: `${currentPage + 1}`,
        category_id: lastItemId,
        listing: 1,
      });
      const { data } = response.data;
      setCategories((prev) => [...prev, ...data.data]);
      setCurrentPage(data?.current_page); // Update the current page
      setLastPage(data?.last_page); // Update the current page
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setIsLoadMoreCat(false);
    }
  };

  const handleTabClick = (tab) => {
    if (tab === 1 && !disabledTab.categoryTab) {
      setStep(1);
    } else if (tab === 2 && !disabledTab.detailTab) {
      setStep(2);
    } else if (tab === 3 && !disabledTab.extraDetailTabl) {
      setStep(3);
    } else if (tab === 4 && !disabledTab.images) {
      setStep(4);
    } else if (tab === 5 && !disabledTab.location) {
      setStep(5);
    }
  };

  const handleDeatilsBack = () => {
    setCustomFields([]);
    setAiFieldsReady("");

    setLangId(defaultLangId);
    setTranslations({
      [defaultLangId]: {
        contact: mobile,
        country_code: countryCode,
        region_code: regionCode,
      },
    });
    setExtraDetails({
      [defaultLangId]: {},
    });

    if (step !== 1) {
      setStep(1);
      setDisabledTab({
        selectCategory: false,
        details: true,
        extraDet: true,
        img: true,
        loc: true,
      });
    }
    const secondLast = categoryPath.at(-2);
    if (secondLast) {
      handleFetchCategories(secondLast);
    }
  };

  return (
    <Layout>
      <BreadCrumb title2={t("adListing")} />
      <div className="container">
        <div className="flex flex-col gap-8 mt-8">
          <h1 className="text-2xl font-medium">{t("adListing")}</h1>
          {choosingMethod && lastDraft?.ids?.length > 0 && process.env.NEXT_PUBLIC_LISTING_AI_ENABLED !== "false" && (
            <button type="button" className="self-start border rounded-lg px-4 py-2" onClick={resumeCategory}>
              Resume AI listing · {lastDraft.label}
            </button>
          )}
          {choosingMethod && <ListingMethod onSelect={setListingMethod} />}
          {!choosingMethod && (
            <button type="button" disabled={isAdPlaced} className="self-start rounded-lg border px-4 py-2 text-sm font-medium text-primary" onClick={() => setListingMethod(null)}>
              Back to Listing Methods
            </button>
          )}
          {guided && step !== 1 && (aiFieldsReady !== allCategoryIdsString || !defaultLangId || !userData?.id ? (
            schemaError ? <div role="alert">{schemaError} <button type="button" onClick={getCustomFieldsData}>Retry</button></div>
            : <p role="status">Loading category requirements…</p>
          ) : (
            <ListingAssistant
              key={draftKey}
              draftKey={draftKey}
              mode={listingMethod}
              schema={{category:categoryPath.map(c=>c.name),fields:customFields,job:is_job_category,priceRequired:!isPriceOptional&&!is_job_category}}
              langId={defaultLangId}
              currencies={currencies}
              initialCurrency={defaultDetails.currency_id}
              profile={{contact:String(mobile),country_code:userData?.country_code?countryCode:"92",region_code:userData?.region_code?.toLowerCase()||"pk"}}
              remember={dirty=>rememberDraft(dirty?{ids:categoryPath.map(c=>c.id),label:categoryPath.at(-1)?.name,mode:listingMethod}:null)}
              changeCategory={()=>handleSelectedTabClick(categoryPath[0]?.id)}
              submit={postAd}
              manual={(details,extras,photos,place)=>{
                setLangId(defaultLangId);
                setTranslations(prev=>({...prev,[defaultLangId]:{...prev[defaultLangId],...details}}));
                setExtraDetails({[defaultLangId]:extras});
                setUploadedImages(photos.slice(0,1));
                setOtherImages(photos.slice(1));
                setLocation(place||{});
                setStep(2);
                setListingMethod("manual");
              }}
            />
          ))}
          <div hidden={listingMethod !== "manual" && !(listingMethod && step === 1)} className={`flex flex-col gap-6 border rounded-md p-4 ${listingMethod !== "manual" && !(listingMethod && step === 1) ? "!hidden" : ""}`}>
            <div className="flex items-center gap-3 justify-between bg-muted px-4 py-2 rounded-md flex-wrap">
              <div className="flex items-center gap-3 flex-wrap">
                <div
                  className={`transition-all duration-300 p-2 cursor-pointer ${step === 1 ? "bg-primary text-white" : ""
                    } rounded-md ${disabledTab?.categoryTab == true ? "opacity-60" : " "
                    }`}
                  onClick={() => handleTabClick(1)}
                >
                  {t("selectedCategory")}
                </div>
                <div
                  className={`transition-all duration-300 p-2 cursor-pointer ${step === 2 ? "bg-primary text-white" : ""
                    } rounded-md ${disabledTab?.detailTab == true ? "opacity-60" : " "
                    }`}
                  onClick={() => handleTabClick(2)}
                >
                  {t("details")}
                </div>

                {customFields?.length > 0 && (
                  <div
                    className={`transition-all duration-300 p-2 cursor-pointer ${step === 3 ? "bg-primary text-white" : ""
                      } rounded-md ${disabledTab?.extraDetailTabl == true ? "opacity-60" : " "
                      }`}
                    onClick={() => handleTabClick(3)}
                  >
                    {t("extraDetails")}
                  </div>
                )}

                <div
                  className={`transition-all duration-300 p-2 cursor-pointer ${step === 4 ? "bg-primary text-white" : ""
                    } rounded-md  ${disabledTab?.images == true ? "opacity-60" : " "
                    }`}
                  onClick={() => handleTabClick(4)}
                >
                  {t("images")}
                </div>

                <div
                  className={`transition-all duration-300 p-2 cursor-pointer ${step === 5 ? "bg-primary text-white" : ""
                    } rounded-md ${disabledTab?.location == true ? "opacity-60" : " "
                    }`}
                  onClick={() => handleTabClick(5)}
                >
                  {t("location")}
                </div>
              </div>

              {(step == 2 || (step === 3 && hasTextbox)) && (
                <AdLanguageSelector
                  langId={langId}
                  setLangId={setLangId}
                  languages={languages}
                  setTranslations={setTranslations}
                />
              )}
            </div>

            {(step == 1 || step == 2) && categoryPath?.length > 0 && (
              <div className="flex flex-col gap-2">
                <p className="font-medium text-xl">{t("selectedCategory")}</p>
                <div className="flex">
                  {categoryPath?.map((item, index) => {
                    const shouldShowComma =
                      categoryPath.length > 1 &&
                      index !== categoryPath.length - 1;
                    return (
                      <button
                        key={item.id}
                        className="text-primary ltr:text-left rtl:text-right"
                        onClick={() => handleSelectedTabClick(item?.id)}
                        disabled={categoriesLoading}
                      >
                        {item.translated_name || item.name}
                        {shouldShowComma && ", "}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
            <div>
              {step == 1 && (
                <ComponentOne
                  categories={categories}
                  setCategoryPath={setCategoryPath}
                  fetchMoreCategory={fetchMoreCategory}
                  lastPage={lastPage}
                  currentPage={currentPage}
                  isLoadMoreCat={isLoadMoreCat}
                  handleCategoryTabClick={handleCategoryTabClick}
                  categoriesLoading={categoriesLoading}
                />
              )}

              {step == 2 && (
                <ComponentTwo
                  currencies={currencies}
                  setTranslations={setTranslations}
                  current={currentDetails}
                  langId={langId}
                  defaultLangId={defaultLangId}
                  handleDetailsSubmit={handleDetailsSubmit}
                  handleDeatilsBack={handleDeatilsBack}
                  is_job_category={is_job_category}
                  isPriceOptional={isPriceOptional}
                />
              )}

              {step == 3 && (
                <ComponentThree
                  customFields={customFields}
                  setExtraDetails={setExtraDetails}
                  filePreviews={filePreviews}
                  setFilePreviews={setFilePreviews}
                  setStep={setStep}
                  handleGoBack={handleGoBack}
                  currentExtraDetails={currentExtraDetails}
                  langId={langId}
                  defaultLangId={defaultLangId}
                />
              )}

              {step == 4 && (
                <ComponentFour
                  uploadedImages={uploadedImages}
                  setUploadedImages={setUploadedImages}
                  otherImages={otherImages}
                  setOtherImages={setOtherImages}
                  setStep={setStep}
                  handleGoBack={handleGoBack}
                />
              )}

              {step == 5 && (
                <ComponentFive
                  location={location}
                  setLocation={setLocation}
                  handleFullSubmission={handleFullSubmission}
                  isAdPlaced={isAdPlaced}
                  handleGoBack={handleGoBack}
                />
              )}
            </div>
          </div>
        </div>
        <AdSuccessModal
          openSuccessModal={openSuccessModal}
          setOpenSuccessModal={setOpenSuccessModal}
          createdAdSlug={createdAdSlug}
        />
      </div>
    </Layout>
  );
};

export default Checkauth(AdsListing);
// CAHUBB_LISTING_WORDS_15_100
