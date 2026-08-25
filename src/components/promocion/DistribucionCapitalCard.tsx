import type { DistribucionCapital } from '../../types';
import { Card } from '../Card';
import { formatearMoneda, formatearPct, formatearNumero } from '../../lib/finance';

function FilaWaterfall({ label, sponsor, inversores, bold = false }: { label: string; sponsor: number; inversores: number; bold?: boolean }) {
  return (
    <tr className={bold ? 'font-semibold text-slate-900' : 'text-slate-600'}>
      <td className="py-1.5 pr-3">{label}</td>
      <td className="py-1.5 text-right tabular-nums pr-4">{formatearMoneda(sponsor)}</td>
      <td className="py-1.5 text-right tabular-nums">{formatearMoneda(inversores)}</td>
    </tr>
  );
}

export function DistribucionCapitalCard({ capital }: { capital: DistribucionCapital }) {
  return (
    <Card
      title="Estructura de Capital: Sponsor vs. Inversores"
      subtitle="Waterfall de distribución (retorno de capital → pref → promote) — clave para el capital raising"
    >
      <div className="overflow-x-auto -mx-5 px-5">
        <table className="w-full text-sm min-w-[420px]">
          <thead>
            <tr className="text-left text-slate-500 border-b border-slate-200 text-xs">
              <th className="py-2 pr-3 font-medium">Concepto</th>
              <th className="py-2 text-right font-medium pr-4">Sponsor (GP)</th>
              <th className="py-2 text-right font-medium">Inversores (LP)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            <FilaWaterfall label="Equity aportado" sponsor={capital.equidadSponsor} inversores={capital.equidadInversores} bold />
            <FilaWaterfall label="1) Retorno de capital" sponsor={capital.retornoCapitalSponsor} inversores={capital.retornoCapitalInversores} />
            <FilaWaterfall label="2) Retorno preferente (pref)" sponsor={capital.prefPagadoSponsor} inversores={capital.prefPagadoInversores} />
            <FilaWaterfall label="3) Reparto del remanente (promote)" sponsor={capital.residualSponsor} inversores={capital.residualInversores} />
          </tbody>
          <tfoot>
            <tr className="border-t-2 border-slate-200 font-bold text-slate-900">
              <td className="py-2 pr-3">Total distribuido</td>
              <td className="py-2 text-right tabular-nums pr-4">{formatearMoneda(capital.totalDistribuidoSponsor)}</td>
              <td className="py-2 text-right tabular-nums">{formatearMoneda(capital.totalDistribuidoInversores)}</td>
            </tr>
          </tfoot>
        </table>
      </div>

      <div className="mt-5 pt-4 border-t border-slate-100 grid grid-cols-2 gap-4">
        <div className="bg-blue-50 rounded-xl p-4 space-y-2">
          <p className="text-xs font-semibold text-blue-900 uppercase tracking-wide">Sponsor (GP)</p>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div>
              <p className="text-[10px] text-slate-500">TIR</p>
              <p className="text-sm font-bold text-slate-900">{capital.tirSponsor !== null ? formatearPct(capital.tirSponsor) : 'N/D'}</p>
            </div>
            <div>
              <p className="text-[10px] text-slate-500">Múltiplo</p>
              <p className="text-sm font-bold text-slate-900">{capital.multiploSponsor !== null ? `${formatearNumero(capital.multiploSponsor, 2)}x` : 'N/D'}</p>
            </div>
            <div>
              <p className="text-[10px] text-slate-500">ROI</p>
              <p className="text-sm font-bold text-slate-900">{capital.roiSponsor !== null ? formatearPct(capital.roiSponsor) : 'N/D'}</p>
            </div>
          </div>
          <p className="text-[11px] text-slate-500 text-center">
            Beneficio neto: <span className="font-semibold text-slate-700">{formatearMoneda(capital.beneficioNetoSponsor)}</span>
          </p>
        </div>
        <div className="bg-emerald-50 rounded-xl p-4 space-y-2">
          <p className="text-xs font-semibold text-emerald-900 uppercase tracking-wide">Inversores (LP)</p>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div>
              <p className="text-[10px] text-slate-500">TIR</p>
              <p className="text-sm font-bold text-slate-900">{capital.tirInversores !== null ? formatearPct(capital.tirInversores) : 'N/D'}</p>
            </div>
            <div>
              <p className="text-[10px] text-slate-500">Múltiplo</p>
              <p className="text-sm font-bold text-slate-900">{capital.multiploInversores !== null ? `${formatearNumero(capital.multiploInversores, 2)}x` : 'N/D'}</p>
            </div>
            <div>
              <p className="text-[10px] text-slate-500">ROI</p>
              <p className="text-sm font-bold text-slate-900">{capital.roiInversores !== null ? formatearPct(capital.roiInversores) : 'N/D'}</p>
            </div>
          </div>
          <p className="text-[11px] text-slate-500 text-center">
            Beneficio neto: <span className="font-semibold text-slate-700">{formatearMoneda(capital.beneficioNetoInversores)}</span>
          </p>
        </div>
      </div>
    </Card>
  );
}
