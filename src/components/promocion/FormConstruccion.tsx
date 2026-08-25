import type { DatosConstruccionPromocion, PartidaPEM } from '../../types';
import { Card } from '../Card';
import { NumberField, Grid } from '../Field';
import { EditorPartidas } from '../EditorPartidas';

export function FormConstruccion({
  data,
  onChange,
}: {
  data: DatosConstruccionPromocion;
  onChange: (d: DatosConstruccionPromocion) => void;
}) {
  const set = <K extends keyof DatosConstruccionPromocion>(k: K, v: DatosConstruccionPromocion[K]) =>
    onChange({ ...data, [k]: v });

  const crearPartida = (): PartidaPEM => ({
    id: `pem_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    concepto: '',
    importe: 0,
  });

  return (
    <Card title="2. Construcción (PEM)" subtitle="Presupuesto de ejecución material, honorarios y calendario de obra">
      <div className="space-y-4">
        <Grid cols={2}>
          <NumberField
            label="Meses de licencia (pre-obra)"
            value={data.mesesLicencia}
            onChange={(v) => set('mesesLicencia', Math.max(0, Math.round(v)))}
            suffix="meses"
            step={1}
            min={0}
          />
          <NumberField
            label="Meses de construcción"
            value={data.mesesConstruccion}
            onChange={(v) => set('mesesConstruccion', Math.max(1, Math.round(v)))}
            suffix="meses"
            step={1}
            min={1}
          />
        </Grid>

        <div className="pt-2 border-t border-slate-100">
          <p className="text-xs font-semibold text-slate-700 mb-2">Partidas del PEM</p>
          <EditorPartidas partidas={data.partidas} onChange={(p) => set('partidas', p)} crearPartida={crearPartida} />
        </div>

        <div className="pt-3 border-t border-slate-100">
          <p className="text-xs font-semibold text-slate-700 mb-2">Honorarios, tasas y contingencia</p>
          <Grid cols={2}>
            <NumberField
              label="Honorarios técnicos"
              value={data.honorariosTecnicosPct}
              onChange={(v) => set('honorariosTecnicosPct', v)}
              suffix="% PEM"
              step={0.5}
              help="arquitecto, aparejador, DO, CSS"
            />
            <NumberField
              label="ICIO"
              value={data.icioPct}
              onChange={(v) => set('icioPct', v)}
              suffix="% PEM"
              step={0.5}
              help="tipo municipal, orientativo 2-4%"
            />
            <NumberField
              label="Tasas de licencia"
              value={data.tasasLicencia}
              onChange={(v) => set('tasasLicencia', v)}
              suffix="€"
              step={500}
            />
            <NumberField
              label="Contingencia / imprevistos"
              value={data.contingenciaPct}
              onChange={(v) => set('contingenciaPct', v)}
              suffix="% PEM"
              step={1}
            />
          </Grid>
        </div>
      </div>
    </Card>
  );
}
