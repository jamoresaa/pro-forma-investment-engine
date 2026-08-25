import type { DatosCapitalPromocion } from '../../types';
import { Card } from '../Card';
import { NumberField, Grid } from '../Field';

export function FormCapital({
  data,
  onChange,
}: {
  data: DatosCapitalPromocion;
  onChange: (d: DatosCapitalPromocion) => void;
}) {
  const set = <K extends keyof DatosCapitalPromocion>(k: K, v: DatosCapitalPromocion[K]) =>
    onChange({ ...data, [k]: v });

  return (
    <Card
      title="7. Estructura de Capital (Sponsor / Inversores)"
      subtitle="Split de equity, retorno preferente y promote para el capital raising"
    >
      <div className="space-y-4">
        <Grid cols={2}>
          <NumberField
            label="% Equity aportado por el Sponsor (GP)"
            value={data.pctEquitySponsor}
            onChange={(v) => set('pctEquitySponsor', Math.min(100, Math.max(0, v)))}
            suffix="%"
            step={5}
            min={0}
            max={100}
            help="el resto lo aportan los Inversores (LP)"
          />
          <NumberField
            label="Retorno preferente (pref)"
            value={data.prefReturnAnualPct}
            onChange={(v) => set('prefReturnAnualPct', v)}
            suffix="% anual"
            step={0.5}
            help="simple, prorrateado por meses del proyecto"
          />
        </Grid>

        <NumberField
          label="Promote del Sponsor sobre el exceso"
          value={data.promoteSponsorPct}
          onChange={(v) => set('promoteSponsorPct', Math.min(100, Math.max(0, v)))}
          suffix="%"
          step={5}
          min={0}
          max={100}
          help="carry sobre el beneficio que excede el pref"
        />

        <div className="pt-3 border-t border-slate-100">
          <p className="text-[11px] text-slate-500 leading-relaxed bg-blue-50 border border-blue-200 rounded-lg p-2.5">
            💡 <strong>Waterfall de 3 tramos (sin catch-up):</strong> 1) devolución del capital aportado
            pro-rata; 2) retorno preferente simple pro-rata a cada parte; 3) el remanente se reparte
            <strong> {data.promoteSponsorPct}% Sponsor / {100 - data.promoteSponsorPct}% Inversores</strong>.
            Es una estructura simplificada y transparente para presentar a inversores — no incluye
            catch-up del Sponsor ni tramos adicionales de hurdle.
          </p>
        </div>
      </div>
    </Card>
  );
}
