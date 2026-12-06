import { Suspense } from "react";
import PackageView from "@/components/PackageView";
import { getPackageSeoMetadata } from "@/lib/seoServer";

export async function generateMetadata({ searchParams }) {
  const sp = await searchParams;
  return getPackageSeoMetadata(sp?.q);
}

export default async function LegacyPackagePage({ searchParams }) {
  const sp = await searchParams;
  return (
    <Suspense fallback={<div style={{ padding: "100px", textAlign: "center" }}>Loading package details...</div>}>
      <PackageView initialSlug={sp?.q} />
    </Suspense>
  );
}
