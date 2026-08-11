import { RootApp } from "@/components/AppShell";

export default function HomePage() {
  // The app is fully client-side rendered. A single provider supplies
  // authentication + routing inside the AppShell.
  return <RootApp />;
}
