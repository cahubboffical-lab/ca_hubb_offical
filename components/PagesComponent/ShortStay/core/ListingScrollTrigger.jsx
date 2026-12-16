"use client";
export default function ListingScrollTrigger({ hasMore, onLoadMore }) { return hasMore ? <button type="button" onClick={onLoadMore} className="mx-auto mt-5 block rounded-xl border bg-white px-5 py-2 text-sm font-bold">Load more stays</button> : null; }
