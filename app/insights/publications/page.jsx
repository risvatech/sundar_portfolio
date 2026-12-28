import { Suspense } from "react";
import PublicationsPage from "@/app/pages/PublicationsContent";

export default function Publication() {
  return (
      <Suspense fallback={null}>
        <PublicationsPage />
      </Suspense>
  );
}