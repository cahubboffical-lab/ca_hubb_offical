import "leaflet/dist/leaflet.css";
import Layout from "@/components/Layout/Layout";
import "@/components/PagesComponent/ShortStay/stays.css";
export default function ShortStayLayout({ children }) { return <Layout><div className="pv-stays-responsive">{children}</div></Layout>; }
