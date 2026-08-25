import type { ResultadoVentaPromocion } from '../../types';
import { Card } from '../Card';
import { formatearMoneda, formatearPct } from '../../lib/finance';

function Fila({ label, value, bold = false }: { label: string; value: number; bold?: boolean }) {
  return (
    <div className={`flex justify-between items-center py-1.5 ${bold ? 'font-semibold text-slate-900' : 'text-slate-600 text-sm'}`}>
      <span>{label}</span>
      <span className="tabular-nums">{formatearMoneda(value)}</span>
    </div>
  );
}

export function VentaPromocionCard({ venta }: { venta: ResultadoVentaPromocion }) {
  return (
    <Card
      title={`Venta de la Promoción (mes ${venta.mesesGeneracion})`}
      subtitle="Fiscalidad de la transmisión: plusvalía municipal e impuesto sobre el beneficio de la actividad"
    >
      <div className="divide-y divide-slate-100">
        <Fila label="Precio de venta total" value={venta.precioVenta} bold />
        <Fila label="IVA repercutido (informativo, no es coste)" value={venta.ivaRepercutido} />
        <Fila label="(–) Gastos de venta" value={-venta.gastosVenta} />
        <Fila label="(–) Plusvalía municipal (IIVTNU)" value={-venta.cuotaPlusvaliaMunicipal} />
        <Fila label="(–) Impuesto sobre el beneficio" value={-venta.impuestoSobreGanancia} />
        <div className="pt-2">
          <Fila label="Neto antes de cancelar deuda" value={venta.netoAntesDeuda} bold />
        </div>
        <Fila label="(–) Cancelación préstamo promotor (deuda final)" value={-venta.deudaFinalACancelar} />
        <div className="pt-2 bg-emerald-50 -mx-5 px-5 rounded-b-xl">
          <Fila label="Neto final del proyecto" value={venta.netoFinalProyecto} bold />
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-2 gap-3 text-xs">
        <div className="bg-slate-50 rounded-lg p-2.5">
          <p className="text-slate-500">Base plusvalía municipal</p>
          <p className="font-semibold text-slate-800">{formatearMoneda(venta.basePlusvaliaMunicipal)}</p>
          <p className="text-slate-400">coef. {venta.coeficientePlusvalia.toFixed(4)}</p>
        </div>
        <div className="bg-slate-50 rounded-lg p-2.5">
          <p className="text-slate-500">Beneficio fiscal (base imponible)</p>
          <p className={`font-semibold ${venta.beneficioFiscal >= 0 ? 'text-slate-800' : 'text-red-600'}`}>
            {formatearMoneda(venta.beneficioFiscal)}
          </p>
          <p className="text-slate-400">
            tipo efectivo{' '}
            {venta.beneficioFiscal > 0 ? formatearPct(venta.impuestoSobreGanancia / venta.beneficioFiscal) : '—'}
          </p>
        </div>
      </div>
    </Card>
  );
}
