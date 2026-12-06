import { Suspense } from "react";
import BlogView from "@/components/BlogView";

export default async function LegacyTravelBlogPage({ searchParams }) {
  const sp = await searchParams;
  return (
    <Suspense fallback={<div style={{ padding: "100px", textAlign: "center" }}>Loading blog...</div>}>
      <BlogView initialSlug={sp?.q} />
    </Suspense>
  );
}
