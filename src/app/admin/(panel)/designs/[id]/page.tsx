import { Suspense } from "react";
import { EditDesign } from "./EditDesign";

export default function EditDesignPage() {
  return (
    <Suspense fallback={<p className="text-muted">Loading design…</p>}>
      <EditDesign />
    </Suspense>
  );
}
