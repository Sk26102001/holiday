import { Suspense } from "react";
import DestinationView from "@/components/DestinationView";
import { getDestinationSeoMetadata } from "@/lib/seoServer";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  return getDestinationSeoMetadata(slug);
}

export default async function DestinationSlugPage({ params }) {
  const { slug } = await params;
  return (
    <Suspense fallback={<div style={{ padding: "100px", textAlign: "center" }}>Loading destination...</div>}>
      <DestinationView initialSlug={slug} />
    </Suspense>
  );
}
