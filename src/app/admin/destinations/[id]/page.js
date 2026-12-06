"use client";

import { useParams } from "next/navigation";
import DestinationForm from "@/components/admin/DestinationForm";

export default function EditDestinationPage() {
  const params = useParams();
  return <DestinationForm destinationId={params?.id} />;
}
