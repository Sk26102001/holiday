import { Suspense } from "react";
import DestinationView from "@/components/DestinationView";

export default async function DestinationSlugPage({ params }) {
  const { slug } = await params;
  return (
    <Suspense fallback={<div style={{ padding: "100px", textAlign: "center" }}>Loading destination...</div>}>
      <DestinationView initialSlug={slug} />
    </Suspense>
  );
}
