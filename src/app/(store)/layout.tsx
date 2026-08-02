import type { ReactNode } from "react";
import { Providers } from "../providers";
import { Shell } from "../shell";

export default function StoreLayout({ children }: { children: ReactNode }) {
  return (
    <Providers>
      <Shell>{children}</Shell>
    </Providers>
  );
}
