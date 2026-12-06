import { Suspense } from "react";
import PageView from "@/components/PageView";
import { getPageSeoMetadata } from "@/lib/seoServer";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  return getPageSeoMetadata(slug);
}

export default async function CleanCustomPage({ params }) {
  const { slug } = await params;
  return (
    <Suspense fallback={<div style={{ padding: "100px", textAlign: "center" }}>Loading page...</div>}>
      <PageView initialSlug={slug} />
    </Suspense>
  );
}
