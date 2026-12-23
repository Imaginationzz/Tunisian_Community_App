import type { ReactNode } from "react";
import "@/styles/tokens.css";
import "@/styles/globals.css";

export default function RootLayout({ children }: { children: ReactNode }) {
  return children;
}
