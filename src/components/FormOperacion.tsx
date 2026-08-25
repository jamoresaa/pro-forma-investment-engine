import type { DatosOperacion } from '../types';
import { Card } from './Card';
import { NumberField, Grid } from './Field';

export function FormOperacion({
  data,
  onChange,
}: {
  data: DatosOperacion;
  onChange: (d: DatosOperacion) => void;
}) {
  const set = <K extends keyof DatosOperacion>(k: K, v: DatosOperacion[K]) => onChange({ ...data, [k]: v });

  return (
    <Card title="3. Operación (Ingresos y Gastos)" subtitle="Alquiler y gastos recurrentes anuales">
      <div className="space-y-4">
        <Grid cols={2}>
          <NumberField label="Renta mensual" value={data.rentaMensual} onChange={(v) => set('rentaMensual', v)} suffix="€/mes" step={25} />
          <NumberField label="Ocupación" value={data.ocupacionPct} onChange={(v) => set('ocupacionPct', v)} suffix="%" step={1} min={0} max={100} help="100% - vacancy" />
        </Grid>
        <Grid cols={2}>
          <NumberField label="Crecimiento de renta anual" value={data.crecimientoRentaPct} onChange={(v) => set('crecimientoRentaPct', v)} suffix="%" step={0.1} />
          <NumberField label="Crecimiento de gastos anual" value={data.crecimientoGastosPct} onChange={(v) => set('crecimientoGastosPct', v)} suffix="%" step={0.1} />
        </Grid>

        <div className="pt-3 border-t border-slate-100">
          <p className="text-xs font-semibold text-slate-700 mb-2">Gastos recurrentes anuales</p>
          <Grid cols={3}>
            <NumberField label="IBI" value={data.ibiAnual} onChange={(v) => set('ibiAnual', v)} suffix="€" step={10} />
            <NumberField label="Comunidad" value={data.comunidadAnual} onChange={(v) => set('comunidadAnual', v)} suffix="€" step={10} />
            <NumberField label="Seguro hogar" value={data.seguroHogarAnual} onChange={(v) => set('seguroHogarAnual', v)} suffix="€" step={10} />
            <NumberField label="Seguro de vida (si aplica)" value={data.seguroVidaAnual} onChange={(v) => set('seguroVidaAnual', v)} suffix="€" step={10} />
            <NumberField label="Mantenimiento" value={data.mantenimientoPct} onChange={(v) => set('mantenimientoPct', v)} suffix="% ingresos" step={0.5} />
            <NumberField label="Gestión / administración" value={data.gestionPct} onChange={(v) => set('gestionPct', v)} suffix="% ingresos" step={0.5} />
            <NumberField label="Otros gastos" value={data.otrosGastosAnual} onChange={(v) => set('otrosGastosAnual', v)} suffix="€" step={10} />
          </Grid>
        </div>
      </div>
    </Card>
  );
}
