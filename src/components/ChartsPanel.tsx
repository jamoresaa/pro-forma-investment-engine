import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import type { FilaAnual } from '../types';
import { Card } from './Card';
import { formatearMoneda } from '../lib/finance';

export function ChartsPanel({ flujos }: { flujos: FilaAnual[] }) {
  const data = flujos.map((f) => ({
    anio: `Año ${f.anio}`,
    'Cash Flow (post-imp.)': Math.round(f.cashFlowDespuesImpuestos),
    'NOI': Math.round(f.noi),
    'Saldo Hipoteca': Math.round(f.saldoPendientePrestamo),
    'Valor Estimado': Math.round(f.valorInmuebleEstimado),
  }));

  return (
    <Card title="Evolución del Flujo de Caja y Valor" subtitle="Proyección anual durante el horizonte de inversión">
      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#eef0f3" />
            <XAxis dataKey="anio" tick={{ fontSize: 11, fill: '#64748b' }} />
            <YAxis
              tick={{ fontSize: 11, fill: '#64748b' }}
              tickFormatter={(v) => `${(v / 1000).toFixed(0)}k€`}
            />
            <Tooltip
              formatter={(value) => formatearMoneda(Number(value))}
              contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e2e8f0' }}
            />
            <Legend wrapperStyle={{ fontSize: 11 }} />
            <Bar dataKey="NOI" fill="#93c5fd" radius={[4, 4, 0, 0]} />
            <Bar dataKey="Cash Flow (post-imp.)" fill="#2563eb" radius={[4, 4, 0, 0]} />
            <Line type="monotone" dataKey="Valor Estimado" stroke="#059669" strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="Saldo Hipoteca" stroke="#dc2626" strokeWidth={2} dot={false} strokeDasharray="4 3" />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
