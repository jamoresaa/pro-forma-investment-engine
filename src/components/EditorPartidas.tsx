import { formatearMoneda } from '../lib/finance';

interface Partida {
  id: string;
  concepto: string;
  importe: number;
}

/** Editor genérico de líneas de presupuesto (partidas de reforma, PEM, etc.)
 * con alta, edición y baja de filas. */
export function EditorPartidas<T extends Partida>({
  partidas,
  onChange,
  crearPartida,
}: {
  partidas: T[];
  onChange: (partidas: T[]) => void;
  crearPartida: () => T;
}) {
  const total = partidas.reduce((s, p) => s + p.importe, 0);

  const actualizar = (id: string, campo: 'concepto' | 'importe', valor: string | number) => {
    onChange(partidas.map((p) => (p.id === id ? { ...p, [campo]: valor } : p)));
  };

  const eliminar = (id: string) => {
    onChange(partidas.filter((p) => p.id !== id));
  };

  const anadir = () => {
    onChange([...partidas, crearPartida()]);
  };

  return (
    <div className="space-y-2">
      {partidas.map((p) => (
        <div key={p.id} className="flex items-center gap-2">
          <input
            type="text"
            value={p.concepto}
            onChange={(e) => actualizar(p.id, 'concepto', e.target.value)}
            placeholder="Concepto"
            className="flex-1 px-3 py-1.5 text-xs rounded-lg border border-slate-300 outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
          />
          <div className="flex items-center rounded-lg border border-slate-300 overflow-hidden w-32">
            <input
              type="number"
              value={Number.isFinite(p.importe) ? p.importe : 0}
              step={100}
              onChange={(e) => actualizar(p.id, 'importe', e.target.value === '' ? 0 : parseFloat(e.target.value))}
              className="w-full px-2 py-1.5 text-xs text-right outline-none bg-transparent"
            />
            <span className="pr-2 text-xs text-slate-400">€</span>
          </div>
          <button
            type="button"
            onClick={() => eliminar(p.id)}
            className="text-slate-400 hover:text-red-500 transition-colors px-1"
            aria-label="Eliminar partida"
          >
            ✕
          </button>
        </div>
      ))}

      <div className="flex items-center justify-between pt-1">
        <button
          type="button"
          onClick={anadir}
          className="text-xs px-3 py-1.5 rounded-lg border border-dashed border-slate-300 text-slate-500 hover:bg-slate-50 transition-colors"
        >
          + Añadir partida
        </button>
        <span className="text-xs font-semibold text-slate-700">
          Total: {formatearMoneda(total)}
        </span>
      </div>
    </div>
  );
}
