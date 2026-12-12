import type { ReactNode } from "react";
import "./demo.css";

export default function DemoLayout({ children }: { children: ReactNode }) {
  return <div className="demo-shell">{children}</div>;
}
