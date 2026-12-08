"use client";
import { useCallback, useEffect, useState } from "react";
const fields = [["Petrol (Super)","petrol_super"],["High Octane","high_octane"],["High Speed Diesel","high_speed_diesel"],["LPG","lpg"],["Kerosene Oil","kerosene_oil"]];
function formattedDate(date) {
  if (!date || !Number.isFinite(new Date(date).getTime())) return null;
  return new Intl.DateTimeFormat("en-PK",{timeZone:"Asia/Karachi",year:"numeric",month:"short",day:"numeric",hour:"numeric",minute:"2-digit"}).format(new Date(date));
}
export default function FuelPrices() {
  const [state,setState] = useState({loading:true,data:null,error:""});
  const fetchData = useCallback(async () => {
    setState(previous => ({...previous,loading:true,error:""}));
    try {
      const response = await fetch("/api/fuel",{cache:"no-store"});
      if (!response.ok) throw Error(`HTTP ${response.status}`);
      const json = await response.json();
      if (!json?.prices || typeof json.prices !== "object") throw Error("Invalid fuel data");
      setState({loading:false,data:json,error:""});
    } catch (error) {
      setState(previous => ({loading:false,data:previous.data,error:error.message || "Unable to load"}));
    }
  },[]);
  useEffect(()=>{fetchData()},[fetchData]);
  const {data,loading,error} = state;
  return <section className="container ca-fuel-section" aria-labelledby="ca-fuel-title"><div className="ca-fuel-box">
    <h2 id="ca-fuel-title">Current Fuel Prices</h2>
    {data?.last_updated && <p className="ca-fuel-update">Last updated {formattedDate(data.last_updated)} (PKT)</p>}
    {loading && !data ? <p role="status">Loading latest fuel prices...</p> : <>
      {error && <p role="status">Showing last available prices. <button type="button" onClick={fetchData} className="ca-fuel-retry">Retry</button></p>}
      <div className="ca-fuel-table" role="table" aria-label="Current fuel prices">
        <div className="ca-fuel-row ca-fuel-head" role="row"><span role="columnheader">Type</span><span role="columnheader">Price Per Liter</span></div>
        {fields.map(([label,key]) => {
          const row=data?.prices?.[key];
          const price=Number(row?.price);
          return <div className="ca-fuel-row" role="row" key={key}><span role="cell">{label}{key==="high_octane" && <small className="ca-fuel-hint">High Octane price may vary by pump.</small>}</span><strong role="cell">{row && Number.isFinite(price) && price>0 ? `PKR ${price.toLocaleString("en-PK",{minimumFractionDigits:2,maximumFractionDigits:2})}` : "Not yet updated"}</strong></div>;
        })}
      </div>
    </>}
    
  </div></section>;
}
