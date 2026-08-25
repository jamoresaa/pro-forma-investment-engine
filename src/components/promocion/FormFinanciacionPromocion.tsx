import type { DatosFinanciacionPromocion } from '../../types';
import { Card } from '../Card';
import { NumberField, Grid, Toggle } from '../Field';

export function FormFinanciacionPromocion({
  data,
  onChange,
}: {
  data: DatosFinanciacionPromocion;
  onChange: (d: DatosFinanciacionPromocion) => void;
}) {
  const set = <K extends keyof DatosFinanciacionPromocion>(k: K, v: DatosFinanciacionPromocion[K]) =>
    onChange({ ...data, [k]: v });

  return (
    <Card title="3. Préstamo Promotor" subtitle="Financiación con interés capitalizado (roll-up), sin cuota mensual">
      <div className="space-y-4">
        <Toggle
          label="Usar préstamo promotor"
          checked={data.usarFinanciacion}
          onChange={(v) => set('usarFinanciacion', v)}
        />

        <Grid cols={2}>
          <NumberField
            label="LTV sobre suelo"
            value={data.ltvSueloPct}
            onChange={(v) => set('ltvSueloPct', v)}
            suffix="%"
            step={5}
            disabled={!data.usarFinanciacion}
          />
          <NumberField
            label="LTC sobre construcción"
            value={data.ltcConstruccionPct}
            onChange={(v) => set('ltcConstruccionPct', v)}
            suffix="%"
            step={5}
            disabled={!data.usarFinanciacion}
            help="loan-to-cost, disposición según certificaciones"
          />
        </Grid>

        <Grid cols={2}>
          <NumberField
            label="Tipo de interés nominal"
            value={data.tipoInteresPct}
            onChange={(v) => set('tipoInteresPct', v)}
            suffix="%"
            step={0.25}
            disabled={!data.usarFinanciacion}
            help="se capitaliza al principal"
          />
          <NumberField
            label="Comisión de apertura"
            value={data.comisionAperturaPct}
            onChange={(v) => set('comisionAperturaPct', v)}
            suffix="%"
            step={0.25}
            disabled={!data.usarFinanciacion}
          />
        </Grid>

        <NumberField
          label="Comisión de no dispuesto"
          value={data.comisionNoDispuestoPct}
          onChange={(v) => set('comisionNoDispuestoPct', v)}
          suffix="% anual"
          step={0.1}
          disabled={!data.usarFinanciacion}
          help="sobre saldo medio no dispuesto del tramo de obra"
        />

        <p className="text-[11px] text-slate-500 leading-relaxed bg-amber-50 border border-amber-200 rounded-lg p-2.5">
          ⚠️ El préstamo promotor típico es <strong>bullet con interés capitalizado</strong>: no se paga cuota
          mensual, los intereses se suman al principal y todo se cancela de golpe con el precio de venta.
          El tramo de suelo se dispone al inicio; el tramo de construcción se dispone linealmente durante
          la obra (simplificación respecto a la curva real de certificaciones).
        </p>
      </div>
    </Card>
  );
}
