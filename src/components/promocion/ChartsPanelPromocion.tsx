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
import type { FilaMensualPromocion } from '../../types';
import { Card } from '../Card';
import { formatearMoneda } from '../../lib/finance';

export function ChartsPanelPromocion({ flujos }: { flujos: FilaMensualPromocion[] }) {
  const data = flujos.map((f) => ({
    mes: `M${f.mes}`,
    Disposición: Math.round(f.disposicionMes),
    'Saldo Préstamo (con intereses)': Math.round(f.saldoPrestamo),
  }));

  return (
    <Card title="Evolución del Préstamo Promotor" subtitle="Disposición mensual y saldo capitalizado durante el proyecto">
      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#eef0f3" />
            <XAxis dataKey="mes" tick={{ fontSize: 10, fill: '#64748b' }} interval={Math.max(0, Math.floor(data.length / 12))} />
            <YAxis tick={{ fontSize: 11, fill: '#64748b' }} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k€`} />
            <Tooltip
              formatter={(value) => formatearMoneda(Number(value))}
              contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e2e8f0' }}
            />
            <Legend wrapperStyle={{ fontSize: 11 }} />
            <Bar dataKey="Disposición" fill="#93c5fd" radius={[3, 3, 0, 0]} />
            <Line type="monotone" dataKey="Saldo Préstamo (con intereses)" stroke="#dc2626" strokeWidth={2} dot={false} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
