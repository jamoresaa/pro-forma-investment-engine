import type { DatosSueloPromocion } from '../../types';
import { Card } from '../Card';
import { NumberField, SelectField, Grid, RadioGroup, TextField } from '../Field';
import { CCAA_LIST, CCAA_DATA } from '../../data/ccaa';

export function FormSuelo({
  nombre,
  onNombreChange,
  data,
  onChange,
}: {
  nombre: string;
  onNombreChange: (v: string) => void;
  data: DatosSueloPromocion;
  onChange: (d: DatosSueloPromocion) => void;
}) {
  const set = <K extends keyof DatosSueloPromocion>(k: K, v: DatosSueloPromocion[K]) => onChange({ ...data, [k]: v });

  const handleCCAAChange = (ccaaKey: string) => {
    const info = CCAA_DATA[ccaaKey];
    onChange({ ...data, ccaa: ccaaKey, itpPct: info.itpPct, ajdPct: info.ajdPct });
  };

  return (
    <Card title="1. El Solar" subtitle="Ubicación, edificabilidad y costes de adquisición">
      <div className="space-y-4">
        <TextField label="Nombre del proyecto / operación" value={nombre} onChange={onNombreChange} />

        <Grid cols={2}>
          <SelectField
            label="Comunidad Autónoma"
            value={data.ccaa}
            onChange={handleCCAAChange}
            options={CCAA_LIST.map((c) => ({ value: c.key, label: c.nombre }))}
            help="autocompleta ITP/AJD"
          />
          <RadioGroup
            label="Origen del suelo"
            value={data.origenSuelo}
            onChange={(v) => set('origenSuelo', v)}
            options={[
              { value: 'particular', label: 'Particular (ITP)' },
              { value: 'empresa', label: 'Empresa/promotor (IVA+AJD)' },
            ]}
          />
        </Grid>

        <Grid cols={2}>
          <NumberField
            label="Precio de compra del suelo"
            value={data.precioCompraSuelo}
            onChange={(v) => set('precioCompraSuelo', v)}
            suffix="€"
            step={5000}
          />
          <NumberField
            label="Valor catastral del suelo"
            value={data.valorCatastralSuelo}
            onChange={(v) => set('valorCatastralSuelo', v)}
            suffix="€"
            step={1000}
            help="base IIVTNU en la venta"
          />
        </Grid>

        <Grid cols={3}>
          <NumberField
            label="Superficie del suelo"
            value={data.superficieSueloM2}
            onChange={(v) => set('superficieSueloM2', v)}
            suffix="m²"
            step={10}
          />
          <NumberField
            label="Edificabilidad (techo)"
            value={data.edificabilidadM2}
            onChange={(v) => set('edificabilidadM2', v)}
            suffix="m²"
            step={10}
            help="m² construibles"
          />
          <NumberField
            label="Nº de unidades"
            value={data.numUnidades}
            onChange={(v) => set('numUnidades', Math.round(v))}
            step={1}
            min={1}
          />
        </Grid>

        <div className="pt-3 border-t border-slate-100">
          <p className="text-xs font-semibold text-slate-700 mb-2">Impuestos y gastos de adquisición del suelo</p>
          <Grid cols={3}>
            {data.origenSuelo === 'particular' ? (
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
            <NumberField
              label="Otros (geotécnico, DD urbanística...)"
              value={data.otrosGastosCompra}
              onChange={(v) => set('otrosGastosCompra', v)}
              suffix="€"
              step={500}
            />
          </Grid>
        </div>
      </div>
    </Card>
  );
}
