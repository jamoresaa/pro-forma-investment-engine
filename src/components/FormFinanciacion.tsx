import type { DatosFinanciacion } from '../types';
import { Card } from './Card';
import { NumberField, Grid, RadioGroup, Toggle } from './Field';

export function FormFinanciacion({
  data,
  onChange,
}: {
  data: DatosFinanciacion;
  onChange: (d: DatosFinanciacion) => void;
}) {
  const set = <K extends keyof DatosFinanciacion>(k: K, v: DatosFinanciacion[K]) => onChange({ ...data, [k]: v });

  return (
    <Card title="2. Financiación" subtitle="Hipoteca y estructura de deuda">
      <div className="space-y-4">
        <Toggle
          label="Usar financiación hipotecaria"
          checked={data.usarFinanciacion}
          onChange={(v) => set('usarFinanciacion', v)}
        />

        <Grid cols={2}>
          <NumberField
            label="LTV (% s/precio)"
            value={data.ltvPct}
            onChange={(v) => set('ltvPct', v)}
            suffix="%"
            step={5}
            disabled={!data.usarFinanciacion}
          />
          <NumberField
            label="Tipo de interés nominal"
            value={data.tipoInteresPct}
            onChange={(v) => set('tipoInteresPct', v)}
            suffix="%"
            step={0.1}
            disabled={!data.usarFinanciacion}
          />
        </Grid>

        <Grid cols={2}>
          <NumberField
            label="Plazo"
            value={data.plazoAnios}
            onChange={(v) => set('plazoAnios', v)}
            suffix="años"
            step={1}
            disabled={!data.usarFinanciacion}
          />
          <NumberField
            label="Comisión de apertura"
            value={data.comisionAperturaPct}
            onChange={(v) => set('comisionAperturaPct', v)}
            suffix="%"
            step={0.1}
            disabled={!data.usarFinanciacion}
          />
        </Grid>

        <RadioGroup
          label="Tipo de amortización"
          value={data.tipoAmortizacion}
          onChange={(v) => set('tipoAmortizacion', v)}
          options={[
            { value: 'frances', label: 'Francés (cuota constante)' },
            { value: 'solo_interes', label: 'Solo interés (bullet)' },
          ]}
        />
      </div>
    </Card>
  );
}
