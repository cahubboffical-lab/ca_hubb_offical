"use client";

import StarRating from "./StarRating";
import { t } from "@/utils";

export default function SellerRatingDisplay({
 averageRating,
 count,
 centered = false
}){
 const total = Number(count);
 const average = Number(averageRating);
 const hasRatings = Number.isFinite(total) && total > 0;
 const validAverage = Number.isFinite(average) &&
   average >= 1 && average <= 5;

 return (
  <div className={
   "flex flex-wrap items-center gap-2 text-sm " +
   (centered ? "justify-center mt-1" : "")
  }>
   <StarRating
    rating={hasRatings && validAverage ? average : 0}
    size={18}
   />
   {!hasRatings ? (
    <span className="text-muted-foreground">
     {t("noRatingsYet")}
    </span>
   ) : (
    <span>
     {validAverage ? average.toFixed(1) : "Rating unavailable"}
     {" ("}{total} {total === 1 ? "Rating" : t("ratings")}{")"}
    </span>
   )}
  </div>
 );
}
