"use client";

import { useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { ROUTES } from "@/lib/constants";

export default function MatterPage() {
  const router = useRouter();
  const params = useParams();
  const matterId = params?.matterId as string;

  useEffect(() => {
    if (matterId) {
      router.replace(ROUTES.MATTER_CHAT(matterId));
    }
  }, [matterId, router]);

  return null;
}
