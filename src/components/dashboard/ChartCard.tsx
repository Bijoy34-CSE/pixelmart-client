type ChartCardProps = {
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
};

export default function ChartCard({ title, description, children, className }: ChartCardProps) {
  return (
    <section className={`rounded-2xl border bg-card p-6 ${className ?? ""}`}>
      <h2 className="font-semibold">{title}</h2>
      {description && <p className="text-sm text-muted-foreground">{description}</p>}
      <div className="mt-6 h-64">{children}</div>
    </section>
  );
}