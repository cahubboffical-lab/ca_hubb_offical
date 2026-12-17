"use client";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { getCityData } from "@/redux/reducer/locationSlice";
import { useState } from "react";
import { useSelector } from "react-redux";
import LocationSelector from "./LocationSelector";
import MapLocation from "./MapLocation";
import dynamic from "next/dynamic";
const ManualAddress = dynamic(() => import("@/components/PagesComponent/AdsListing/ManualAddress"), { ssr: false });
import { getIsPaidApi } from "@/redux/reducer/settingSlice";

const LocationModal = ({ IsLocationModalOpen, setIsLocationModalOpen, stayOnPage = false, heroMode = false, onToolSave, onToolReset, initialToolLocation, initialToolRadius, mode = "search", onAddressSave }) => {
  const IsPaidApi = useSelector(getIsPaidApi);
  const [IsMapLocation, setIsMapLocation] = useState(mode === "search" || heroMode || IsPaidApi);
  const cityData = useSelector(getCityData);
  const [selectedCity, setSelectedCity] = useState(onToolSave ? (initialToolLocation || {}) : (cityData || ""));

  if (mode === "address") return <ManualAddress key={String(IsLocationModalOpen)} showManualAddress={IsLocationModalOpen} setShowManualAddress={setIsLocationModalOpen} setLocation={onAddressSave} />;
  return (
    <Dialog open={IsLocationModalOpen} onOpenChange={setIsLocationModalOpen}>
      <DialogContent
        onInteractOutside={(e) => e.preventDefault()}
        className="!gap-6"
      >
        {IsMapLocation ? (
          <MapLocation
            OnHide={() => setIsLocationModalOpen(false)}
            selectedCity={selectedCity}
            setSelectedCity={setSelectedCity}
            setIsMapLocation={setIsMapLocation}
            stayOnPage={stayOnPage}
            IsPaidApi={IsPaidApi}
            heroMode={mode === "search" || heroMode}
            onToolSave={onToolSave}
            onToolReset={onToolReset} initialToolRadius={initialToolRadius}
          />
        ) : (
          <LocationSelector
            OnHide={() => setIsLocationModalOpen(false)}
            setSelectedCity={setSelectedCity}
            stayOnPage={stayOnPage}
            IsMapLocation={IsMapLocation}
            setIsMapLocation={setIsMapLocation}
          />
        )}
      </DialogContent>
    </Dialog>
  );
};

export default LocationModal;
