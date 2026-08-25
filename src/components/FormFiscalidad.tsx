import type { DatosFiscalidad, TramoReduccionAlquiler } from '../types';
import { Card } from './Card';
import { NumberField, Grid, RadioGroup, SelectField } from './Field';
import { TRAMOS_REDUCCION_ALQUILER, TIPOS_IS } from '../data/fiscal';

export function FormFiscalidad({
  data,
  onChange,
}: {
  data: DatosFiscalidad;
  onChange: (d: DatosFiscalidad) => void;
}) {
  const set = <K extends keyof DatosFiscalidad>(k: K, v: DatosFiscalidad[K]) => onChange({ ...data, [k]: v });

  return (
    <Card title="4. Fiscalidad sobre la Renta" subtitle="Tributación de los ingresos del alquiler durante la tenencia">
      <div className="space-y-4">
        <RadioGroup
          label="Titular de la inversión"
          value={data.tipoContribuyente}
          onChange={(v) => set('tipoContribuyente', v)}
          options={[
            { value: 'fisica', label: 'Persona física (IRPF)' },
            { value: 'sociedad', label: 'Sociedad (Impuesto Sociedades)' },
          ]}
        />

        {data.tipoContribuyente === 'fisica' ? (
          <>
            <NumberField
              label="Tipo marginal IRPF (base general)"
              value={data.tipoMarginalIRPF}
              onChange={(v) => set('tipoMarginalIRPF', v)}
              suffix="%"
              step={1}
              help="tramo del contribuyente"
            />
            <SelectField
              label="Reducción por arrendamiento de vivienda (Art. 23.2 LIRPF)"
              value={String(data.tramoReduccionAlquiler)}
              onChange={(v) => set('tramoReduccionAlquiler', Number(v) as TramoReduccionAlquiler)}
              options={TRAMOS_REDUCCION_ALQUILER.map((t) => ({ value: String(t.valor), label: t.label }))}
            />
            <p className="text-[11px] text-slate-500 leading-relaxed bg-amber-50 border border-amber-200 rounded-lg p-2.5">
              ⚠️ La reducción solo aplica sobre <strong>rendimiento neto positivo</strong> y exige
              destino a vivienda habitual del inquilino (no aplica a alquiler turístico/temporada).
              Verifica el tramo exacto según fecha de contrato y si el municipio está declarado zona
              tensionada.
            </p>
          </>
        ) : (
          <Grid cols={2}>
            <SelectField
              label="Tipo Impuesto sobre Sociedades"
              value={String(data.tipoIS)}
              onChange={(v) => set('tipoIS', Number(v) as 25 | 23 | 15)}
              options={TIPOS_IS.map((t) => ({ value: String(t.valor), label: t.label }))}
            />
          </Grid>
        )}
      </div>
    </Card>
  );
}
