import HomeClient from "@/components/HomeClient";
import { getGlobalSeoMetadata } from "@/lib/seoServer";

export async function generateMetadata() {
  return getGlobalSeoMetadata();
}

export default function HomePage() {
  return <HomeClient />;
}
