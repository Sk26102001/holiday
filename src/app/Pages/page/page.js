import { Suspense } from "react";
import PageView from "@/components/PageView";

export default async function LegacyCustomPage({ searchParams }) {
  const sp = await searchParams;
  return (
    <Suspense fallback={<div style={{ padding: "100px", textAlign: "center" }}>Loading page...</div>}>
      <PageView initialSlug={sp?.q} />
    </Suspense>
  );
}
