export default function Spinner({ label = 'Loading…' }) {
  return (
    <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 text-maroon">
      <div className="h-10 w-10 animate-spin rounded-full border-2 border-gold border-t-maroon" />
      <p className="text-sm">{label}</p>
    </div>
  );
}
