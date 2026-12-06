import { Suspense } from "react";
import CategoryView from "@/components/CategoryView";
import { getCategorySeoMetadata } from "@/lib/seoServer";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  return getCategorySeoMetadata(slug);
}

export default async function CategorySlugPage({ params }) {
  const { slug } = await params;
  return (
    <Suspense fallback={<div style={{ padding: "100px", textAlign: "center" }}>Loading category...</div>}>
      <CategoryView initialSlug={slug} />
    </Suspense>
  );
}
