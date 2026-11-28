export default function Pagination({ page, pages, onPage }) {
  if (pages <= 1) return null;
  return (
    <div className="mt-8 flex justify-center gap-2">
      {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
        <button
          key={p}
          onClick={() => onPage(p)}
          className={`h-9 w-9 rounded-full text-sm ${
            p === page ? 'bg-maroon text-cream' : 'bg-white text-wine shadow-card'
          }`}
        >
          {p}
        </button>
      ))}
    </div>
  );
}
