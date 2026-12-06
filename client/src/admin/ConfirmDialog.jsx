export default function ConfirmDialog({ open, title, onClose, onConfirm }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-sm rounded-2xl bg-white p-6">
        <p className="font-playfair text-xl text-maroon">{title || 'Delete this record?'}</p>
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" className="btn-outline" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="btn-primary bg-wine" onClick={onConfirm}>
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
