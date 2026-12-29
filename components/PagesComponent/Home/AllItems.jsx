'use client';

import ProductCard from "@/components/Common/ProductCard";
import NoData from "@/components/EmptyStates/NoData";
import AllItemsSkeleton from "@/components/PagesComponent/Home/AllItemsSkeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { resetBreadcrumb } from "@/redux/reducer/breadCrumbSlice";
import { CurrentLanguageData } from "@/redux/reducer/languageSlice";
import { t } from "@/utils";
import { allItemApi } from "@/utils/api";
import { Info, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { getCityData, getKilometerRange } from "@/redux/reducer/locationSlice";
import { scopeCategories, scopedPages, mergeItems, unpackListings, inScope } from "@/lib/marketplace-listing-scope";
import { useDispatch, useSelector } from "react-redux";
// CAHUBB_ELECTRONICS_LISTINGS_V2
async function electronicsPages(cats,cursor,params){
 const allowed=new Set(cats.map(c=>String(c.id)));
 const next={...cursor};
 const items=[];
 const pending=cats.filter(c=>Number(cursor[c.id])>0);

 for(let i=0;i<pending.length;i+=4){
  const batch=pending.slice(i,i+4);
  const responses=await Promise.all(batch.map(async c=>{
   const page=Number(cursor[c.id]);
   const response=await allItemApi.getItems({
    ...params,
    category_id:c.id,
    page,
    sort_by:"new-to-old"
   });
   return {c,page,data:unpackListings(response)};
  }));

  for(const {c,page,data} of responses){
   items.push(...data.data.filter(item=>
    item?.id!=null && inScope(item,allowed)
   ));
   next[c.id]=page<Number(data.last_page||1)?page+1:null;
  }
 }

 return {
  items:mergeItems([],items).sort((a,b)=>
   (Date.parse(b.created_at)||0)-(Date.parse(a.created_at)||0)
  ),
  next,
  message:""
 };
}

const AllItems = ({ cityData: suppliedCity, KmRange: suppliedRange, category }) => {
  const savedCity = useSelector(getCityData);
  const savedRange = useSelector(getKilometerRange);
  const cityData = suppliedCity ?? savedCity ?? {};
  const KmRange = suppliedRange ?? savedRange ?? 0;
  const scopeRef = useRef({cats: [], next: {}});
  const requestRef = useRef(0);
  const dispatch = useDispatch();
  const CurrentLanguage = useSelector(CurrentLanguageData);
  const [AllItem, setAllItem] = useState([]);
  const [hasMore, setHasMore] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadMore, setIsLoadMore] = useState(false);

  // State to track if we should show location alert
  const [locationAlertMessage, setLocationAlertMessage] = useState("");

  const getAllItemData = async (page) => {
    const request = ++requestRef.current;
    if (page === 1) {
      setIsLoading(true);
    }
    try {
      const params = {
        page,
        current_page: "home",
      };
      if (Number(KmRange) > 0 && (cityData?.areaId || cityData?.city)) {
        // Add location-based parameters for non-demo mode
        params.radius = KmRange;
        params.latitude = cityData.lat;
        params.longitude = cityData.long;
      } else {
        // Add location hierarchy parameters for non-demo mode
        if (cityData?.areaId) {
          params.area_id = cityData.areaId;
        } else if (cityData?.city) {
          params.city = cityData.city;
        } else if (cityData?.state) {
          params.state = cityData.state;
        } else if (cityData?.country) {
          params.country = cityData.country;
        }
      }

      if (category) {
        let {cats, next} = scopeRef.current;
        if (page === 1) {
          cats = await scopeCategories(category);
          next = Object.fromEntries(cats.map(c => [c.id, 1]));
        }
        const result = category === "electronics"
          ? await electronicsPages(cats,next,params)
          : await scopedPages(cats,next,params);
        if (request !== requestRef.current) return;
        scopeRef.current = {cats, next: result.next};
        setAllItem(prev => mergeItems(page === 1 ? [] : prev, result.items));
        setHasMore(Object.values(result.next).some(Boolean));
        setCurrentPage(page);
        setLocationAlertMessage(result.message);
        return;
      }
      const response = await allItemApi.getItems(params);
      if (request !== requestRef.current) return;
      if (response.data?.error === true) {
        throw new Error(response.data?.message);
      }

      const apiMessage = response.data.message;
      // Check if message indicates no items in selected location
      const isNoItemsInLocation = apiMessage
        ?.toLowerCase()
        .includes("no ads found");

      // Show alert only if there are items but from different location
      if (isNoItemsInLocation && response?.data?.data?.data?.length > 0) {
        setLocationAlertMessage(apiMessage);
      } else {
        setLocationAlertMessage("");
      }

      if (response?.data?.data?.data?.length > 0) {
        const data = response?.data?.data?.data;
        if (page === 1) {
          setAllItem(data);
        } else {
          setAllItem((prevData) => mergeItems(prevData, data));
        }
        const currentPage = response?.data?.data?.current_page;
        const lastPage = response?.data?.data?.last_page;
        setHasMore(currentPage < lastPage);
        setCurrentPage(currentPage);
      } else {
        if (page === 1) setAllItem([]);
        setHasMore(false);
      }
    } catch (error) {
      console.error("Error:", error);
    } finally {
      if (request === requestRef.current) {
        setIsLoading(false);
        setIsLoadMore(false);
      }
    }
  };

  useEffect(() => {
    setAllItem([]);
    setHasMore(false);
    setCurrentPage(1);
    setLocationAlertMessage("");
    getAllItemData(1);
    return () => { requestRef.current++; };
  }, [cityData.lat, cityData.long, cityData.areaId, cityData.city, cityData.state, cityData.country, KmRange, CurrentLanguage?.id, category]);

  const handleLoadMore = () => {
    setIsLoadMore(true);
    getAllItemData(currentPage + 1);
  };

  useEffect(() => {
    // reset breadcrumb path when in home page
    dispatch(resetBreadcrumb());
  }, []);

  const handleLikeAllData = (id) => {
    const updatedItems = AllItem.map((item) => {
      if (item.id === id) {
        return { ...item, is_liked: !item.is_liked };
      }
      return item;
    });
    setAllItem(updatedItems);
  };

  return (
    <section className="container mt-12">
      <h5 className="text-xl sm:text-2xl font-medium">
        {category === "electronics" ? "Latest Electronics Listings" : "All Listings"}
      </h5>

      {/* Location Alert - shows when items are from different location */}
      {locationAlertMessage && AllItem.length > 0 && (
        <Alert variant="warning" className="mt-3">
          <Info className="size-4" />
          <AlertTitle>{locationAlertMessage}</AlertTitle>
          <AlertDescription className="sr-only"></AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6 mt-6">
        {isLoading ? (
          <AllItemsSkeleton />
        ) : AllItem && AllItem.length > 0 ? (
          AllItem?.map((item) => (
            <ProductCard
              key={item?.id}
              item={item}
              handleLike={handleLikeAllData}
              showAllFeatures
            />
          ))
        ) : (
          <div className="col-span-full">
            <NoData name={t("advertisement")} />
          </div>
        )}
      </div>

      {hasMore && !isLoading && (
        <div className="text-center mt-6">
          <Button
            variant="outline"
            className="text-sm sm:text-base text-primary w-[256px]"
            disabled={isLoading || isLoadMore}
            onClick={handleLoadMore}
          >
            {isLoadMore ? t("loading") : t("loadMore")}
          </Button>
        </div>
      )}
    </section>
  );
};

export default AllItems;
