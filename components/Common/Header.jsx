"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import HomeHeader from "../PagesComponent/Home/HomeHeader";

const Header = () => {
  const pathname = usePathname();
  useEffect(() => {
    document.documentElement.classList.toggle("ca-hubb-inner-v25", pathname !== "/" && pathname !== "/landing");
    return () => document.documentElement.classList.remove("ca-hubb-inner-v25");
  }, [pathname]);
  return <HomeHeader />; // /landing now uses the same functional marketplace header
};

export default Header;
