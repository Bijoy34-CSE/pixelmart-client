export default function ProductDescription({ text }: { text: string }) {
  const blocks: React.ReactNode[] = [];
  let list: string[] = [];

  const flushList = () => {
    if (list.length) {
      blocks.push(
        <ul key={`list-${blocks.length}`} className="list-disc space-y-1.5 pl-5">
          {list.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      );
      list = [];
    }
  };

  text.split("\n").forEach((raw) => {
    const line = raw.trim();
    if (line.startsWith("- ")) {
      list.push(line.slice(2));
      return;
    }
    flushList();
    if (line) blocks.push(<p key={`p-${blocks.length}`}>{line}</p>);
  });
  flushList();

  return <div className="space-y-4 leading-relaxed text-muted-foreground">{blocks}</div>;
}