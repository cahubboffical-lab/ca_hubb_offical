"use client";

import CustomLink from "@/components/Common/CustomLink";
import { usePathname } from "next/navigation";
import { useSelector } from "react-redux";
import { getIsLoggedIn } from "@/redux/reducer/authSlice";
import { setIsLoginOpen } from "@/redux/reducer/globalStateSlice";
import { Plus } from "lucide-react";

// Matches the four Flutter tabs and the center posting action.
const tabs = [
  { label: "Home", href: "/landing", icon: "home" },
  { label: "Chat", href: "/chat", icon: "chat", protected: true },
  { label: "Post Ad", href: "/ad-listing", post: true, protected: true },
  { label: "My Ads", href: "/my-ads", icon: "myads", protected: true },
  { label: "Profile", href: "/profile", icon: "profile", protected: true },
];

export default function AppStyleBottomNav() {
  const pathname = usePathname();
  const isLoggedIn = useSelector(getIsLoggedIn);
  const preventGuestAccess = (event, tab) => {
    if (tab.protected && !isLoggedIn) {
      event.preventDefault();
      setIsLoginOpen(true);
    }
  };

  return (
    <nav className="ca-app-bottom-nav" aria-label="CA HUBB mobile navigation">
      {tabs.map((tab) => {
        const isActive = pathname === tab.href || (tab.href === "/landing" && pathname === "/");
        return (
          <CustomLink
            key={tab.label}
            href={tab.href}
            onClick={(e) => preventGuestAccess(e, tab)}
            className={`ca-app-bottom-link ${tab.post ? "ca-app-post-link" : ""} ${isActive ? "ca-app-is-active" : ""}`}
            aria-label={tab.label}
          >
            <span className="ca-app-bottom-icon">
              {tab.post ? <Plus size={27} strokeWidth={2.7} /> : (
                <img src={`/ca-hubb-app/bottomnav/${tab.icon}${isActive ? "_active" : ""}.svg`} width="24" height="24" alt="" aria-hidden="true" />
              )}
            </span>
            <span className="ca-app-bottom-label">{tab.label}</span>
          </CustomLink>
        );
      })}
    </nav>
  );
}
