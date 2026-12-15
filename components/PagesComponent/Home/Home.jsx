'use client';
import CAHubbMobileTapFixV76 from "@/components/Common/CAHubbMobileTapFixV76";
import CAHubbToolsV30 from "./CAHubbToolsV30";
import CAHubbSpotlightV32 from "@/components/Common/CAHubbSpotlightV32"; // CAH-V74-MOUNT
import { useEffect, useState } from "react";
import AllItems from "./AllItems";
import { scopeCategories, inScope } from "@/lib/marketplace-listing-scope";
import FeaturedSections from "./FeaturedSections";
import { FeaturedSectionApi, sliderApi } from "@/utils/api";
import { getCurrentLangCode } from "@/redux/reducer/languageSlice";
import { useSelector } from "react-redux";
import { getCityData, getKilometerRange } from "@/redux/reducer/locationSlice";
import OfferSliderSkeleton from "@/components/PagesComponent/Home/OfferSliderSkeleton";
import FeaturedSectionsSkeleton from "./FeaturedSectionsSkeleton";
import PopularCategories from "./PopularCategories";
import SignatureHero from "./SignatureHero";
import dynamic from "next/dynamic";
import LatestNews from "./LatestNews";
import CommunitySection from "./CommunitySection";
import HomeServices from "./HomeServices";
import RealFeaturedListings from "./RealFeaturedListings";
import FuelPrices from "./FuelPrices";

const OfferSlider = dynamic(() => import("./OfferSlider"), {
  ssr: false,
  loading: OfferSliderSkeleton,
});

const Home = ({ heroMode = "home" }) => {
  const KmRange = useSelector(getKilometerRange);
  const cityData = useSelector(getCityData);
  const currentLanguageCode = useSelector(getCurrentLangCode);
  const [IsFeaturedLoading, setIsFeaturedLoading] = useState(false);
  const [featuredData, setFeaturedData] = useState([]);
  const [Slider, setSlider] = useState([]);
  const [IsSliderLoading, setIsSliderLoading] = useState(true);
  const allEmpty = featuredData?.every((ele) => ele?.section_data.length === 0);

  useEffect(() => {
    const fetchSliderData = async () => {
      let params = {};
      if (cityData?.city) {
        params.city = cityData.city;
        params.state = cityData.state;
        params.country = cityData.country;
      } else if (cityData?.state) {
        params.state = cityData.state;
      } else if (cityData?.country) {
        params.country = cityData.country;
      }
      try {
        const response = await sliderApi.getSlider(params);
        const data = response.data;
        setSlider(data.data);
      } catch (error) {
        console.error("Error:", error);
      } finally {
        setIsSliderLoading(false);
      }
    };
    fetchSliderData();
  }, [cityData?.city, cityData?.state, cityData?.country]);

  useEffect(() => {
    let active = true;
    const fetchFeaturedSectionData = async () => {
      setFeaturedData([]);
      setIsFeaturedLoading(true);
      try {
        const params = {};
        if (Number(KmRange) > 0 && (cityData?.areaId || cityData?.city)) {
          params.radius = KmRange;
          params.latitude = cityData.lat;
          params.longitude = cityData.long;
        } else {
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
        const response = await FeaturedSectionApi.getFeaturedSections(params);
        const { data } = response.data;
        let sections = Array.isArray(data) ? data.filter(section => section.filter !== "featured_ads" && !/^featured\s+ads?$/i.test((section.title || "").trim())) : [];
        if (heroMode === "electronics") {
          const allowed = new Set((await scopeCategories("electronics")).map(c => String(c.id)));
          sections = sections.map(section => ({...section, section_data: (section.section_data || []).filter(item => inScope(item, allowed))}));
        }
        if (active) setFeaturedData(sections);
      } catch (error) {
        console.error("Error:", error);
      } finally {
        if (active) setIsFeaturedLoading(false);
      }
    };
    fetchFeaturedSectionData();
    return () => { active = false; };
  }, [cityData.lat, cityData.long, cityData.areaId, cityData.city, cityData.state, cityData.country, KmRange, currentLanguageCode, heroMode]);
  return (
    <>
      <div className="ca-elite-home">
      <CAHubbMobileTapFixV76 />
      <CAHubbSpotlightV32 />
      <SignatureHero mode={heroMode} />
      {IsSliderLoading ? (
        <OfferSliderSkeleton />
      ) : (
        Slider &&
        Slider.length > 0 && (
          <OfferSlider Slider={Slider} IsLoading={IsSliderLoading} />
        )
      )}
      <div className="ca-bento-after-hero">
      <PopularCategories />
      <RealFeaturedListings scope={heroMode === "electronics" ? "electronics" : undefined} />
      {IsFeaturedLoading ? (
        <FeaturedSectionsSkeleton />
      ) : (
        <FeaturedSections
          featuredData={featuredData}
          setFeaturedData={setFeaturedData}
          allEmpty={allEmpty}
        />
      )}
      <HomeServices />
      <div className="ca-bento-market-row">
        <AllItems key={heroMode} cityData={cityData} KmRange={KmRange} category={heroMode === "electronics" ? "electronics" : undefined} />
      </div>
      <div className="ca-v19-fuel-tail">
        <FuelPrices />
        <CAHubbToolsV30 />
      </div>
      <CommunitySection />
      
      </div>
      </div>
    </>
  );
};

export default Home;
