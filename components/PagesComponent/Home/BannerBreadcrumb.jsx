import Link from "next/link";
import { ChevronRight } from "lucide-react";

export default function BannerBreadcrumb({ title }) {
  return (
    <nav className="cah-banner-breadcrumb" aria-label="Breadcrumb">
      <Link href="/">Home</Link>
      <ChevronRight size={17} aria-hidden="true" />
      <span>{title}</span>
    </nav>
  );
}
