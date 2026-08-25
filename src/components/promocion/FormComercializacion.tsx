import type { DatosComercializacionPromocion } from '../../types';
import { Card } from '../Card';
import { NumberField, Grid } from '../Field';

export function FormComercializacion({
  data,
  onChange,
}: {
  data: DatosComercializacionPromocion;
  onChange: (d: DatosComercializacionPromocion) => void;
}) {
  const set = <K extends keyof DatosComercializacionPromocion>(k: K, v: DatosComercializacionPromocion[K]) =>
    onChange({ ...data, [k]: v });

  return (
    <Card title="4. Comercialización y Holding" subtitle="Costes de mantenimiento durante obra y venta">
      <div className="space-y-4">
        <NumberField
          label="Meses de comercialización"
          value={data.mesesComercializacion}
          onChange={(v) => set('mesesComercializacion', Math.max(0, Math.round(v)))}
          suffix="meses"
          step={1}
          min={0}
          help="desde fin de obra hasta escrituración"
        />

        <Grid cols={2}>
          <NumberField
            label="IBI anual del suelo/promoción"
            value={data.ibiAnualSuelo}
            onChange={(v) => set('ibiAnualSuelo', v)}
            suffix="€"
            step={100}
          />
          <NumberField
            label="Seguro de obra (TRC + decenal)"
            value={data.seguroObraAnual}
            onChange={(v) => set('seguroObraAnual', v)}
            suffix="€/año"
            step={200}
            help="solo durante construcción"
          />
        </Grid>

        <NumberField
          label="Otros gastos mensuales"
          value={data.otrosGastosMensual}
          onChange={(v) => set('otrosGastosMensual', v)}
          suffix="€/mes"
          step={25}
          help="administración, vigilancia, varios"
        />
      </div>
    </Card>
  );
}
