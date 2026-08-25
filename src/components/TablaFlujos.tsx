import type { FilaAnual } from '../types';
import { Card } from './Card';
import { formatearMoneda, formatearNumero } from '../lib/finance';

export function TablaFlujos({ flujos }: { flujos: FilaAnual[] }) {
  return (
    <Card title="Tabla de Flujos Anuales Detallada" subtitle="Todos los componentes del cash flow, año a año">
      <div className="overflow-x-auto -mx-5">
        <table className="w-full text-xs min-w-[900px]">
          <thead>
            <tr className="text-left text-slate-500 border-b border-slate-200">
              <th className="py-2 px-3 sticky left-0 bg-white">Año</th>
              <th className="py-2 px-3 text-right">Ingresos</th>
              <th className="py-2 px-3 text-right">Opex</th>
              <th className="py-2 px-3 text-right">NOI</th>
              <th className="py-2 px-3 text-right">Intereses</th>
              <th className="py-2 px-3 text-right">Amort. Principal</th>
              <th className="py-2 px-3 text-right">CF antes Imp.</th>
              <th className="py-2 px-3 text-right">Base Imp. Reducida</th>
              <th className="py-2 px-3 text-right">Impuesto Renta</th>
              <th className="py-2 px-3 text-right font-semibold">CF Neto</th>
              <th className="py-2 px-3 text-right">DSCR</th>
              <th className="py-2 px-3 text-right">Saldo Deuda</th>
            </tr>
          </thead>
          <tbody>
            {flujos.map((f) => (
              <tr key={f.anio} className="border-b border-slate-100 hover:bg-slate-50">
                <td className="py-2 px-3 font-medium text-slate-700 sticky left-0 bg-white">{f.anio}</td>
                <td className="py-2 px-3 text-right tabular-nums text-slate-600">{formatearMoneda(f.ingresosBrutos)}</td>
                <td className="py-2 px-3 text-right tabular-nums text-slate-600">{formatearMoneda(-f.totalOpex)}</td>
                <td className="py-2 px-3 text-right tabular-nums font-medium text-slate-800">{formatearMoneda(f.noi)}</td>
                <td className="py-2 px-3 text-right tabular-nums text-slate-500">{formatearMoneda(-f.interesesPrestamo)}</td>
                <td className="py-2 px-3 text-right tabular-nums text-slate-500">{formatearMoneda(-f.amortizacionPrestamo)}</td>
                <td className="py-2 px-3 text-right tabular-nums text-slate-600">{formatearMoneda(f.cashFlowAntesImpuestos)}</td>
                <td className="py-2 px-3 text-right tabular-nums text-slate-500">{formatearMoneda(f.baseImponibleReducida)}</td>
                <td className="py-2 px-3 text-right tabular-nums text-red-500">{formatearMoneda(-f.impuestoRenta)}</td>
                <td
                  className={`py-2 px-3 text-right tabular-nums font-semibold ${
                    f.cashFlowDespuesImpuestos >= 0 ? 'text-emerald-600' : 'text-red-600'
                  }`}
                >
                  {formatearMoneda(f.cashFlowDespuesImpuestos)}
                </td>
                <td className="py-2 px-3 text-right tabular-nums text-slate-500">
                  {f.dscr !== null ? formatearNumero(f.dscr, 2) : '—'}
                </td>
                <td className="py-2 px-3 text-right tabular-nums text-slate-500">{formatearMoneda(f.saldoPendientePrestamo)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
