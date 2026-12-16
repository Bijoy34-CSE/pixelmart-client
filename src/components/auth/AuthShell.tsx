import { BookOpen, Code2, LayoutTemplate, Shapes } from "lucide-react";

const assetTiles = [
  { icon: LayoutTemplate, label: "UI Kits", tone: "bg-primary/15 text-primary" },
  { icon: Code2, label: "Source Code", tone: "bg-teal/20 text-teal" },
  { icon: BookOpen, label: "E-books", tone: "bg-white/10 text-white" },
  { icon: Shapes, label: "Icons & 3D", tone: "bg-chart-4/20 text-chart-4" },
];

type AuthShellProps = {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer: React.ReactNode;
};

export default function AuthShell({ title, subtitle, children, footer }: AuthShellProps) {
  return (
    <section className="page-container py-12 lg:py-16">
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-3xl border bg-card shadow-sm lg:grid-cols-[1.05fr_1fr]">
        <div className="p-6 sm:p-10">
          <h1 className="text-3xl font-bold">{title}</h1>
          <p className="mt-2 text-muted-foreground">{subtitle}</p>
          <div className="mt-8">{children}</div>
          <div className="mt-6 text-center text-sm text-muted-foreground">{footer}</div>
        </div>

        <aside className="relative hidden flex-col justify-between gap-10 bg-ink p-10 text-white lg:flex">
          <div>
            <p className="text-sm font-medium uppercase tracking-widest text-white/50">PixelMart</p>
            <h2 className="mt-4 text-3xl font-bold leading-tight">
              Your next project starts with the right asset.
            </h2>
            <p className="mt-3 text-white/60">
              Buy once, download instantly, and keep every file in your library.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {assetTiles.map(({ icon: Icon, label, tone }) => (
              <div key={label} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <span className={`grid size-10 place-items-center rounded-xl ${tone}`}>
                  <Icon className="size-5" />
                </span>
                <p className="mt-3 text-sm font-medium">{label}</p>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </section>
  );
}