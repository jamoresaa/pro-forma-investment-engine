import type { DatosVentaPromocion } from '../../types';
import { Card } from '../Card';
import { NumberField, Grid, Toggle } from '../Field';

export function FormVentaPromocion({
  data,
  onChange,
}: {
  data: DatosVentaPromocion;
  onChange: (d: DatosVentaPromocion) => void;
}) {
  const set = <K extends keyof DatosVentaPromocion>(k: K, v: DatosVentaPromocion[K]) => onChange({ ...data, [k]: v });

  return (
    <Card title="5. Venta de la Promoción" subtitle="Precio de venta total y fiscalidad de la transmisión">
      <div className="space-y-4">
        <Grid cols={2}>
          <NumberField
            label="Precio de venta total"
            value={data.precioVentaTotal}
            onChange={(v) => set('precioVentaTotal', v)}
            suffix="€"
            step={10000}
            help="suma de todas las unidades"
          />
          <NumberField
            label="Gastos de venta"
            value={data.gastosVentaPct}
            onChange={(v) => set('gastosVentaPct', v)}
            suffix="% precio"
            step={0.25}
            help="comercialización, agencia, marketing"
          />
        </Grid>

        <NumberField
          label="IVA repercutido (informativo)"
          value={data.ivaRepercutidoPct}
          onChange={(v) => set('ivaRepercutidoPct', v)}
          suffix="%"
          step={1}
          help="obra nueva 10% — lo paga el comprador, no es coste del promotor"
        />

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
            help="máx. legal 30%; se prorratea por meses si el proyecto dura menos de 1 año"
          />
        </div>
      </div>
    </Card>
  );
}
