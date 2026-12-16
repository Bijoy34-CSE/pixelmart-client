import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function HomePage() {
  return (
    <section className="mx-auto max-w-3xl px-6 py-24">
      <Badge variant="secondary">Theme check</Badge>
      <h1 className="mt-4 text-5xl font-bold">
        Digital assets, made by <span className="text-primary">real creators</span>
      </h1>
      <p className="mt-4 text-lg text-muted-foreground">
        UI kits, templates, source code and more, ready to download the moment you buy.
      </p>
      <div className="mt-8 flex gap-3">
        <Button size="lg">Explore products</Button>
        <Button size="lg" variant="outline">Become a seller</Button>
      </div>
    </section>
  );
}