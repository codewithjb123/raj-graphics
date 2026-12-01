"use client";

import { useParams } from "next/navigation";
import { DesignForm } from "@/components/admin/DesignForm";

export function EditDesign() {
  const { id } = useParams<{ id: string }>();
  const num = Number(id);
  if (!Number.isInteger(num) || num <= 0) return <p className="text-offer">Design not found.</p>;
  // key: a fresh form for each design
  return <DesignForm key={num} id={num} />;
}
