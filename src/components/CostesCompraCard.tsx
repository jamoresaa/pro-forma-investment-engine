import type { DesgloseCostesCompra, DatosInmueble } from '../types';
import { Card } from './Card';
import { formatearMoneda } from '../lib/finance';

function Fila({ label, value, bold = false, indent = false }: { label: string; value: number; bold?: boolean; indent?: boolean }) {
  return (
    <div className={`flex justify-between items-center py-1.5 ${bold ? 'font-semibold text-slate-900' : 'text-slate-600'} ${indent ? 'pl-4 text-xs' : 'text-sm'}`}>
      <span>{label}</span>
      <span className="tabular-nums">{formatearMoneda(value)}</span>
    </div>
  );
}

export function CostesCompraCard({ costes, inmueble }: { costes: DesgloseCostesCompra; inmueble: DatosInmueble }) {
  return (
    <Card title="Desglose de la Adquisición" subtitle="Coste total y capital propio necesario">
      <div className="divide-y divide-slate-100">
        <div className="pb-1">
          <Fila label="Precio de compra" value={costes.precioCompra} bold />
        </div>
        <div className="py-1">
          <p className="text-[11px] font-semibold text-slate-500 uppercase mt-2 mb-0.5">Impuestos</p>
          {inmueble.tipoInmueble === 'usada' ? (
            <Fila label={`ITP (${inmueble.itpPct}%)`} value={costes.itp} indent />
          ) : (
            <>
              <Fila label={`IVA (${inmueble.ivaPct}%)`} value={costes.iva} indent />
              <Fila label={`AJD (${inmueble.ajdPct}%)`} value={costes.ajd} indent />
            </>
          )}
        </div>
        <div className="py-1">
          <p className="text-[11px] font-semibold text-slate-500 uppercase mt-2 mb-0.5">Gastos</p>
          <Fila label="Notaría" value={costes.notaria} indent />
          <Fila label="Registro" value={costes.registro} indent />
          <Fila label="Gestoría" value={costes.gestoria} indent />
          <Fila label="Otros" value={costes.otros} indent />
          <Fila label="Reforma inicial" value={costes.reformaInicial} indent />
        </div>
        <div className="pt-2">
          <Fila label="Coste total de adquisición" value={costes.costeTotalAdquisicion} bold />
        </div>
        <div className="pt-2 space-y-0">
          <Fila label="(–) Importe del préstamo" value={-costes.importePrestamo} />
          <Fila label="(+) Comisión de apertura" value={costes.comisionApertura} />
        </div>
        <div className="pt-2 bg-blue-50 -mx-5 px-5 rounded-b-xl">
          <Fila label="Capital propio necesario (Equity)" value={costes.equidadInicial} bold />
        </div>
      </div>
    </Card>
  );
}
