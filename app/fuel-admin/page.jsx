import PageClient from "./PageClient";

export const dynamic = "force-dynamic";

export default function Page(props) {
    return <PageClient {...props} />;
}