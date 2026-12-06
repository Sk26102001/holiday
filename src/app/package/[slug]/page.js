import { Suspense } from "react";
import PackageView from "@/components/PackageView";
import { getPackageSeoMetadata } from "@/lib/seoServer";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  return getPackageSeoMetadata(slug);
}

export default async function PackageSlugPage({ params }) {
  const { slug } = await params;
  return (
    <Suspense fallback={<div style={{ padding: "100px", textAlign: "center" }}>Loading package details...</div>}>
      <PackageView initialSlug={slug} />
    </Suspense>
  );
}
