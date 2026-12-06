import { Suspense } from "react";
import DestinationView from "@/components/DestinationView";

export default async function LegacyDestinationPage({ searchParams }) {
  const sp = await searchParams;
  return (
    <Suspense fallback={<div style={{ padding: "100px", textAlign: "center" }}>Loading destination...</div>}>
      <DestinationView initialSlug={sp?.q} />
    </Suspense>
  );
}
