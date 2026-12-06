import { Suspense } from "react";
import CategoryView from "@/components/CategoryView";

export default async function CategorySlugPage({ params }) {
  const { slug } = await params;
  return (
    <Suspense fallback={<div style={{ padding: "100px", textAlign: "center" }}>Loading category...</div>}>
      <CategoryView initialSlug={slug} />
    </Suspense>
  );
}
