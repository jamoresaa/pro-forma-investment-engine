import { useMemo, useState } from 'react';
import type { EscenarioPromocion } from '../../types';
import { ejecutarPromocion } from '../../lib/enginePromocion';
import { Card } from '../Card';
import { formatearPct } from '../../lib/finance';
import { SelectField } from '../Field';

type VariableSensibilidad = 'precioVenta' | 'costeConstruccion' | 'tipoInteres' | 'mesesConstruccion';

const VARIABLES: { key: VariableSensibilidad; label: string; deltas: number[] }[] = [
  { key: 'precioVenta', label: 'Precio de venta (%)', deltas: [-10, -5, 0, 5, 10] },
  { key: 'costeConstruccion', label: 'Coste construcción -PEM- (%)', deltas: [-10, -5, 0, 5, 10] },
  { key: 'tipoInteres', label: 'Tipo de interés (p.p.)', deltas: [-2, -1, 0, 1, 2] },
  { key: 'mesesConstruccion', label: 'Meses de construcción', deltas: [-3, -1, 0, 1, 3] },
];

function aplicarDelta(
  esc: EscenarioPromocion,
  varX: VariableSensibilidad,
  deltaX: number,
  varY: VariableSensibilidad,
  deltaY: number
): EscenarioPromocion {
  const e: EscenarioPromocion = JSON.parse(JSON.stringify(esc));
  const aplicar = (variable: VariableSensibilidad, delta: number) => {
    switch (variable) {
      case 'precioVenta':
        e.venta.precioVentaTotal = esc.venta.precioVentaTotal * (1 + delta / 100);
        break;
      case 'costeConstruccion':
        e.construccion.partidas = esc.construccion.partidas.map((p) => ({
          ...p,
          importe: p.importe * (1 + delta / 100),
        }));
        break;
      case 'tipoInteres':
        e.financiacion.tipoInteresPct = Math.max(0, esc.financiacion.tipoInteresPct + delta);
        break;
      case 'mesesConstruccion':
        e.construccion.mesesConstruccion = Math.max(1, Math.round(esc.construccion.mesesConstruccion + delta));
        break;
    }
  };
  aplicar(varX, deltaX);
  aplicar(varY, deltaY);
  return e;
}

export function SensibilidadPanelPromocion({ escenario }: { escenario: EscenarioPromocion }) {
  const [varX, setVarX] = useState<VariableSensibilidad>('precioVenta');
  const [varY, setVarY] = useState<VariableSensibilidad>('costeConstruccion');

  const configX = VARIABLES.find((v) => v.key === varX)!;
  const configY = VARIABLES.find((v) => v.key === varY)!;

  const matriz = useMemo(() => {
    return configY.deltas.map((deltaY) =>
      configX.deltas.map((deltaX) => {
        try {
          const escModificado = aplicarDelta(escenario, varX, deltaX, varY, deltaY);
          const resultado = ejecutarPromocion(escModificado);
          return resultado.kpis.tirProyecto;
        } catch {
          return null;
        }
      })
    );
  }, [escenario, varX, varY, configX, configY]);

  const colorParaTIR = (tir: number | null) => {
    if (tir === null) return 'bg-slate-100 text-slate-400';
    if (tir < 0) return 'bg-red-100 text-red-700';
    if (tir < 0.10) return 'bg-orange-100 text-orange-700';
    if (tir < 0.18) return 'bg-yellow-100 text-yellow-700';
    if (tir < 0.25) return 'bg-lime-100 text-lime-700';
    return 'bg-emerald-200 text-emerald-800';
  };

  const opciones = VARIABLES.map((v) => ({ value: v.key, label: v.label }));

  return (
    <Card
      title="Análisis de Sensibilidad — TIR del Proyecto"
      subtitle="Impacto combinado de dos variables sobre la rentabilidad del proyecto"
    >
      <div className="grid grid-cols-2 gap-3 mb-4">
        <SelectField label="Eje horizontal" value={varX} onChange={(v) => setVarX(v as VariableSensibilidad)} options={opciones} />
        <SelectField label="Eje vertical" value={varY} onChange={(v) => setVarY(v as VariableSensibilidad)} options={opciones} />
      </div>

      <div className="overflow-x-auto">
        <table className="border-collapse w-full text-xs">
          <thead>
            <tr>
              <th className="p-2 text-slate-400 font-normal text-left w-32">{configY.label} \ {configX.label}</th>
              {configX.deltas.map((d) => (
                <th key={d} className="p-2 text-center text-slate-600 font-medium">
                  {d > 0 ? '+' : ''}
                  {d}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {configY.deltas.map((dY, i) => (
              <tr key={dY}>
                <td className="p-2 text-slate-600 font-medium">
                  {dY > 0 ? '+' : ''}
                  {dY}
                </td>
                {configX.deltas.map((dX, j) => {
                  const tir = matriz[i][j];
                  const esCentro = dX === 0 && dY === 0;
                  return (
                    <td key={dX} className="p-1">
                      <div
                        className={`rounded-md py-2 text-center font-semibold tabular-nums ${colorParaTIR(tir)} ${
                          esCentro ? 'ring-2 ring-blue-500' : ''
                        }`}
                      >
                        {tir !== null ? formatearPct(tir, 1) : 'N/D'}
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-[11px] text-slate-400 mt-3">
        La celda resaltada (centro) corresponde al escenario base actual. Los valores en los ejes son
        variaciones respecto al escenario base.
      </p>
    </Card>
  );
}
