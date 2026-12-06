import { Suspense } from "react";
import BlogView from "@/components/BlogView";
import { getBlogSeoMetadata } from "@/lib/seoServer";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  return getBlogSeoMetadata(slug);
}

export default async function BlogSlugPage({ params }) {
  const { slug } = await params;
  return (
    <Suspense fallback={<div style={{ padding: "100px", textAlign: "center" }}>Loading blog...</div>}>
      <BlogView initialSlug={slug} />
    </Suspense>
  );
}
