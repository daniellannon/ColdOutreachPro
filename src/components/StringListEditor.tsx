import { PlusCircle, Trash2 } from 'lucide-react';

interface Props {
  label: string;
  items: string[];
  onChange: (items: string[]) => void;
  placeholder?: string;
  helper?: string;
}

export default function StringListEditor({ label, items, onChange, placeholder, helper }: Props) {
  const add = () => onChange([...items, '']);
  const remove = (i: number) => onChange(items.filter((_, idx) => idx !== i));
  const update = (i: number, value: string) =>
    onChange(items.map((v, idx) => (idx === i ? value : v)));

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <label className="block text-sm font-medium text-gray-700">{label}</label>
        <button
          type="button"
          onClick={add}
          className="inline-flex items-center text-sm text-blue-600 hover:text-blue-700"
        >
          <PlusCircle className="w-4 h-4 mr-1" />
          Add
        </button>
      </div>
      {helper && <p className="text-xs text-gray-500 mb-2">{helper}</p>}
      {items.length === 0 && (
        <p className="text-xs text-gray-400 italic mb-2">No entries yet.</p>
      )}
      {items.map((item, i) => (
        <div key={i} className="flex gap-2 mb-2">
          <input
            type="text"
            value={item}
            onChange={(e) => update(i, e.target.value)}
            placeholder={placeholder}
            className="flex-1 rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 text-sm"
          />
          <button
            type="button"
            onClick={() => remove(i)}
            className="text-red-600 hover:text-red-700"
            aria-label="Remove"
          >
            <Trash2 className="w-5 h-5" />
          </button>
        </div>
      ))}
    </div>
  );
}
