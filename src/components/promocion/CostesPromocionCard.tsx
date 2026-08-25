import type { DesgloseCostesPromocion, DatosSueloPromocion } from '../../types';
import { Card } from '../Card';
import { formatearMoneda } from '../../lib/finance';

function Fila({ label, value, bold = false, indent = false }: { label: string; value: number; bold?: boolean; indent?: boolean }) {
  return (
    <div className={`flex justify-between items-center py-1.5 ${bold ? 'font-semibold text-slate-900' : 'text-slate-600'} ${indent ? 'pl-4 text-xs' : 'text-sm'}`}>
      <span>{label}</span>
      <span className="tabular-nums">{formatearMoneda(value)}</span>
    </div>
  );
}

export function CostesPromocionCard({
  costes,
  suelo,
}: {
  costes: DesgloseCostesPromocion;
  suelo: DatosSueloPromocion;
}) {
  return (
    <Card title="Desglose de Costes del Proyecto" subtitle="Coste all-in y capital propio necesario">
      <div className="divide-y divide-slate-100">
        <div className="pb-1">
          <Fila label="Precio de compra del suelo" value={costes.precioCompraSuelo} bold />
        </div>
        <div className="py-1">
          <p className="text-[11px] font-semibold text-slate-500 uppercase mt-2 mb-0.5">Impuestos y gastos suelo</p>
          {suelo.origenSuelo === 'particular' ? (
            <Fila label={`ITP (${suelo.itpPct}%)`} value={costes.itp} indent />
          ) : (
            <>
              <Fila label={`IVA (${suelo.ivaPct}%)`} value={costes.iva} indent />
              <Fila label={`AJD (${suelo.ajdPct}%)`} value={costes.ajd} indent />
            </>
          )}
          <Fila label="Notaría + Registro + Gestoría" value={costes.notaria + costes.registro + costes.gestoria} indent />
          <Fila label="Otros gastos de compra" value={costes.otrosGastosCompra} indent />
          <Fila label="Coste total del suelo" value={costes.costeTotalSuelo} indent />
        </div>
        <div className="py-1">
          <p className="text-[11px] font-semibold text-slate-500 uppercase mt-2 mb-0.5">Construcción</p>
          <Fila label="PEM (partidas)" value={costes.totalPEM} indent />
          <Fila label="Honorarios técnicos" value={costes.honorariosTecnicos} indent />
          <Fila label="ICIO" value={costes.icio} indent />
          <Fila label="Tasas de licencia" value={costes.tasasLicencia} indent />
          <Fila label="Contingencia" value={costes.contingencia} indent />
          <Fila label="Coste total de construcción" value={costes.costeTotalConstruccion} indent />
        </div>
        <div className="py-1">
          <p className="text-[11px] font-semibold text-slate-500 uppercase mt-2 mb-0.5">Holding y financiación</p>
          <Fila label="Holding (IBI, seguro obra, otros)" value={costes.totalComercializacionHolding} indent />
          <Fila label="Comisión de apertura" value={costes.comisionApertura} indent />
          <Fila label="Comisión de no dispuesto" value={costes.comisionNoDispuesto} indent />
          <Fila label="Intereses capitalizados" value={costes.interesesCapitalizados} indent />
        </div>
        <div className="pt-2">
          <Fila label="Coste total del proyecto (all-in)" value={costes.costeTotalProyectoConFinanciero} bold />
        </div>
        <div className="pt-2 space-y-0">
          <Fila label="(–) Préstamo promotor dispuesto" value={-costes.importePrestamoTotalDispuesto} />
          <Fila label="(–) Intereses capitalizados (deuda final)" value={-costes.interesesCapitalizados} />
        </div>
        <div className="pt-2 bg-blue-50 -mx-5 px-5 rounded-b-xl">
          <Fila label="Capital propio total necesario (Equity)" value={costes.equidadTotal} bold />
        </div>
      </div>
    </Card>
  );
}
