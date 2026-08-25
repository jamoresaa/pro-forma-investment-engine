import type { KPIsPromocion } from '../../types';
import { formatearMoneda, formatearPct, formatearNumero } from '../../lib/finance';

function KPIBox({
  label,
  value,
  sub,
  tone = 'default',
}: {
  label: string;
  value: string;
  sub?: string;
  tone?: 'default' | 'good' | 'bad' | 'warn';
}) {
  const toneClasses = {
    default: 'text-slate-900',
    good: 'text-emerald-600',
    bad: 'text-red-600',
    warn: 'text-amber-600',
  }[tone];

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 flex flex-col justify-between min-h-[92px]">
      <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wide">{label}</span>
      <div className="mt-1">
        <span className={`text-2xl font-bold tabular-nums ${toneClasses}`}>{value}</span>
        {sub && <p className="text-[11px] text-slate-400 mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

export function KPICardsPromocion({ kpis }: { kpis: KPIsPromocion }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      <KPIBox
        label="Duración del proyecto"
        value={`${kpis.duracionTotalMeses} meses`}
        sub="licencia + obra + comercialización"
      />
      <KPIBox
        label="Margen bruto s/coste"
        value={formatearPct(kpis.margenBrutoSobreCoste)}
        sub="(precio venta - coste all-in) / coste"
        tone={kpis.margenBrutoSobreCoste > 0.15 ? 'good' : kpis.margenBrutoSobreCoste > 0 ? 'warn' : 'bad'}
      />
      <KPIBox
        label="TIR del proyecto"
        value={kpis.tirProyecto !== null ? formatearPct(kpis.tirProyecto) : 'N/D'}
        sub="anualizada, equity total in/out"
      />
      <KPIBox
        label="Beneficio neto total"
        value={formatearMoneda(kpis.beneficioNetoTotalProyecto)}
        sub="antes de reparto Sponsor/Inversores"
        tone={kpis.beneficioNetoTotalProyecto > 0 ? 'good' : 'bad'}
      />
      <KPIBox
        label="Precio venta punto equilibrio"
        value={formatearMoneda(kpis.precioVentaPuntoEquilibrio)}
        sub="beneficio neto = 0"
      />
      <KPIBox
        label="Margen de seguridad"
        value={formatearPct(kpis.margenSeguridadPct)}
        sub="caída de precio hasta el equilibrio"
        tone={kpis.margenSeguridadPct > 0.15 ? 'good' : kpis.margenSeguridadPct > 0 ? 'warn' : 'bad'}
      />
      <KPIBox
        label="Coste por m² construido"
        value={kpis.costePorM2Construido !== null ? formatearMoneda(kpis.costePorM2Construido, 0) : 'N/D'}
        sub="coste all-in / edificabilidad"
      />
      <KPIBox
        label="Precio de venta por m²"
        value={kpis.precioVentaPorM2 !== null ? formatearMoneda(kpis.precioVentaPorM2, 0) : 'N/D'}
        sub={kpis.precioVentaPorM2 !== null && kpis.costePorM2Construido !== null ? `x${formatearNumero(kpis.precioVentaPorM2 / (kpis.costePorM2Construido || 1), 2)} s/coste` : undefined}
      />
    </div>
  );
}
