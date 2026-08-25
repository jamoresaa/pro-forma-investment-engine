import type { DatosVenta } from '../types';
import { Card } from './Card';
import { NumberField, Grid, RadioGroup, Toggle } from './Field';

export function FormVenta({
  data,
  onChange,
}: {
  data: DatosVenta;
  onChange: (d: DatosVenta) => void;
}) {
  const set = <K extends keyof DatosVenta>(k: K, v: DatosVenta[K]) => onChange({ ...data, [k]: v });

  return (
    <Card title="5. Venta / Salida" subtitle="Horizonte de inversión y fiscalidad de la desinversión">
      <div className="space-y-4">
        <NumberField label="Horizonte de inversión" value={data.horizonteAnios} onChange={(v) => set('horizonteAnios', Math.max(1, Math.round(v)))} suffix="años" step={1} min={1} max={30} />

        <RadioGroup
          label="Método de valoración de salida"
          value={data.metodoValoracionSalida}
          onChange={(v) => set('metodoValoracionSalida', v)}
          options={[
            { value: 'apreciacion', label: 'Apreciación anual del valor' },
            { value: 'cap_rate_salida', label: 'Cap rate de salida (NOI / cap)' },
          ]}
        />

        <Grid cols={2}>
          {data.metodoValoracionSalida === 'apreciacion' ? (
            <NumberField label="Apreciación anual" value={data.apreciacionAnualPct} onChange={(v) => set('apreciacionAnualPct', v)} suffix="%" step={0.25} />
          ) : (
            <NumberField label="Cap rate de salida" value={data.capRateSalidaPct} onChange={(v) => set('capRateSalidaPct', v)} suffix="%" step={0.1} />
          )}
          <NumberField label="Gastos de venta (agencia, etc.)" value={data.gastosVentaPct} onChange={(v) => set('gastosVentaPct', v)} suffix="% precio" step={0.25} />
        </Grid>

        <NumberField label="Coste fijo cancelación hipoteca" value={data.cancelacionHipotecaFijo} onChange={(v) => set('cancelacionHipotecaFijo', v)} suffix="€" step={50} />

        <div className="pt-3 border-t border-slate-100 space-y-3">
          <p className="text-xs font-semibold text-slate-700">Plusvalía municipal (IIVTNU)</p>
          <Toggle
            label="Calcular plusvalía municipal (método objetivo)"
            checked={data.calcularPlusvaliaMunicipal}
            onChange={(v) => set('calcularPlusvaliaMunicipal', v)}
          />
          <NumberField
            label="Tipo de gravamen municipal"
            value={data.tipoGravamenMunicipalPct}
            onChange={(v) => set('tipoGravamenMunicipalPct', v)}
            suffix="%"
            step={1}
            max={30}
            disabled={!data.calcularPlusvaliaMunicipal}
            help="máx. legal 30%, lo fija cada ayuntamiento"
          />
        </div>
      </div>
    </Card>
  );
}
