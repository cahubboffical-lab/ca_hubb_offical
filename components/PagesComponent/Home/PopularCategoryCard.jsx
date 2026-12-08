import CustomLink from "@/components/Common/CustomLink";
import CustomImage from "@/components/Common/CustomImage";
import CAHubbIronImageV28 from "./CAHubbIronImageV28";

const PopularCategoryCard = ({ item }) => {
  const isIronCategory = /home[\s_-]*appliances?/i.test(String(item?.translated_name || item?.name || item?.slug || ""));
  return (
    <CustomLink
      href={`/ads?category=${item?.slug}`}
      className="ca-popular-category-card flex flex-col gap-4"
    >
      <div className="ca-popular-category-icon-wrap">
        {isIronCategory ? (
          <CustomImage
          src="/assets/iron-transparent.png"
          width={96}
          height={96}
          className="cah-v28-iron ca-popular-category-image"
          alt="Category"
          loading="eager"
        />
        ) : (
          <CustomImage
          src={item?.image}
          width={96}
          height={96}
          className="ca-popular-category-image"
          alt="Category"
          loading="eager"
        />
        )}
      </div>

      <p className="text-sm sm:text-base line-clamp-2 font-medium text-center leading-tight">
        {item?.translated_name}
      </p>
    </CustomLink>
  );
};

export default PopularCategoryCard;