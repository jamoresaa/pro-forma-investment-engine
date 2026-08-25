import { useMemo, useState, useCallback } from 'react';
import type { EscenarioCompleto, EscenarioPromocion, EstrategiaInversion } from './types';
import { crearEscenarioPorDefecto, crearEscenarioPromocionPorDefecto } from './data/defaults';
import { ejecutarUnderwriting } from './lib/engine';
import { ejecutarPromocion } from './lib/enginePromocion';
import { exportarPDF } from './lib/pdfExport';
import { exportarPDFPromocion } from './lib/pdfExportPromocion';

// --- Buy to Rent (compra para alquiler) ---
import { FormInmueble } from './components/FormInmueble';
import { FormFinanciacion } from './components/FormFinanciacion';
import { FormOperacion } from './components/FormOperacion';
import { FormFiscalidad } from './components/FormFiscalidad';
import { FormVenta } from './components/FormVenta';
import { KPICards } from './components/KPICards';
import { CostesCompraCard } from './components/CostesCompraCard';
import { VentaCard } from './components/VentaCard';
import { ChartsPanel } from './components/ChartsPanel';
import { TablaFlujos } from './components/TablaFlujos';
import { SensibilidadPanel } from './components/SensibilidadPanel';

// --- Comprar Solar y Promover ---
import { FormSuelo } from './components/promocion/FormSuelo';
import { FormConstruccion } from './components/promocion/FormConstruccion';
import { FormFinanciacionPromocion } from './components/promocion/FormFinanciacionPromocion';
import { FormComercializacion } from './components/promocion/FormComercializacion';
import { FormVentaPromocion } from './components/promocion/FormVentaPromocion';
import { FormFiscalidadPromocion } from './components/promocion/FormFiscalidadPromocion';
import { FormCapital } from './components/promocion/FormCapital';
import { KPICardsPromocion } from './components/promocion/KPICardsPromocion';
import { CostesPromocionCard } from './components/promocion/CostesPromocionCard';
import { VentaPromocionCard } from './components/promocion/VentaPromocionCard';
import { DistribucionCapitalCard } from './components/promocion/DistribucionCapitalCard';
import { ChartsPanelPromocion } from './components/promocion/ChartsPanelPromocion';
import { TablaFlujosPromocion } from './components/promocion/TablaFlujosPromocion';
import { SensibilidadPanelPromocion } from './components/promocion/SensibilidadPanelPromocion';

const STRATEGY_KEY = 'underwriting-es-estrategia-v1';
const STORAGE_KEY_ALQUILER = 'underwriting-es-escenario-v1';
const STORAGE_KEY_PROMOCION = 'underwriting-es-escenario-promocion-v1';

function cargarEstrategiaInicial(): EstrategiaInversion {
  try {
    const raw = localStorage.getItem(STRATEGY_KEY);
    if (raw === 'promocion_suelo' || raw === 'buy_to_rent') return raw;
  } catch {
    // ignore
  }
  return 'promocion_suelo';
}

function cargarEscenarioAlquiler(): EscenarioCompleto {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_ALQUILER);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.inmueble && parsed?.financiacion && parsed?.operacion && parsed?.fiscalidad && parsed?.venta) {
        return parsed as EscenarioCompleto;
      }
    }
  } catch {
    // ignore
  }
  return crearEscenarioPorDefecto();
}

function cargarEscenarioPromocion(): EscenarioPromocion {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_PROMOCION);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.suelo && parsed?.construccion && parsed?.financiacion && parsed?.venta && parsed?.capital) {
        return parsed as EscenarioPromocion;
      }
    }
  } catch {
    // ignore
  }
  return crearEscenarioPromocionPorDefecto();
}

type Tab = 'inputs' | 'resultados' | 'sensibilidad';

const ESTRATEGIAS: { key: EstrategiaInversion; icon: string; titulo: string; descripcion: string }[] = [
  {
    key: 'promocion_suelo',
    icon: '🏗️',
    titulo: 'Comprar Solar y Promover',
    descripcion: 'Desarrollo desde suelo, préstamo promotor y estructura de capital para inversores',
  },
  {
    key: 'buy_to_rent',
    icon: '🏠',
    titulo: 'Compra para Alquiler',
    descripcion: 'Adquisición y explotación en alquiler a largo plazo',
  },
];

export default function App() {
  const [estrategia, setEstrategiaState] = useState<EstrategiaInversion>(cargarEstrategiaInicial);
  const [escenario, setEscenario] = useState<EscenarioCompleto>(cargarEscenarioAlquiler);
  const [escenarioPromocion, setEscenarioPromocion] = useState<EscenarioPromocion>(cargarEscenarioPromocion);
  const [tab, setTab] = useState<Tab>('inputs');

  const setEstrategia = (e: EstrategiaInversion) => {
    setEstrategiaState(e);
    try {
      localStorage.setItem(STRATEGY_KEY, e);
    } catch {
      // ignore
    }
  };

  const resultado = useMemo(() => {
    try {
      return ejecutarUnderwriting(escenario);
    } catch (e) {
      console.error('Error calculando underwriting', e);
      return null;
    }
  }, [escenario]);

  const resultadoPromocion = useMemo(() => {
    try {
      return ejecutarPromocion(escenarioPromocion);
    } catch (e) {
      console.error('Error calculando underwriting de promoción', e);
      return null;
    }
  }, [escenarioPromocion]);

  const guardar = useCallback((esc: EscenarioCompleto) => {
    setEscenario(esc);
    try {
      localStorage.setItem(STORAGE_KEY_ALQUILER, JSON.stringify(esc));
    } catch {
      // ignore storage errors
    }
  }, []);

  const guardarPromocion = useCallback((esc: EscenarioPromocion) => {
    setEscenarioPromocion(esc);
    try {
      localStorage.setItem(STORAGE_KEY_PROMOCION, JSON.stringify(esc));
    } catch {
      // ignore storage errors
    }
  }, []);

  const handleReset = () => {
    if (!confirm('¿Restablecer todos los valores al escenario de ejemplo por defecto?')) return;
    if (estrategia === 'promocion_suelo') {
      guardarPromocion(crearEscenarioPromocionPorDefecto());
    } else {
      guardar(crearEscenarioPorDefecto());
    }
  };

  const escenarioActualParaExport = estrategia === 'promocion_suelo' ? escenarioPromocion : escenario;

  const handleExportJSON = () => {
    const nombre = escenarioActualParaExport.nombre;
    const blob = new Blob([JSON.stringify(escenarioActualParaExport, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${nombre.replace(/\s+/g, '_')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result as string);
        if (estrategia === 'promocion_suelo') {
          if (parsed?.suelo && parsed?.construccion && parsed?.financiacion && parsed?.venta && parsed?.capital) {
            guardarPromocion(parsed);
          } else {
            alert('El archivo no tiene el formato esperado de un escenario de Promoción de Suelo.');
          }
        } else {
          if (parsed?.inmueble && parsed?.financiacion && parsed?.operacion && parsed?.fiscalidad && parsed?.venta) {
            guardar(parsed);
          } else {
            alert('El archivo no tiene el formato esperado de un escenario de Compra para Alquiler.');
          }
        }
      } catch {
        alert('No se pudo leer el archivo JSON.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleExportPDF = () => {
    if (estrategia === 'promocion_suelo') {
      if (resultadoPromocion) exportarPDFPromocion(escenarioPromocion, resultadoPromocion);
    } else {
      if (resultado) exportarPDF(escenario, resultado);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20 no-print">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-3 flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold text-sm">
              UW
            </div>
            <div>
              <h1 className="text-sm font-bold text-slate-900 leading-tight">Underwriting Inmobiliario España</h1>
              <p className="text-[11px] text-slate-400 leading-tight">
                Análisis fiscal-financiero de operaciones inmobiliarias
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleReset}
              className="text-xs px-3 py-1.5 rounded-lg border border-slate-300 text-slate-600 hover:bg-slate-50 transition-colors"
            >
              Restablecer
            </button>
            <label className="text-xs px-3 py-1.5 rounded-lg border border-slate-300 text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer">
              Importar
              <input type="file" accept="application/json" className="hidden" onChange={handleImportJSON} />
            </label>
            <button
              onClick={handleExportJSON}
              className="text-xs px-3 py-1.5 rounded-lg border border-slate-300 text-slate-600 hover:bg-slate-50 transition-colors"
            >
              Exportar JSON
            </button>
            <button
              onClick={handleExportPDF}
              className="text-xs px-3 py-1.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors font-medium"
            >
              📄 Exportar PDF
            </button>
          </div>
        </div>

        {/* Selector de estrategia */}
        <div className="max-w-7xl mx-auto px-4 md:px-6 pb-3 flex gap-2 flex-wrap">
          {ESTRATEGIAS.map((e) => (
            <button
              key={e.key}
              onClick={() => setEstrategia(e.key)}
              className={`flex items-center gap-2.5 px-3.5 py-2 rounded-xl border text-left transition-colors min-w-[220px] ${
                estrategia === e.key
                  ? 'border-blue-500 bg-blue-50 ring-1 ring-blue-500'
                  : 'border-slate-200 bg-white hover:bg-slate-50'
              }`}
            >
              <span className="text-xl leading-none">{e.icon}</span>
              <span>
                <span
                  className={`block text-xs font-semibold ${estrategia === e.key ? 'text-blue-700' : 'text-slate-700'}`}
                >
                  {e.titulo}
                </span>
                <span className="block text-[10px] text-slate-400 leading-snug max-w-[220px]">{e.descripcion}</span>
              </span>
            </button>
          ))}
        </div>

        {/* Tabs */}
        <div className="max-w-7xl mx-auto px-4 md:px-6 flex gap-1 border-t border-slate-100">
          {(
            [
              ['inputs', 'Datos de la Operación'],
              ['resultados', 'Resultados'],
              ['sensibilidad', 'Sensibilidad'],
            ] as [Tab, string][]
          ).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
                tab === key
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 md:px-6 py-6">
        {estrategia === 'promocion_suelo' ? (
          <>
            {tab === 'inputs' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <FormSuelo
                  nombre={escenarioPromocion.nombre}
                  onNombreChange={(v) => guardarPromocion({ ...escenarioPromocion, nombre: v })}
                  data={escenarioPromocion.suelo}
                  onChange={(d) => guardarPromocion({ ...escenarioPromocion, suelo: d })}
                />
                <FormConstruccion
                  data={escenarioPromocion.construccion}
                  onChange={(d) => guardarPromocion({ ...escenarioPromocion, construccion: d })}
                />
                <FormFinanciacionPromocion
                  data={escenarioPromocion.financiacion}
                  onChange={(d) => guardarPromocion({ ...escenarioPromocion, financiacion: d })}
                />
                <FormComercializacion
                  data={escenarioPromocion.comercializacion}
                  onChange={(d) => guardarPromocion({ ...escenarioPromocion, comercializacion: d })}
                />
                <FormVentaPromocion
                  data={escenarioPromocion.venta}
                  onChange={(d) => guardarPromocion({ ...escenarioPromocion, venta: d })}
                />
                <FormFiscalidadPromocion
                  data={escenarioPromocion.fiscalidad}
                  onChange={(d) => guardarPromocion({ ...escenarioPromocion, fiscalidad: d })}
                />
                <div className="lg:col-span-2">
                  <FormCapital
                    data={escenarioPromocion.capital}
                    onChange={(d) => guardarPromocion({ ...escenarioPromocion, capital: d })}
                  />
                </div>
              </div>
            )}

            {tab === 'resultados' && resultadoPromocion && (
              <div className="space-y-5">
                <KPICardsPromocion kpis={resultadoPromocion.kpis} />
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  <CostesPromocionCard costes={resultadoPromocion.costes} suelo={escenarioPromocion.suelo} />
                  <VentaPromocionCard venta={resultadoPromocion.venta} />
                </div>
                <DistribucionCapitalCard capital={resultadoPromocion.capital} />
                <ChartsPanelPromocion flujos={resultadoPromocion.flujosMensuales} />
                <TablaFlujosPromocion flujos={resultadoPromocion.flujosMensuales} />
              </div>
            )}

            {tab === 'sensibilidad' && <SensibilidadPanelPromocion escenario={escenarioPromocion} />}
          </>
        ) : (
          <>
            {tab === 'inputs' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <FormInmueble
                  nombre={escenario.nombre}
                  onNombreChange={(v) => guardar({ ...escenario, nombre: v })}
                  data={escenario.inmueble}
                  onChange={(d) => guardar({ ...escenario, inmueble: d })}
                />
                <FormFinanciacion data={escenario.financiacion} onChange={(d) => guardar({ ...escenario, financiacion: d })} />
                <FormOperacion data={escenario.operacion} onChange={(d) => guardar({ ...escenario, operacion: d })} />
                <FormFiscalidad data={escenario.fiscalidad} onChange={(d) => guardar({ ...escenario, fiscalidad: d })} />
                <div className="lg:col-span-2">
                  <FormVenta data={escenario.venta} onChange={(d) => guardar({ ...escenario, venta: d })} />
                </div>
              </div>
            )}

            {tab === 'resultados' && resultado && (
              <div className="space-y-5">
                <KPICards kpis={resultado.kpis} />
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  <CostesCompraCard costes={resultado.costesCompra} inmueble={escenario.inmueble} />
                  <VentaCard venta={resultado.venta} horizonteAnios={escenario.venta.horizonteAnios} />
                </div>
                <ChartsPanel flujos={resultado.flujosAnuales} />
                <TablaFlujos flujos={resultado.flujosAnuales} />
              </div>
            )}

            {tab === 'sensibilidad' && <SensibilidadPanel escenario={escenario} />}
          </>
        )}

        <footer className="mt-10 pb-6 text-center no-print">
          <p className="text-[11px] text-slate-400 max-w-2xl mx-auto leading-relaxed">
            ⚠️ Esta herramienta es un modelo de apoyo a la decisión de inversión y no constituye asesoramiento
            fiscal, legal ni financiero, ni una oferta de valores. Los tipos de ITP/AJD/IVA/ICIO/IRPF/IS/IIVTNU
            aplicados son <strong>tipos generales orientativos</strong> vigentes en 2025-2026 y pueden variar según
            bonificaciones autonómicas o municipales, así como circunstancias particulares del vehículo inversor.
            Verifique siempre con un asesor fiscal y legal antes de tomar decisiones de inversión o levantar capital.
          </p>
        </footer>
      </main>
    </div>
  );
}
