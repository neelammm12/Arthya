import { NotFoundSpotlight } from "@/components/motion/not-found/spotlight";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <NotFoundSpotlight
      className="min-h-svh"
      title="This page wandered off."
      description="The link may be old or mistyped. Your money is exactly where you left it."
      homeHref="/"
      homeLabel="Back home"
      browseHref="/dashboard"
      browseLabel="Open overview"
    />
  );
}
