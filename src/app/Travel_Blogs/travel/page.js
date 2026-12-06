import { Suspense } from "react";
import BlogView from "@/components/BlogView";
import { getBlogSeoMetadata } from "@/lib/seoServer";

export async function generateMetadata({ searchParams }) {
  const sp = await searchParams;
  return getBlogSeoMetadata(sp?.q);
}

export default async function LegacyTravelBlogPage({ searchParams }) {
  const sp = await searchParams;
  return (
    <Suspense fallback={<div style={{ padding: "100px", textAlign: "center" }}>Loading blog...</div>}>
      <BlogView initialSlug={sp?.q} />
    </Suspense>
  );
}
