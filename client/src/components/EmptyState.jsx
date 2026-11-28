export default function EmptyState({ title, text }) {
  return (
    <div className="rounded-2xl border border-dashed border-gold/50 bg-white px-6 py-16 text-center">
      <h3 className="font-playfair text-2xl text-maroon">{title}</h3>
      {text && <p className="mt-2 text-sm text-wine/70">{text}</p>}
    </div>
  );
}
