import { cleanCategoryUrl } from "@/lib/seo-clean-category";
import { useCategorySearchParams } from "@/lib/use-category-search-params";
import { cn } from "@/lib/utils";
import { getCoutriesApi } from "@/utils/api";
import { Loader2, Minus, Plus } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { t } from "@/utils";
import CountryNode from "./CountryNode";
import dynamic from "next/dynamic";
import { applyHeroLocation } from "@/components/PagesComponent/Home/heroLocation.mjs";
const LocationModal = dynamic(() => import("@/components/Location/LocationModal"), {ssr:false});

const LocationTree = () => {
  const searchParams = useCategorySearchParams();
  const [locationOpen, setLocationOpen] = useState(false);
  const langCode = searchParams.get("lang") || "en";

  const selectedCountry = searchParams.get("country") || "";
  const selectedState = searchParams.get("state") || "";
  const selectedCity = searchParams.get("city") || "";
  const selectedArea = searchParams.get("area") || "";
  const isAllSelected =
    !selectedCountry && !selectedState && !selectedCity && !selectedArea;

  const [countries, setCountries] = useState({
    data: [],
    currentPage: 1,
    hasMore: false,
    isLoading: false,
    isLoadMore: false,
    expanded: false,
  });

  useEffect(() => {
    fetchCountries();
  }, [langCode]);

  const fetchCountries = async (page = 1) => {
    try {
      page > 1
        ? setCountries((prev) => ({ ...prev, isLoadMore: true }))
        : setCountries((prev) => ({ ...prev, isLoading: true }));

      const response = await getCoutriesApi.getCoutries({ page });
      const newData = response?.data?.data?.data ?? [];
      const currentPage = response?.data?.data?.current_page;
      const lastPage = response?.data?.data?.last_page;

      setCountries((prev) => ({
        ...prev,
        data: page > 1 ? [...prev.data, ...newData] : newData,
        currentPage,
        hasMore: lastPage > currentPage,
        expanded: true,
      }));


    } catch (error) {
      console.log(error);
    } finally {
      setCountries((prev) => ({
        ...prev,
        isLoading: false,
        isLoadMore: false,
      }));
    }
  };

  const handleToggleExpand = () => {
    setCountries((prev) => ({ ...prev, expanded: !prev.expanded }));
  };

  const handleAllLocationsClick = () => {
    // Clear all location parameters
    const newSearchParams = new URLSearchParams(searchParams);
    newSearchParams.delete("country");
    newSearchParams.delete("state");
    newSearchParams.delete("city");
    newSearchParams.delete("area");
    newSearchParams.delete("areaId");
    newSearchParams.delete("page");
    newSearchParams.delete("lat");
    newSearchParams.delete("lng");
    newSearchParams.delete("km_range");

    window.history.pushState(null, '', cleanCategoryUrl(`/ads?${newSearchParams.toString()}`));

  };

  return (
    <ul>
      <li className="mb-3"><button type="button" className="w-full rounded-[9px] border border-[#dce4ec] px-3 py-2 text-left text-[#09243e] hover:border-[#ecae40]" onClick={()=>setLocationOpen(true)}>Search Location</button>{locationOpen && <LocationModal IsLocationModalOpen={locationOpen} setIsLocationModalOpen={setLocationOpen} stayOnPage heroMode initialToolLocation={{country:selectedCountry,state:selectedState,city:selectedCity,area:selectedArea,areaId:searchParams.get('areaId')||'',lat:searchParams.get('lat')||'',long:searchParams.get('lng')||'',searchMode:searchParams.get('lat')?'map':'city'}} onToolSave={(data,radius)=>{const params=applyHeroLocation(new URLSearchParams(searchParams),data,radius);params.delete('page');window.history.pushState(null,'',cleanCategoryUrl('/ads?'+params.toString()));return true;}} onToolReset={()=>{handleAllLocationsClick();setLocationOpen(false);}}/>}</li>
      <li>
        <div className="flex items-center rounded">
          {countries?.isLoading ? (
            <Loader2 className="size-[14px] animate-spin text-muted-foreground" />
          ) : (
            <button
              className="text-sm p-1 hover:bg-muted rounded-sm"
              onClick={handleToggleExpand}
            >
              {countries.expanded ? <Minus size={14} /> : <Plus size={14} />}
            </button>
          )}

          <button
            onClick={handleAllLocationsClick}
            className={cn(
              "flex-1 ltr:text-left rtl:text-right py-1 px-2 rounded-sm",
              isAllSelected && "border bg-muted"
            )}
          >
            {t("allCountries")}
          </button>
        </div>
        {countries.expanded && countries.data.length > 0 && (
          <ul className="ltr:ml-3 rtl:mr-3 ltr:border-l rtl:border-r ltr:pl-2 rtl:pr-2 space-y-1">
            {countries.data.map((country) => (
              <CountryNode key={country.id + langCode} country={country} />
            ))}

            {countries.hasMore && (
              <button
                onClick={() => fetchCountries(countries.currentPage + 1)}
                className="text-primary text-center text-sm py-1 px-2"
                disabled={countries.isLoadMore}
              >
                {countries.isLoadMore ? t("loading") : t("loadMore")}
              </button>
            )}
          </ul>
        )}
      </li>
    </ul>
  );
};

export default LocationTree;
