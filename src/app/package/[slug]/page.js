import { Suspense } from "react";
import PackageView from "@/components/PackageView";

export default async function PackageSlugPage({ params }) {
  const { slug } = await params;
  return (
    <Suspense fallback={<div style={{ padding: "100px", textAlign: "center" }}>Loading package details...</div>}>
      <PackageView initialSlug={slug} />
    </Suspense>
  );
}
