import { Suspense } from "react";
import BlogView from "@/components/BlogView";

export default async function BlogSlugPage({ params }) {
  const { slug } = await params;
  return (
    <Suspense fallback={<div style={{ padding: "100px", textAlign: "center" }}>Loading blog...</div>}>
      <BlogView initialSlug={slug} />
    </Suspense>
  );
}
