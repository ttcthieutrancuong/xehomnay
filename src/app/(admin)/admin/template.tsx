import type { ReactNode } from "react";

export default function AdminTemplate({
  children,
}: Readonly<{ children: ReactNode }>) {
  return <div className="admin-route-enter">{children}</div>;
}
