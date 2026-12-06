"use client";

import { useParams } from "next/navigation";
import CustomPageForm from "@/components/admin/CustomPageForm";

export default function EditCustomPage() {
  const params = useParams();
  return <CustomPageForm pageId={params?.id} />;
}
