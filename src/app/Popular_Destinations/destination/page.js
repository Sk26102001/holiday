import { Suspense } from "react";
import DestinationView from "@/components/DestinationView";
import { getDestinationSeoMetadata } from "@/lib/seoServer";

export async function generateMetadata({ searchParams }) {
  const sp = await searchParams;
  return getDestinationSeoMetadata(sp?.q);
}

export default async function LegacyDestinationPage({ searchParams }) {
  const sp = await searchParams;
  return (
    <Suspense fallback={<div style={{ padding: "100px", textAlign: "center" }}>Loading destination...</div>}>
      <DestinationView initialSlug={sp?.q} />
    </Suspense>
  );
}
