import CustomLink from "@/components/Common/CustomLink";
import CustomImage from "@/components/Common/CustomImage";


const PopularCategoryCard = ({ item }) => {
  const photoMap = {"cars-vehicles":"vehicles","vehicles":"vehicles","cdslneuqad":"clothing-accessories","clothing-accessories":"clothing-accessories","electronics":"electronics","ezjfsv-ig":"mobiles","mobiles":"mobiles","furniture-home-garden":"furniture-home-garden","g-g-nipw":"computers-networking","computers-networking":"computers-networking","home-appliances":"home-appliances","jewelry-watches":"jewelry-watches","jobs":"jobs","pets":"pets","property":"property","ubnscvohnw":"bikes","bikes":"bikes"};
  const photoKey = photoMap[item?.slug];
  const fallbackPhoto = ["bikes","clothing-accessories","computers-networking","electronics","furniture-home-garden","home-appliances","jewelry-watches","jobs","mobiles","pets","property","vehicles"].includes(photoKey) ? `/ca-hubb-category-blue-transparent/${photoKey}.webp` : null;
  const photo = item?.image || fallbackPhoto;
  return (
    <CustomLink
      href={`/ads?category=${item?.slug}`}
      className="ca-popular-category-card flex flex-col gap-4"
    >
      <div className="cah-photo-tile-v2">
        <CustomImage
          key={photo || item?.image}
          src={photo || item?.image}
          width={166}
          height={152}
          className="cah-photo-image-v2"
          alt={item?.translated_name || item?.name || "Category"}
          loading="eager"
        />
      </div>

      <p className="text-sm sm:text-base line-clamp-2 font-medium text-center leading-tight">
        {item?.translated_name}
      </p>
    </CustomLink>
  );
};

export default PopularCategoryCard;
