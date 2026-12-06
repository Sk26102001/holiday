"use client";

import { useParams } from "next/navigation";
import FaqForm from "@/components/admin/FaqForm";

export default function EditFaqPage() {
  const params = useParams();
  return <FaqForm faqId={params?.id} />;
}
