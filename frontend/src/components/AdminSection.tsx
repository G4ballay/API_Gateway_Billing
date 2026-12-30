import React, { useCallback, useEffect, useState } from 'react';
import type { AdminItem } from '../types';
import { fetchWithAuth } from '../services/api';

export interface AdminField {
  name: string;
  label: string;
  type: 'text' | 'url' | 'number' | 'money'; // money: se escribe en pesos, viaja en centavos
  optional?: boolean;
  createOnly?: boolean; // se elige al crear y después no cambia
}

interface AdminSectionProps<T extends AdminItem> {
  title: string;
  endpoint: string; // '/admin/services' o '/admin/packs'
  fields: AdminField[];
  disableWarning: string;
  note?: (item: T) => string | null; // texto extra debajo del estado
  onChanged: () => void; // para que el historial se actualice
}

const INPUT =
  'w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:border-red-500 text-sm disabled:opacity-50';

const read = (item: AdminItem, name: string) => (item as unknown as Record<string, string | number>)[name];

const show = (item: AdminItem, { name, type }: AdminField): string => {
  const value = read(item, name);
  return type === 'money' ? `$ ${(Number(value) / 100).toLocaleString('es-AR')}` : String(value ?? '');
};

// Del dato guardado a lo que se ve en el input
const toInput = (item: AdminItem, { name, type }: AdminField): string => {
  const value = read(item, name);
  return type === 'money' ? String(Number(value) / 100) : String(value ?? '');
};

// De lo que se escribió a lo que espera el backend
const toBody = (text: string, type: AdminField['type']): string | number => {
  if (type === 'money') return Math.round(Number(text) * 100);
  return type === 'number' ? Number(text) : text;
};

export const AdminSection = <T extends AdminItem>({
  title,
  endpoint,
  fields,
  disableWarning,
  note,
  onChanged,
}: AdminSectionProps<T>) => {
  const [items, setItems] = useState<T[]>([]);
  const [editing, setEditing] = useState<T | 'new' | null>(null); // null = formulario cerrado
  const [form, setForm] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => setItems(await fetchWithAuth(endpoint)), [endpoint]);

  useEffect(() => {
    load().catch((err: Error) => setError(err.message));
  }, [load]);

  const open = (item: T | 'new') => {
    setForm(Object.fromEntries(fields.map((f) => [f.name, item === 'new' ? '' : toInput(item, f)])));
    setError(null);
    setEditing(item);
  };

  // Todo lo que modifica pasa por acá: manda, recarga la lista y avisa al historial
  const send = async (path: string, method: string, body?: object) => {
    setError(null);
    setLoading(true);
    try {
      await fetchWithAuth(`${endpoint}${path}`, { method, body: body && JSON.stringify(body) });
      setEditing(null);
      await load();
      onChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo guardar');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const body = Object.fromEntries(fields.map((f) => [f.name, toBody(form[f.name], f.type)]));
    if (editing === 'new') void send('', 'POST', body);
    else if (editing) void send(`/${editing._id}`, 'PATCH', body);
  };

  const handleToggle = (item: T) => {
    if (item.enabled && !confirm(`¿Deshabilitar "${item.name}"? ${disableWarning}`)) return;
    void send(`/${item._id}/${item.enabled ? 'disable' : 'enable'}`, 'PATCH');
  };

  return (
    <section className="mb-10">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-white">{title}</h2>
        <button
          onClick={() => open('new')}
          className="px-3 py-1.5 bg-red-600 hover:bg-red-500 text-white text-xs font-medium rounded-lg transition-colors"
        >
          + Agregar
        </button>
      </div>

      {error && <p role="alert" className="mb-4 text-sm text-rose-400">{error}</p>}

      {editing && (
        <form
          onSubmit={handleSubmit}
          className="mb-4 p-6 bg-slate-900 border border-slate-800 rounded-xl grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          {fields.map((field) => (
            <label key={field.name} className="block text-xs font-medium text-slate-300">
              <span className="block mb-2">{field.label}</span>
              <input
                type={field.type === 'money' ? 'number' : field.type}
                min={field.type === 'money' ? 0.01 : 1}
                step={field.type === 'money' ? 0.01 : 1}
                value={form[field.name]}
                onChange={(e) => setForm((prev) => ({ ...prev, [field.name]: e.target.value }))}
                required={!field.optional}
                disabled={field.createOnly && editing !== 'new'}
                className={INPUT}
              />
            </label>
          ))}
          <div className="md:col-span-2 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-4 py-2 text-sm text-slate-400 hover:text-white transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50"
            >
              {loading ? 'Guardando...' : 'Guardar'}
            </button>
          </div>
        </form>
      )}

      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-x-auto">
        <table className="w-full text-left text-sm text-slate-300">
          <thead className="bg-slate-950/50 text-xs text-slate-400 border-b border-slate-800">
            <tr>
              {fields.map((field) => (
                <th key={field.name} className="px-6 py-4">{field.label}</th>
              ))}
              <th className="px-6 py-4">Estado</th>
              <th className="px-6 py-4 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {items.map((item) => (
              <tr key={item._id}>
                {fields.map((field) => (
                  <td key={field.name} className="px-6 py-4">{show(item, field)}</td>
                ))}
                <td className="px-6 py-4 text-xs">
                  <span className={item.enabled ? 'text-emerald-400' : 'text-rose-400'}>
                    {item.enabled ? 'Habilitado' : 'Deshabilitado'}
                  </span>
                  {note?.(item) && <p className="mt-1 text-amber-400">{note(item)}</p>}
                </td>
                <td className="px-6 py-4 text-right text-xs font-medium whitespace-nowrap">
                  <button onClick={() => open(item)} className="text-slate-300 hover:text-white">
                    Modificar
                  </button>
                  <button
                    onClick={() => handleToggle(item)}
                    disabled={loading}
                    className={`ml-4 ${item.enabled ? 'text-rose-400 hover:text-rose-300' : 'text-emerald-400 hover:text-emerald-300'}`}
                  >
                    {item.enabled ? 'Deshabilitar' : 'Habilitar'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};