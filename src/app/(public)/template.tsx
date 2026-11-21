import type { ReactNode } from "react";

export default function PublicTemplate({
  children,
}: Readonly<{ children: ReactNode }>) {
  return <div className="public-route-enter">{children}</div>;
}
