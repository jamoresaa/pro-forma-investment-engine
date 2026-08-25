import type { DatosFiscalidadPromocion } from '../../types';
import { Card } from '../Card';
import { NumberField, Grid, RadioGroup, SelectField } from '../Field';
import { TIPOS_IS } from '../../data/fiscal';

export function FormFiscalidadPromocion({
  data,
  onChange,
}: {
  data: DatosFiscalidadPromocion;
  onChange: (d: DatosFiscalidadPromocion) => void;
}) {
  const set = <K extends keyof DatosFiscalidadPromocion>(k: K, v: DatosFiscalidadPromocion[K]) =>
    onChange({ ...data, [k]: v });

  return (
    <Card title="6. Fiscalidad de la Promoción" subtitle="Promover suelo es siempre actividad económica habitual">
      <div className="space-y-4">
        <RadioGroup
          label="Vehículo de la promoción"
          value={data.regimen}
          onChange={(v) => set('regimen', v)}
          options={[
            { value: 'sociedad', label: 'Sociedad (Impuesto Sociedades)' },
            { value: 'autonomo_actividad', label: 'Autónomo en actividad económica (IRPF)' },
          ]}
        />

        {data.regimen === 'sociedad' ? (
          <SelectField
            label="Tipo Impuesto sobre Sociedades"
            value={String(data.tipoIS)}
            onChange={(v) => set('tipoIS', Number(v) as 25 | 23 | 15)}
            options={TIPOS_IS.map((t) => ({ value: String(t.valor), label: t.label }))}
          />
        ) : (
          <Grid cols={2}>
            <NumberField
              label="Tipo marginal IRPF"
              value={data.tipoMarginalIRPF}
              onChange={(v) => set('tipoMarginalIRPF', v)}
              suffix="%"
              step={1}
            />
            <NumberField
              label="Cuota de autónomos"
              value={data.cuotaAutonomosMensual}
              onChange={(v) => set('cuotaAutonomosMensual', v)}
              suffix="€/mes"
              step={10}
            />
          </Grid>
        )}

        <p className="text-[11px] text-slate-500 leading-relaxed bg-amber-50 border border-amber-200 rounded-lg p-2.5">
          ⚠️ La compra de suelo y promoción de obra nueva se considera <strong>actividad económica habitual</strong>,
          nunca ganancia patrimonial ocasional de un particular. Todos los costes del proyecto (incluidos los
          financieros) son gasto deducible de la base imponible.
        </p>
      </div>
    </Card>
  );
}
