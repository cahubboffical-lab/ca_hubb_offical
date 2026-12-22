import { DialogTitle } from "@radix-ui/react-dialog";
import { DialogFooter, DialogHeader } from "../ui/dialog";
import { t } from "@/utils";
import { MdArrowBack } from "react-icons/md";
import SearchAutocomplete from "./SearchAutocomplete";
import { BiCurrentLocation } from "react-icons/bi";
import { useState, useRef } from "react";
import { getMaxRange, getMinRange } from "@/redux/reducer/settingSlice";
import { useDispatch, useSelector } from "react-redux";
import {
  getIsBrowserSupported,
  getKilometerRange,
  resetCityData,
  saveCity,
  setKilometerRange,
} from "@/redux/reducer/locationSlice";
import { Slider } from "../ui/slider";
import dynamic from "next/dynamic";
import { Button } from "../ui/button";
import actionStyles from "./LocationActions.module.css";
import { toast } from "sonner";
import { usePathname } from "next/navigation";
import { CurrentLanguageData, getIsRtl } from "@/redux/reducer/languageSlice";
import { useNavigate } from "../Common/useNavigate";
import useGetLocation from "../Layout/useGetLocation";
import {hasCoordinates} from "../PagesComponent/Home/heroLocation.mjs";

const GetLocationWithMap = dynamic(() => import("./GetLocationWithMap"), {
  ssr: false,
  loading: () => <div className="w-full h-[300px] bg-gray-100 rounded-lg" />,
});

const MapLocation = ({
  OnHide,
  selectedCity,
  setSelectedCity,
  setIsMapLocation,
  IsPaidApi,
  stayOnPage = false,
  heroMode = false,
  onToolSave,
  onToolReset,
  initialToolRadius,
}) => {
  const CurrentLanguage = useSelector(CurrentLanguageData);
  const dispatch = useDispatch();
  const { navigate } = useNavigate();
  const pathname = usePathname();
  const radius = useSelector(getKilometerRange);
  const [KmRange, setKmRange] = useState(initialToolRadius ?? radius ?? 0);
  const [IsFetchingLocation, setIsFetchingLocation] = useState(false);
  const min_range = useSelector(getMinRange);
  const max_range = useSelector(getMaxRange);
  const IsBrowserSupported = useSelector(getIsBrowserSupported);
  const isRTL = useSelector(getIsRtl);
  const { fetchLocationData } = useGetLocation();
  const cityMode = heroMode && selectedCity?.searchMode === 'city';
  const validPosition = hasCoordinates(selectedCity);
  const heroMin = Math.max(0,Number(min_range)||0);
  const heroMax = Math.max(heroMin,Number(max_range)>0?Number(max_range):50);
  const effectiveRange = heroMode ? Math.min(heroMax,Math.max(heroMin,Number(KmRange)||heroMin||50)) : KmRange;
  const requestRef = useRef(0);
  const [mapPending,setMapPending] = useState(false);
  const selectMapAddress = data => { if(heroMode){requestRef.current++;setMapPending(false);setIsFetchingLocation(false);} setSelectedCity(heroMode ? {...data,searchMode:'map',formattedAddress:data?.formattedAddress||data?.address_translated||'Selected map location'} : data); };
  const chooseCity = data => {requestRef.current++;setMapPending(false);setIsFetchingLocation(false);setSelectedCity(data);};

  const getCurrentLocation = async () => {
    if(heroMode && navigator.geolocation){
      const request=++requestRef.current;
      setIsFetchingLocation(true);setMapPending(false);
      navigator.geolocation.getCurrentPosition(async position=>{
        if(request!==requestRef.current)return;
        const {latitude,longitude}=position.coords;
        let data={};
        try{data=await fetchLocationData({lat:latitude,lng:longitude});}catch{}
        if(request!==requestRef.current)return;
        selectMapAddress({...data,lat:latitude,long:longitude,formattedAddress:data?.formattedAddress||data?.address_translated||'Current location'});
      },()=>{if(request===requestRef.current){setIsFetchingLocation(false);toast.error(t('locationNotGranted'));}},{enableHighAccuracy:true,timeout:15000,maximumAge:30000});
      return;
    }
    if (navigator.geolocation) {
      setIsFetchingLocation(true);
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const { latitude, longitude } = position.coords;
            const data = await fetchLocationData({ lat: latitude, lng: longitude });
            setSelectedCity(data);
          } catch (error) {
            console.error("Error fetching location data:", error);
            toast.error(t("errorOccurred"));
          } finally {
            setIsFetchingLocation(false);
          }
        },
        (error) => {
          console.log(error);
          toast.error(t("locationNotGranted"));
          setIsFetchingLocation(false);
        }
      );
    } else {
      toast.error(t("geoLocationNotSupported"));
    }
  };

  const getLocationWithMap = async (pos) => {
    if(heroMode){
      const request=++requestRef.current;
      setMapPending(true);setIsFetchingLocation(false);
      let data={};
      try{data=await fetchLocationData(pos);}catch{}
      if(request===requestRef.current)selectMapAddress({...data,lat:pos.lat,long:pos.lng});
      return;
    }
    try {
      const data = await fetchLocationData(pos);
      setSelectedCity(data);
    } catch (error) {
      console.error("Error fetching location data:", error);
    }
  };

  const handleSave = () => {
    const isInvalidLocation = heroMode ? (cityMode ? !selectedCity?.city : !hasCoordinates(selectedCity)) : (!selectedCity?.lat || !selectedCity?.long);
    if (isInvalidLocation) {
      toast.error(t("pleaseSelectLocation"));
      return;
    }
    if (onToolSave) { if (onToolSave(selectedCity, cityMode ? 0 : effectiveRange) !== false) OnHide(); return; }
    dispatch(setKilometerRange(cityMode ? 0 : effectiveRange));
    saveCity(selectedCity);
    toast.success(t("locationSaved"));
    OnHide();
    // avoid redirect if already on home page otherwise router.push triggering server side api calls
    if (!stayOnPage && pathname !== "/") {
      navigate("/");
    }
  };

  const handleReset = () => {
    requestRef.current++; setMapPending(false); setIsFetchingLocation(false);
    if (onToolSave) { if (onToolReset) onToolReset(); else setSelectedCity({}); return; }
    resetCityData();
    min_range > 0
      ? dispatch(setKilometerRange(min_range))
      : dispatch(setKilometerRange(0));
    OnHide();
    // avoid redirect if already on home page otherwise router.push triggering server side api calls
    if (!stayOnPage && pathname !== "/") {
      navigate("/");
    }
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2 font-semibold text-xl">
          {!IsPaidApi && !heroMode && (
            <button onClick={() => setIsMapLocation(false)}>
              <MdArrowBack size={20} className="rtl:scale-x-[-1]" />
            </button>
          )}

          {selectedCity?.address_translated ||
          selectedCity?.formattedAddress ? (
            <p>
              {selectedCity?.address_translated ||
                selectedCity?.formattedAddress}
            </p>
          ) : (
            t("addYourAddress")
          )}
        </DialogTitle>
      </DialogHeader>
      <div className="flex items-center border rounded-md">
        <div className="flex-[3] sm:flex-[2]">
          <SearchAutocomplete
            saveOnSuggestionClick={false}
            OnHide={OnHide}
            unifiedSearch={heroMode}
            setSelectedLocation={data => {
              if (heroMode && data?.searchMode === "city") {
                chooseCity(data);
              } else {
                selectMapAddress(data);
              }
            }}
          />
        </div>

        {IsBrowserSupported && (
          <>
            <div className="border-r h-full" />
            <button
              className="flex-1 flex items-center justify-center"
              onClick={getCurrentLocation} disabled={heroMode && IsFetchingLocation} aria-label="Current Location"
            >
              <div className="flex items-center gap-2 py-2 px-4">
                <BiCurrentLocation className="size-5 shrink-0" />
                <span className="text-sm text-balance hidden sm:inline">
                  {IsFetchingLocation
                    ? t("gettingLocation")
                    : t("currentLocation")}
                </span>
              </div>
            </button>
          </>
        )}
      </div>
      <GetLocationWithMap
        explicitSelection={heroMode}
        KmRange={cityMode ? 0 : effectiveRange}
        position={{ lat: selectedCity?.lat, lng: selectedCity?.long }}
        getLocationWithMap={getLocationWithMap}
      />
      {heroMode && cityMode && validPosition && (
        <button
          type="button"
          className="rounded-md border px-3 py-2 text-sm text-[#09243e]"
          onClick={() => selectMapAddress(selectedCity)}
        >
          Search within a nearby range
        </button>
      )}
      {heroMode && cityMode && !validPosition && (
        <p className="text-sm text-[#52677b]">
          City coordinates unavailable. Select a point on the map to use nearby range.
        </p>
      )}
      {heroMode && !validPosition && !cityMode ? (
        <p className="text-sm text-[#52677b]">Select a location to enable nearby range.</p>
      ) : cityMode ? (
        <p className="text-sm text-[#52677b]">City-wide search selected.</p>
      ) : <div className="flex flex-col gap-4">
        <div className="flex items-center gap-2 justify-between">
          <span>{t("rangeLabel")}</span>
          <span>{effectiveRange} KM</span>
        </div>
        <Slider
          value={[effectiveRange]}
          onValueChange={(value) => setKmRange(value[0])}
          max={heroMode ? heroMax : max_range}
          min={heroMode ? heroMin : min_range}
          step={1}
          dir={isRTL ? "rtl" : "ltr"}
        />
      </div>}
      <DialogFooter>
        <Button type="button" variant="outline" className={actionStyles.secondary} onClick={handleReset}>
          {t("reset")}
        </Button>
        <Button type="button" className={actionStyles.primary} onClick={handleSave} disabled={heroMode && (mapPending || IsFetchingLocation)}>{t("save")}</Button>
      </DialogFooter>
    </>
  );
};

export default MapLocation;
