import { Suspense } from "react";
import PackageView from "@/components/PackageView";

export default async function LegacyPackagePage({ searchParams }) {
  const sp = await searchParams;
  return (
    <Suspense fallback={<div style={{ padding: "100px", textAlign: "center" }}>Loading package details...</div>}>
      <PackageView initialSlug={sp?.q} />
    </Suspense>
  );
}
