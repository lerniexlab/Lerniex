import { CatalogLayout } from "@/components/layout/catalog-layout";
import type { ReactNode } from "react";

export default function CatalogGroupLayout({ children }: { children: ReactNode }) {
  return <CatalogLayout>{children}</CatalogLayout>;
}
