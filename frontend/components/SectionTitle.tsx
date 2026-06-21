export default function SectionTitle({
  eyebrow,
  title,
  description,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="mb-8">
      {eyebrow ? <p className="mb-3 text-sm uppercase tracking-[0.3em] text-orange-400/80">{eyebrow}</p> : null}
      <h2 className="text-3xl font-semibold md:text-5xl">{title}</h2>
      {description ? <p className="mt-4 max-w-3xl text-white/65">{description}</p> : null}
    </div>
  );
}
