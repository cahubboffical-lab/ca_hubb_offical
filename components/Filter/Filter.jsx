import { SlidersHorizontal, House, MapPin, Coins, CalendarDays, Gauge, ListFilter } from "lucide-react";
import MarketplaceLocationSearch from "../PagesComponent/Ads/MarketplaceLocationSearch";
import FilterTree from "./FilterTree";
import { t } from "@/utils";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { getCurrentLangCode } from "@/redux/reducer/languageSlice";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import LocationTree from "./LocationTree";
import BudgetFilter from "./BudgetFilter";
import DatePostedFilter from "./DatePostedFilter";
import RangeFilter from "./RangeFilter";
import ExtraDetailsFilter from "./ExtraDetailsFilter";

const Filter = ({
  marketplace = false,
  onReset,
  customFields,
  extraDetails,
  setExtraDetails,
  newSearchParams,
  country,
  state,
  city,
  area,
}) => {
  const langId = useSelector(getCurrentLangCode);
  const isShowCustomfieldFilter =
    customFields &&
    customFields.length > 0 &&
    customFields.some(
      (field) =>
        field.type === "checkbox" ||
        field.type === "radio" ||
        field.type === "dropdown"
    );

  const isLocationSelected = country || state || city || area;

  // CAHUBB_CATEGORY_FILTER_V14
  const [expanded, setExpanded] = useState(
    marketplace
      ? ["category", "location", "budget"]
      : isLocationSelected
        ? ["location", "category"]
        : ["category"]
  );

  useEffect(() => {
    if (marketplace && isShowCustomfieldFilter) {
      setExpanded(previous =>
        previous.includes("extra-details")
          ? previous
          : [...previous, "extra-details"]
      );
    }
  }, [marketplace, isShowCustomfieldFilter, customFields]);

  return (
    <div className="w-full border rounded-lg overflow-hidden">
      <div className="px-4 py-2 font-semibold border-b text-xl">
        {marketplace ? <div className="cah-filter-heading"><span><SlidersHorizontal size={19}/> Filters</span><button type="button" onClick={onReset}>Clear All</button></div> : t("filters")}
      </div>
      <div className=" flex flex-col ">
        <Accordion
          type="multiple"
          value={expanded}
          onValueChange={setExpanded}
          className="w-full"
        >
          <AccordionItem value="category" className="border-b">
            <AccordionTrigger className="p-4">
              <span className="font-semibold text-base">{marketplace && <House size={16} className="cah-filter-icon" aria-hidden="true" />}{t("category")}</span>
            </AccordionTrigger>
            <AccordionContent className="px-4 pb-4">
              <FilterTree marketplace={marketplace} key={langId} extraDetails={extraDetails} setExtraDetails={setExtraDetails} />
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="location" className="border-b">
            <AccordionTrigger className="p-4">
              <span className="font-semibold text-base">{marketplace && <MapPin size={16} className="cah-filter-icon" aria-hidden="true" />}{t("location")}</span>
            </AccordionTrigger>
            <AccordionContent className="px-4 pb-4">
              {marketplace && <MarketplaceLocationSearch />}
              <LocationTree />
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="budget" className="border-b">
            <AccordionTrigger className="p-4">
              <span className="font-semibold text-base">{marketplace && <Coins size={16} className="cah-filter-icon" aria-hidden="true" />}{t("budget")}</span>
            </AccordionTrigger>
            <AccordionContent className="px-4 pb-4">
              <BudgetFilter marketplace={marketplace} />
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="date-posted" className="border-b">
            <AccordionTrigger className="p-4">
              <span className="font-semibold text-base">{marketplace && <CalendarDays size={16} className="cah-filter-icon" aria-hidden="true" />}{t("datePosted")}</span>
            </AccordionTrigger>
            <AccordionContent className="px-4 pb-4">
              <DatePostedFilter />
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="nearby-range" className="border-b">
            <AccordionTrigger className="p-4">
              <span className="font-semibold text-base">
                {marketplace && <Gauge size={16} className="cah-filter-icon" aria-hidden="true" />}{t("nearByKmRange")}
              </span>
            </AccordionTrigger>
            <AccordionContent className="px-4 pb-4">
              <RangeFilter />
            </AccordionContent>
          </AccordionItem>
          {isShowCustomfieldFilter && (
            <AccordionItem value="extra-details">
              <AccordionTrigger className="p-4">
                <span className="font-semibold text-base">
                  {marketplace && <ListFilter size={16} className="cah-filter-icon" aria-hidden="true" />}{marketplace ? "Category Filters" : t("extradetails")}
                </span>
              </AccordionTrigger>
              <AccordionContent className="px-4 pb-4">
                <ExtraDetailsFilter
                  customFields={customFields}
                  extraDetails={extraDetails}
                  setExtraDetails={setExtraDetails}
                  newSearchParams={newSearchParams}
                />
              </AccordionContent>
            </AccordionItem>
          )}
        </Accordion>
      </div>
    </div>
  );
};

export default Filter;
