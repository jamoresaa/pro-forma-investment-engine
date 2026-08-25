import type { ResultadoVenta } from '../types';
import { Card } from './Card';
import { formatearMoneda, formatearPct } from '../lib/finance';

function Fila({ label, value, bold = false }: { label: string; value: number; bold?: boolean }) {
  return (
    <div className={`flex justify-between items-center py-1.5 ${bold ? 'font-semibold text-slate-900' : 'text-slate-600 text-sm'}`}>
      <span>{label}</span>
      <span className="tabular-nums">{formatearMoneda(value)}</span>
    </div>
  );
}

export function VentaCard({ venta, horizonteAnios }: { venta: ResultadoVenta; horizonteAnios: number }) {
  return (
    <Card title={`Venta en el Año ${horizonteAnios}`} subtitle="Fiscalidad de la desinversión: plusvalía municipal y ganancia patrimonial">
      <div className="divide-y divide-slate-100">
        <Fila label="Precio de venta estimado" value={venta.precioVenta} bold />
        <Fila label="(–) Gastos de venta" value={-venta.gastosVenta} />
        <Fila label="(–) Plusvalía municipal (IIVTNU)" value={-venta.cuotaPlusvaliaMunicipal} />
        <Fila label="(–) Impuesto ganancia patrimonial" value={-venta.impuestoGananciaPatrimonial} />
        <div className="pt-2">
          <Fila label="Neto antes de cancelar deuda" value={venta.netoVendedorAntesDeuda} bold />
        </div>
        <Fila label="(–) Cancelación de hipoteca" value={-venta.cancelacionHipoteca} />
        <div className="pt-2 bg-emerald-50 -mx-5 px-5 rounded-b-xl">
          <Fila label="Neto final para el inversor" value={venta.netoVendedorFinal} bold />
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-2 gap-3 text-xs">
        <div className="bg-slate-50 rounded-lg p-2.5">
          <p className="text-slate-500">Base plusvalía municipal</p>
          <p className="font-semibold text-slate-800">{formatearMoneda(venta.basePlusvaliaMunicipal)}</p>
          <p className="text-slate-400">coef. {venta.coeficientePlusvalia.toFixed(2)}</p>
        </div>
        <div className="bg-slate-50 rounded-lg p-2.5">
          <p className="text-slate-500">Ganancia patrimonial</p>
          <p className={`font-semibold ${venta.gananciaPatrimonial >= 0 ? 'text-slate-800' : 'text-red-600'}`}>
            {formatearMoneda(venta.gananciaPatrimonial)}
          </p>
          <p className="text-slate-400">
            tipo efectivo{' '}
            {venta.gananciaPatrimonial > 0
              ? formatearPct(venta.impuestoGananciaPatrimonial / venta.gananciaPatrimonial)
              : '—'}
          </p>
        </div>
      </div>
    </Card>
  );
}
