import { Suspense } from "react";
import CategoryView from "@/components/CategoryView";

export default async function LegacyCategoryPage({ searchParams }) {
  const sp = await searchParams;
  return (
    <Suspense fallback={<div style={{ padding: "100px", textAlign: "center" }}>Loading category...</div>}>
      <CategoryView initialSlug={sp?.q} />
    </Suspense>
  );
}
