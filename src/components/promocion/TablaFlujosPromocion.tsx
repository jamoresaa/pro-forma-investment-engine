import type { FilaMensualPromocion } from '../../types';
import { Card } from '../Card';
import { formatearMoneda } from '../../lib/finance';

const FASE_LABEL: Record<FilaMensualPromocion['fase'], string> = {
  licencia: 'Licencia',
  construccion: 'Construcción',
  comercializacion: 'Comercialización',
};

const FASE_COLOR: Record<FilaMensualPromocion['fase'], string> = {
  licencia: 'bg-slate-100 text-slate-600',
  construccion: 'bg-blue-100 text-blue-700',
  comercializacion: 'bg-emerald-100 text-emerald-700',
};

export function TablaFlujosPromocion({ flujos }: { flujos: FilaMensualPromocion[] }) {
  return (
    <Card title="Calendario Mensual del Proyecto" subtitle="Disposición del préstamo, intereses capitalizados y gastos de holding">
      <div className="overflow-x-auto -mx-5">
        <table className="w-full text-xs min-w-[700px]">
          <thead>
            <tr className="text-left text-slate-500 border-b border-slate-200">
              <th className="py-2 px-3 sticky left-0 bg-white">Mes</th>
              <th className="py-2 px-3">Fase</th>
              <th className="py-2 px-3 text-right">Disposición</th>
              <th className="py-2 px-3 text-right">Intereses capitalizados</th>
              <th className="py-2 px-3 text-right">Gastos holding</th>
              <th className="py-2 px-3 text-right font-semibold">Saldo préstamo</th>
            </tr>
          </thead>
          <tbody>
            {flujos.map((f) => (
              <tr key={f.mes} className="border-b border-slate-100 hover:bg-slate-50">
                <td className="py-2 px-3 font-medium text-slate-700 sticky left-0 bg-white">{f.mes}</td>
                <td className="py-2 px-3">
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${FASE_COLOR[f.fase]}`}>
                    {FASE_LABEL[f.fase]}
                  </span>
                </td>
                <td className="py-2 px-3 text-right tabular-nums text-slate-600">
                  {f.disposicionMes > 0 ? formatearMoneda(f.disposicionMes) : '—'}
                </td>
                <td className="py-2 px-3 text-right tabular-nums text-red-500">{formatearMoneda(f.interesesMes)}</td>
                <td className="py-2 px-3 text-right tabular-nums text-slate-500">{formatearMoneda(f.gastosHoldingMes)}</td>
                <td className="py-2 px-3 text-right tabular-nums font-semibold text-slate-800">
                  {formatearMoneda(f.saldoPrestamo)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
