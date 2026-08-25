import type { KPIs } from '../types';
import { formatearMoneda, formatearPct, formatearNumero } from '../lib/finance';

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

export function KPICards({ kpis }: { kpis: KPIs }) {
  const dscrTone = (d: number | null) => {
    if (d === null) return 'default' as const;
    if (d >= 1.3) return 'good' as const;
    if (d >= 1.0) return 'warn' as const;
    return 'bad' as const;
  };

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      <KPIBox
        label="TIR Apalancada"
        value={kpis.tirApalancada !== null ? formatearPct(kpis.tirApalancada) : 'N/D'}
        sub="Retorno anual con hipoteca"
        tone={kpis.tirApalancada !== null && kpis.tirApalancada > 0.08 ? 'good' : 'default'}
      />
      <KPIBox
        label="TIR No Apalancada"
        value={kpis.tirNoApalancada !== null ? formatearPct(kpis.tirNoApalancada) : 'N/D'}
        sub="Retorno anual del activo (sin deuda)"
      />
      <KPIBox
        label="Múltiplo sobre Equity"
        value={kpis.multiploEquity !== null ? `${formatearNumero(kpis.multiploEquity, 2)}x` : 'N/D'}
        sub="Total recibido / capital aportado"
      />
      <KPIBox
        label="Cash-on-Cash (año 1)"
        value={formatearPct(kpis.cashOnCashAnio1)}
        sub="CF después de impuestos / equity"
      />
      <KPIBox label="Cap Rate de entrada" value={formatearPct(kpis.capRateEntrada)} sub="NOI año 1 / precio compra" />
      <KPIBox
        label="DSCR (año 1)"
        value={kpis.dscrAnio1 !== null ? formatearNumero(kpis.dscrAnio1, 2) : 'N/A'}
        sub="NOI / servicio de deuda"
        tone={dscrTone(kpis.dscrAnio1)}
      />
      <KPIBox
        label="Payback"
        value={kpis.paybackAnios !== null ? `${formatearNumero(kpis.paybackAnios, 1)} años` : '> horizonte'}
        sub="Recuperación del capital vía CF"
      />
      <KPIBox
        label="Beneficio neto total"
        value={formatearMoneda(kpis.beneficioNetoTotal)}
        sub="Tras impuestos, deuda y venta"
        tone={kpis.beneficioNetoTotal > 0 ? 'good' : 'bad'}
      />
    </div>
  );
}
