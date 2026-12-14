import { productSeoPath } from "@/lib/seo-product-url";
import { formatDate, getFilteredCustomFields, t } from "@/utils";
import { BiBadgeCheck } from "react-icons/bi";
import { FaHeart, FaRegHeart } from "react-icons/fa";
import { manageFavouriteApi } from "@/utils/api";
import { useSelector } from "react-redux";
import { userSignUpData } from "@/redux/reducer/authSlice";
import CustomLink from "@/components/Common/CustomLink";
import { toast } from "sonner";
import { setIsLoginOpen } from "@/redux/reducer/globalStateSlice";
import CustomImage from "./CustomImage";
import { MapPin } from "lucide-react";

const ProductCard = ({ item, handleLike, showAllFeatures = false, marketplace = false }) => {
  const userData = useSelector(userSignUpData);
  const isJobCategory = Number(item?.category?.is_job_category) === 1;
  const translated_item = item.translated_item;
  const realFeatures = getFilteredCustomFields(item?.all_translated_custom_fields, undefined)
    .filter((field) => field?.type !== "fileinput")
    .map((field) => ({
      label: field?.translated_name || field?.name,
      value: Array.isArray(field?.translated_selected_values)
        ? field.translated_selected_values.filter(Boolean).join(", ")
        : field?.translated_selected_values,
    }))
    .filter((field) => field.label && field.value && String(field.value).trim())
    .slice(0, showAllFeatures ? 7 : 3);

  const isHidePrice = isJobCategory
    ? !item?.formatted_salary_range
    : !item?.formatted_price;

  const price = isJobCategory
    ? item?.formatted_salary_range
    : item?.formatted_price;

  const productLink =
    userData?.id === item?.user_id
      ? `/my-listing/${item?.slug}`
      : productSeoPath(item);

  const handleLikeItem = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      if (!userData) {
        setIsLoginOpen(true);
        return;
      }
      const response = await manageFavouriteApi.manageFavouriteApi({
        item_id: item?.id,
      });
      if (response?.data?.error === false) {
        toast.success(response?.data?.message);
        handleLike(item?.id);
      } else {
        toast.error(t("failedToLike"));
      }
    } catch (error) {
      console.log(error);
      toast.error(t("failedToLike"));
    }
  };

  return (
    <CustomLink
      href={productLink}
      className="border p-2 rounded-2xl flex flex-col gap-2 h-full"
    >
      <div className="relative">
        <CustomImage
          src={item?.image}
          width={288}
          height={249}
          className="w-full aspect-square rounded object-cover"
          alt="Product"
        />
        {item?.is_feature && (
          <div className="flex items-center gap-1 ltr:rounded-tl rtl:rounded-tr py-0.5 px-1 bg-primary absolute top-0 ltr:left-0 rtl:right-0">
            <BiBadgeCheck size={16} color="white" />
            <p className="text-white text-xs sm:text-sm">{t("featured")}</p>
          </div>
        )}

        <div
          onClick={handleLikeItem}
          className="absolute h-10 w-10 ltr:right-2 rtl:left-2 top-2 bg-white p-2 rounded-full flex items-center justify-center text-primary"
        >
          {item?.is_liked ? (
            <button>
              <FaHeart size={24} className="like_icon" />
            </button>
          ) : (
            <button>
              <FaRegHeart size={24} className="like_icon" />
            </button>
          )}
        </div>
      </div>

      <div className="space-between gap-2">
        {isHidePrice ? (
          <p className="text-sm sm:text-base font-medium line-clamp-1">
            {translated_item?.name || item?.name}
          </p>
        ) : (
          <p
            className="text-sm sm:text-lg font-bold break-all text-balance line-clamp-2"
            title={price}
          >
            {price}
          </p>
        )}

        <p className="text-xs sm:text-sm opacity-65 whitespace-nowrap">
          {formatDate(item?.created_at)}&lrm;
        </p>
      </div>

      {!isHidePrice && (
        <p className="text-sm sm:text-base font-medium line-clamp-1">
          {translated_item?.name || item?.name}
        </p>
      )}
      <p className="text-xs sm:text-sm opacity-65 line-clamp-1">
        {marketplace && <MapPin size={14} className="cah-card-pin" aria-hidden="true" />}
        {item?.translated_address || (marketplace ? item?.city || item?.address : "")}
      </p>
      {realFeatures.length > 0 && (
        <div className="mt-1 flex flex-wrap gap-1.5" aria-label="Listing features">
          {realFeatures.map((feature, index) => (
            <span key={`${feature.label}-${index}`} className="rounded-md border bg-[#F6F5FA] px-2 py-1 text-[11px] leading-4 text-[#293850]">
              {feature.label}: {feature.value}
            </span>
          ))}
        </div>
      )}
    </CustomLink>
  );
};

export default ProductCard;
