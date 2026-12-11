"use client";

import { useCallback, useEffect, useState } from "react";

function formattedDate(date) {
  if (!date || !Number.isFinite(new Date(date).getTime())) return null;
  return new Intl.DateTimeFormat("en-PK", {
    timeZone: "Asia/Karachi",
    year: "numeric",
    month: "short",
    day: "numeric"
  }).format(new Date(date));
}

export default function FuelPrices() {
  const [state, setState] = useState({
    loading: true,
    data: null,
    error: ""
  });

  const fetchData = useCallback(async () => {
    setState(previous => ({
      ...previous,
      loading: true
    }));

    try {
      const response = await fetch("/api/fuel/live", {
        cache: "no-store"
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const json = await response.json();

      if (!json.success || !Array.isArray(json.products) ||
          json.products.length !== 4) {
        throw new Error("Invalid fuel data");
      }

      setState({
        loading: false,
        data: json,
        error: ""
      });

    } catch (error) {
      setState(previous => ({
        loading: false,
        data: previous.data,
        error: error.message || "Unable to load"
      }));
    }
  }, []);

  useEffect(() => {
    fetchData();

    const timer = setInterval(fetchData, 15 * 60 * 1000);

    return () => clearInterval(timer);
  }, [fetchData]);

  const { data, loading, error } = state;

  return (
    <section className="container ca-fuel-section"
      aria-labelledby="ca-fuel-title">
      <div className="ca-fuel-box">

        <h2 id="ca-fuel-title">Current Fuel Prices</h2>

        {data?.effectiveDate && (
          <p className="ca-fuel-update">
            Effective date: {formattedDate(data.effectiveDate)}
          </p>
        )}

        {loading && !data ? (
          <p role="status">Loading latest fuel prices...</p>
        ) : (
          <>
            {error && (
              <p role="status">
                {data
                  ? "Showing last available prices."
                  : "Fuel prices temporarily unavailable."}
                {" "}
                <button type="button"
                  onClick={fetchData}
                  className="ca-fuel-retry">
                  Retry
                </button>
              </p>
            )}

            <div className="ca-fuel-table"
              role="table"
              aria-label="Current fuel prices">

              <div className="ca-fuel-row ca-fuel-head" role="row">
                <span role="columnheader">Type</span>
                <span role="columnheader">Price</span>
              </div>

              {(data?.products || []).map((row) => (
                <div className="ca-fuel-row"
                  role="row"
                  key={row.name}>

                  <span role="cell">{row.name}</span>

                  <strong role="cell">
                    PKR {Number(row.price).toLocaleString("en-PK", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2
                    })}/{row.unit === "kg" ? "kg" : "L"}
                  </strong>

                </div>
              ))}

            </div>

            {data && (
              <p className="ca-fuel-update">
                Source: <a href="https://oilprices.pk"
                  target="_blank"
                  rel="noopener noreferrer">
                  OilPrices.pk
                </a>
              </p>
            )}
          </>
        )}

      </div>
    </section>
  );
}
