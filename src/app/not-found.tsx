import { Reveal } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-24 text-center">
      <Reveal>
        <p className="subhead">404</p>
        <h1 className="mt-3 text-3xl font-semibold text-white">Page not found</h1>
        <p className="mt-3 max-w-md text-sm text-white">
          The page you requested is not available.
        </p>
        <div className="mt-6">
          <Button href="/">Back to home</Button>
        </div>
      </Reveal>
    </main>
  );
}
