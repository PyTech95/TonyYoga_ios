import { Link } from "react-router-dom";
import Logo from "@/components/Logo";
import { useSeo } from "@/lib/seo";

/** Shown for an address that doesn't exist (before: a silent jump to the home page). */
export default function NotFound() {
  useSeo({ title: "Page not found | TonYoga™", description: "This page doesn't exist on TonYoga.", noindex: true });
  return (
    <div data-testid="not-found-page" className="min-h-[70vh] flex items-center justify-center px-6 py-16">
      <div className="max-w-md text-center">
        <Logo size={72} className="mx-auto mb-6" />
        <div className="eyebrow mb-2">Page not found</div>
        <h1 className="serif text-3xl sm:text-4xl leading-tight">This page isn't here.</h1>
        <p className="text-[#545E56] mt-3 leading-relaxed">The link may be old or mistyped. Everything else is one step away.</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link to="/" data-testid="not-found-home" className="pill pill-primary">Home</Link>
          <Link to="/programs" data-testid="not-found-videos" className="pill pill-ghost">Video Library</Link>
          <Link to="/schedule" data-testid="not-found-schedule" className="pill pill-ghost">Live classes</Link>
        </div>
      </div>
    </div>
  );
}
