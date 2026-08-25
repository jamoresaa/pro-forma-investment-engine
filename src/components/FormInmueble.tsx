import type { DatosInmueble } from '../types';
import { Card } from './Card';
import { NumberField, SelectField, Grid, RadioGroup, TextField } from './Field';
import { CCAA_LIST, CCAA_DATA } from '../data/ccaa';

export function FormInmueble({
  nombre,
  onNombreChange,
  data,
  onChange,
}: {
  nombre: string;
  onNombreChange: (v: string) => void;
  data: DatosInmueble;
  onChange: (d: DatosInmueble) => void;
}) {
  const set = <K extends keyof DatosInmueble>(k: K, v: DatosInmueble[K]) => onChange({ ...data, [k]: v });

  const handleCCAAChange = (ccaaKey: string) => {
    const info = CCAA_DATA[ccaaKey];
    onChange({ ...data, ccaa: ccaaKey, itpPct: info.itpPct, ajdPct: info.ajdPct });
  };

  return (
    <Card
      title="1. El Inmueble"
      subtitle="Ubicación, precio y costes de adquisición"
    >
      <div className="space-y-4">
        <TextField label="Nombre del escenario / operación" value={nombre} onChange={onNombreChange} />

        <Grid cols={2}>
          <SelectField
            label="Comunidad Autónoma"
            value={data.ccaa}
            onChange={handleCCAAChange}
            options={CCAA_LIST.map((c) => ({ value: c.key, label: c.nombre }))}
            help="autocompleta ITP/AJD"
          />
          <RadioGroup
            label="Tipo de inmueble"
            value={data.tipoInmueble}
            onChange={(v) => set('tipoInmueble', v)}
            options={[
              { value: 'usada', label: 'Segunda mano (ITP)' },
              { value: 'nueva', label: 'Obra nueva (IVA+AJD)' },
            ]}
          />
        </Grid>

        <Grid cols={2}>
          <NumberField label="Precio de compra" value={data.precioCompra} onChange={(v) => set('precioCompra', v)} suffix="€" step={1000} />
          <NumberField
            label="Valor catastral"
            value={data.valorCatastral}
            onChange={(v) => set('valorCatastral', v)}
            suffix="€"
            step={1000}
            help="Recibo IBI"
          />
        </Grid>

        <Grid cols={2}>
          <NumberField
            label="% Valor catastral = suelo"
            value={data.porcentajeSuelo}
            onChange={(v) => set('porcentajeSuelo', v)}
            suffix="%"
            step={1}
            min={0}
            max={100}
            help="no amortizable"
          />
          <NumberField
            label="Reforma inicial (capex)"
            value={data.reformaInicial}
            onChange={(v) => set('reformaInicial', v)}
            suffix="€"
            step={500}
          />
        </Grid>

        <div className="pt-3 border-t border-slate-100">
          <p className="text-xs font-semibold text-slate-700 mb-2">Impuestos y gastos de adquisición</p>
          <Grid cols={3}>
            {data.tipoInmueble === 'usada' ? (
              <NumberField label="ITP" value={data.itpPct} onChange={(v) => set('itpPct', v)} suffix="%" step={0.1} />
            ) : (
              <>
                <NumberField label="IVA" value={data.ivaPct} onChange={(v) => set('ivaPct', v)} suffix="%" step={0.5} />
                <NumberField label="AJD" value={data.ajdPct} onChange={(v) => set('ajdPct', v)} suffix="%" step={0.05} />
              </>
            )}
            <NumberField label="Notaría" value={data.notariaPct} onChange={(v) => set('notariaPct', v)} suffix="% precio" step={0.05} />
            <NumberField label="Registro" value={data.registroPct} onChange={(v) => set('registroPct', v)} suffix="% precio" step={0.05} />
            <NumberField label="Gestoría" value={data.gestoriaPct} onChange={(v) => set('gestoriaPct', v)} suffix="% precio" step={0.05} />
            <NumberField label="Otros (tasación, DD...)" value={data.otrosGastosCompra} onChange={(v) => set('otrosGastosCompra', v)} suffix="€" step={50} />
          </Grid>
        </div>
      </div>
    </Card>
  );
}
