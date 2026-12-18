type LegalSection = { id: string; title: string; body: React.ReactNode };

type LegalPageProps = {
  eyebrow: string;
  title: string;
  updated: string;
  intro: React.ReactNode;
  sections: LegalSection[];
};

export default function LegalPage({ eyebrow, title, updated, intro, sections }: LegalPageProps) {
  return (
    <div className="page-container py-16">
      <header className="max-w-3xl">
        <p className="text-sm font-semibold tracking-widest text-primary uppercase">{eyebrow}</p>
        <h1 className="mt-3 font-heading text-4xl font-bold tracking-tight text-ink sm:text-5xl">{title}</h1>
        <p className="mt-3 text-sm text-muted-foreground">Last updated {updated}</p>
        <div className="mt-6 text-lg leading-relaxed text-muted-foreground">{intro}</div>
      </header>

      <div className="mt-12 grid gap-10 lg:grid-cols-[220px_1fr]">
        <nav aria-label="On this page" className="hidden lg:block">
          <div className="sticky top-24 space-y-1 border-l pl-4 text-sm">
            <p className="mb-3 font-medium text-ink">On this page</p>
            {sections.map((s) => (
              <a key={s.id} href={`#${s.id}`} className="block py-1 text-muted-foreground transition hover:text-primary">
                {s.title}
              </a>
            ))}
          </div>
        </nav>

        <article className="max-w-3xl space-y-12">
          {sections.map((s, i) => (
            <section key={s.id} id={s.id} className="scroll-mt-24">
              <h2 className="font-heading text-2xl font-semibold text-ink">
                <span className="mr-2 text-primary">{String(i + 1).padStart(2, "0")}</span>
                {s.title}
              </h2>
              <div className="mt-4 space-y-4 leading-relaxed text-muted-foreground [&_li]:pl-1 [&_strong]:text-ink [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">
                {s.body}
              </div>
            </section>
          ))}
        </article>
      </div>
    </div>
  );
}