// Centered heading flanked by two rules, with an optional light eyebrow line.
export default function SectionTitle({ title, eyebrow }: { title: string; eyebrow?: string }) {
  return (
    <div className="sec-title">
      {eyebrow && <span className="eyebrow">{eyebrow}</span>}
      <div className="row">
        <h2>{title}</h2>
      </div>
    </div>
  );
}
