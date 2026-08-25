import { useMemo, useState } from 'react';
import type { EscenarioCompleto } from '../types';
import { ejecutarUnderwriting } from '../lib/engine';
import { Card } from './Card';
import { formatearPct } from '../lib/finance';
import { SelectField } from './Field';

type VariableSensibilidad = 'apreciacion' | 'renta' | 'tipoInteres' | 'precioCompra';

const VARIABLES: { key: VariableSensibilidad; label: string; deltas: number[]; formatoPct: boolean }[] = [
  { key: 'apreciacion', label: 'Apreciación anual (%)', deltas: [-2, -1, 0, 1, 2], formatoPct: true },
  { key: 'renta', label: 'Renta mensual (%)', deltas: [-10, -5, 0, 5, 10], formatoPct: true },
  { key: 'tipoInteres', label: 'Tipo de interés (p.p.)', deltas: [-1, -0.5, 0, 0.5, 1], formatoPct: true },
  { key: 'precioCompra', label: 'Precio de compra (%)', deltas: [-10, -5, 0, 5, 10], formatoPct: true },
];

function aplicarDelta(esc: EscenarioCompleto, varX: VariableSensibilidad, deltaX: number, varY: VariableSensibilidad, deltaY: number): EscenarioCompleto {
  let e: EscenarioCompleto = JSON.parse(JSON.stringify(esc));
  const aplicar = (variable: VariableSensibilidad, delta: number) => {
    switch (variable) {
      case 'apreciacion':
        e.venta.apreciacionAnualPct = esc.venta.apreciacionAnualPct + delta;
        break;
      case 'renta':
        e.operacion.rentaMensual = esc.operacion.rentaMensual * (1 + delta / 100);
        break;
      case 'tipoInteres':
        e.financiacion.tipoInteresPct = Math.max(0, esc.financiacion.tipoInteresPct + delta);
        break;
      case 'precioCompra':
        e.inmueble.precioCompra = esc.inmueble.precioCompra * (1 + delta / 100);
        break;
    }
  };
  aplicar(varX, deltaX);
  aplicar(varY, deltaY);
  return e;
}

export function SensibilidadPanel({ escenario }: { escenario: EscenarioCompleto }) {
  const [varX, setVarX] = useState<VariableSensibilidad>('apreciacion');
  const [varY, setVarY] = useState<VariableSensibilidad>('tipoInteres');

  const configX = VARIABLES.find((v) => v.key === varX)!;
  const configY = VARIABLES.find((v) => v.key === varY)!;

  const matriz = useMemo(() => {
    return configY.deltas.map((deltaY) =>
      configX.deltas.map((deltaX) => {
        try {
          const escModificado = aplicarDelta(escenario, varX, deltaX, varY, deltaY);
          const resultado = ejecutarUnderwriting(escModificado);
          return resultado.kpis.tirApalancada;
        } catch {
          return null;
        }
      })
    );
  }, [escenario, varX, varY, configX, configY]);

  const colorParaTIR = (tir: number | null) => {
    if (tir === null) return 'bg-slate-100 text-slate-400';
    if (tir < 0) return 'bg-red-100 text-red-700';
    if (tir < 0.05) return 'bg-orange-100 text-orange-700';
    if (tir < 0.10) return 'bg-yellow-100 text-yellow-700';
    if (tir < 0.15) return 'bg-lime-100 text-lime-700';
    return 'bg-emerald-200 text-emerald-800';
  };

  const opciones = VARIABLES.map((v) => ({ value: v.key, label: v.label }));

  return (
    <Card
      title="Análisis de Sensibilidad — TIR Apalancada"
      subtitle="Impacto combinado de dos variables sobre la rentabilidad"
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
