// ============================================================================
// Motor de Underwriting Inmobiliario España
// Combina financiación, operación y fiscalidad (ITP/AJD/IVA, IRPF/IS,
// IIVTNU y ganancia patrimonial) para producir un análisis completo.
// ============================================================================

import type {
  EscenarioCompleto,
  DesgloseCostesCompra,
  FilaAnual,
  ResultadoVenta,
  KPIs,
  ResultadoUnderwriting,
} from '../types';
import { generarTablaAmortizacion, agregarAmortizacionAnual, calcularTIR } from './finance';
import { calcularImpuestoAhorro, obtenerCoeficienteIIVTNU } from '../data/fiscal';

// ---------------------------------------------------------------------------
// 1. Costes de adquisición
// ---------------------------------------------------------------------------
export function calcularCostesCompra(esc: EscenarioCompleto): DesgloseCostesCompra {
  const { inmueble, financiacion } = esc;
  const p = inmueble.precioCompra;

  const itp = inmueble.tipoInmueble === 'usada' ? p * (inmueble.itpPct / 100) : 0;
  const ajd = inmueble.tipoInmueble === 'nueva' ? p * (inmueble.ajdPct / 100) : 0;
  const iva = inmueble.tipoInmueble === 'nueva' ? p * (inmueble.ivaPct / 100) : 0;
  const notaria = p * (inmueble.notariaPct / 100);
  const registro = p * (inmueble.registroPct / 100);
  const gestoria = p * (inmueble.gestoriaPct / 100);
  const otros = inmueble.otrosGastosCompra;
  const reforma = inmueble.reformaInicial;

  const totalImpuestos = itp + ajd + iva;
  const totalGastos = notaria + registro + gestoria + otros;
  const costeTotalAdquisicion = p + totalImpuestos + totalGastos + reforma;

  const importePrestamo = financiacion.usarFinanciacion ? p * (financiacion.ltvPct / 100) : 0;
  const comisionApertura = importePrestamo * (financiacion.comisionAperturaPct / 100);

  const equidadInicial = costeTotalAdquisicion + comisionApertura - importePrestamo;

  return {
    precioCompra: p,
    itp,
    ajd,
    iva,
    notaria,
    registro,
    gestoria,
    otros,
    reformaInicial: reforma,
    comisionApertura,
    totalImpuestos,
    totalGastos,
    costeTotalAdquisicion,
    importePrestamo,
    equidadInicial,
  };
}

// ---------------------------------------------------------------------------
// 2. Base amortizable fiscal (3% anual, excluyendo suelo)
// ---------------------------------------------------------------------------
export function calcularBaseAmortizableFiscal(esc: EscenarioCompleto, costes: DesgloseCostesCompra): number {
  const { inmueble } = esc;
  const fraccionConstruccion = 1 - inmueble.porcentajeSuelo / 100;

  const costeAdquisicionTotal =
    costes.precioCompra +
    costes.totalImpuestos +
    costes.totalGastos +
    costes.reformaInicial;

  const baseCoste = costeAdquisicionTotal * fraccionConstruccion;
  const baseCatastral = inmueble.valorCatastral * fraccionConstruccion;

  return Math.max(baseCoste, baseCatastral);
}

// ---------------------------------------------------------------------------
// 3. Flujos anuales de explotación
// ---------------------------------------------------------------------------
interface OpcionesFlujos {
  aplicarFinanciacion: boolean;
}

export function calcularFlujosAnuales(
  esc: EscenarioCompleto,
  costes: DesgloseCostesCompra,
  opciones: OpcionesFlujos = { aplicarFinanciacion: true }
): FilaAnual[] {
  const { operacion, financiacion, fiscalidad, venta } = esc;
  const anios = venta.horizonteAnios;
  const baseAmortizable = calcularBaseAmortizableFiscal(esc, costes);
  const amortizacionFiscalAnual = baseAmortizable * 0.03;

  const usarDeuda = opciones.aplicarFinanciacion && financiacion.usarFinanciacion;
  const tablaMensual = usarDeuda
    ? generarTablaAmortizacion(
        costes.importePrestamo,
        financiacion.tipoInteresPct,
        financiacion.plazoAnios,
        financiacion.tipoAmortizacion
      )
    : [];
  const tablaAnual = usarDeuda ? agregarAmortizacionAnual(tablaMensual, anios) : [];

  const filas: FilaAnual[] = [];
  let cashFlowAcumulado = 0;

  for (let anio = 1; anio <= anios; anio++) {
    const factorRenta = Math.pow(1 + operacion.crecimientoRentaPct / 100, anio - 1);
    const factorGastos = Math.pow(1 + operacion.crecimientoGastosPct / 100, anio - 1);

    const ingresosBrutos = operacion.rentaMensual * 12 * (operacion.ocupacionPct / 100) * factorRenta;

    const ibi = operacion.ibiAnual * factorGastos;
    const comunidad = operacion.comunidadAnual * factorGastos;
    const seguros = (operacion.seguroHogarAnual + operacion.seguroVidaAnual) * factorGastos;
    const mantenimiento = ingresosBrutos * (operacion.mantenimientoPct / 100);
    const gestion = ingresosBrutos * (operacion.gestionPct / 100);
    const otrosGastos = operacion.otrosGastosAnual * factorGastos;

    const totalOpex = ibi + comunidad + seguros + mantenimiento + gestion + otrosGastos;
    const noi = ingresosBrutos - totalOpex;

    const datosDeuda = tablaAnual[anio - 1];
    const interesesPrestamo = datosDeuda?.interesesAnio ?? 0;
    const amortizacionPrestamo = datosDeuda?.principalAnio ?? 0;
    const servicioDeuda = interesesPrestamo + amortizacionPrestamo;

    const cashFlowAntesImpuestos = noi - servicioDeuda;

    const baseImponibleAlquiler = ingresosBrutos - totalOpex - interesesPrestamo - amortizacionFiscalAnual;

    let reduccionAplicada = 0;
    let baseImponibleReducida = baseImponibleAlquiler;
    let impuestoRenta = 0;

    if (fiscalidad.tipoContribuyente === 'fisica') {
      if (baseImponibleAlquiler > 0) {
        reduccionAplicada = baseImponibleAlquiler * (fiscalidad.tramoReduccionAlquiler / 100);
        baseImponibleReducida = baseImponibleAlquiler - reduccionAplicada;
      } else {
        baseImponibleReducida = baseImponibleAlquiler; // negativo, compensable
      }
      impuestoRenta = baseImponibleReducida * (fiscalidad.tipoMarginalIRPF / 100);
    } else {
      // Sociedad: sin reducción (exclusiva de IRPF), tributa a tipo de IS
      baseImponibleReducida = baseImponibleAlquiler;
      impuestoRenta = baseImponibleReducida * (fiscalidad.tipoIS / 100);
    }

    const cashFlowDespuesImpuestos = cashFlowAntesImpuestos - impuestoRenta;
    cashFlowAcumulado += cashFlowDespuesImpuestos;

    const saldoPendientePrestamo = datosDeuda?.saldoFinAnio ?? 0;
    const valorInmuebleEstimado = costes.precioCompra * Math.pow(1 + venta.apreciacionAnualPct / 100, anio);

    const dscr = servicioDeuda > 0 ? noi / servicioDeuda : null;

    filas.push({
      anio,
      ingresosBrutos,
      ibi,
      comunidad,
      seguros,
      mantenimiento,
      gestion,
      otrosGastos,
      totalOpex,
      noi,
      interesesPrestamo,
      amortizacionPrestamo,
      servicioDeuda,
      cashFlowAntesImpuestos,
      amortizacionFiscal: amortizacionFiscalAnual,
      baseImponibleAlquiler,
      reduccionAplicada,
      baseImponibleReducida,
      impuestoRenta,
      cashFlowDespuesImpuestos,
      cashFlowAcumulado,
      saldoPendientePrestamo,
      valorInmuebleEstimado,
      dscr,
    });
  }

  return filas;
}

// ---------------------------------------------------------------------------
// 4. Venta / salida de la inversión
// ---------------------------------------------------------------------------
export function calcularVenta(
  esc: EscenarioCompleto,
  costes: DesgloseCostesCompra,
  flujos: FilaAnual[]
): ResultadoVenta {
  const { venta, fiscalidad, inmueble } = esc;
  const anios = venta.horizonteAnios;
  const filaExit = flujos[anios - 1];

  let precioVenta: number;
  if (venta.metodoValoracionSalida === 'apreciacion') {
    precioVenta = costes.precioCompra * Math.pow(1 + venta.apreciacionAnualPct / 100, anios);
  } else {
    const capRate = venta.capRateSalidaPct / 100;
    precioVenta = capRate > 0 ? filaExit.noi / capRate : filaExit.valorInmuebleEstimado;
  }

  const gastosVenta = precioVenta * (venta.gastosVentaPct / 100);
  const saldoPendientePrestamo = filaExit.saldoPendientePrestamo;
  const cancelacionHipoteca = saldoPendientePrestamo + venta.cancelacionHipotecaFijo;

  // --- Plusvalía municipal (IIVTNU) ---
  let cuotaPlusvaliaMunicipal = 0;
  let basePlusvaliaMunicipal = 0;
  let coeficientePlusvalia = 0;
  if (venta.calcularPlusvaliaMunicipal) {
    const valorCatastralSuelo = inmueble.valorCatastral * (inmueble.porcentajeSuelo / 100);
    coeficientePlusvalia = obtenerCoeficienteIIVTNU(anios);
    basePlusvaliaMunicipal = valorCatastralSuelo * coeficientePlusvalia;
    cuotaPlusvaliaMunicipal = basePlusvaliaMunicipal * (venta.tipoGravamenMunicipalPct / 100);
  }

  // --- Ganancia patrimonial ---
  const amortizacionFiscalAcumulada = flujos.reduce((s, f) => s + f.amortizacionFiscal, 0);
  const costeAdquisicionTotal =
    costes.precioCompra + costes.totalImpuestos + costes.totalGastos + costes.reformaInicial;
  const valorAdquisicionFiscal = costeAdquisicionTotal - amortizacionFiscalAcumulada;
  const valorTransmisionFiscal = precioVenta - gastosVenta - cuotaPlusvaliaMunicipal;
  const gananciaPatrimonial = valorTransmisionFiscal - valorAdquisicionFiscal;

  let impuestoGananciaPatrimonial = 0;
  if (fiscalidad.tipoContribuyente === 'fisica') {
    impuestoGananciaPatrimonial = calcularImpuestoAhorro(Math.max(0, gananciaPatrimonial));
    if (gananciaPatrimonial < 0) impuestoGananciaPatrimonial = 0; // pérdida compensable, no genera cuota
  } else {
    impuestoGananciaPatrimonial = gananciaPatrimonial * (fiscalidad.tipoIS / 100);
  }

  const netoVendedorAntesDeuda = precioVenta - gastosVenta - cuotaPlusvaliaMunicipal - impuestoGananciaPatrimonial;
  const netoVendedorFinal = netoVendedorAntesDeuda - cancelacionHipoteca;

  return {
    precioVenta,
    gastosVenta,
    saldoPendientePrestamo,
    cancelacionHipoteca,
    basePlusvaliaMunicipal,
    coeficientePlusvalia,
    cuotaPlusvaliaMunicipal,
    valorAdquisicionFiscal,
    gananciaPatrimonial,
    impuestoGananciaPatrimonial,
    netoVendedorAntesDeuda,
    netoVendedorFinal,
  };
}

// ---------------------------------------------------------------------------
// 5. KPIs
// ---------------------------------------------------------------------------
export function calcularKPIs(
  costes: DesgloseCostesCompra,
  flujos: FilaAnual[],
  venta: ResultadoVenta,
  flujosUnlevered: FilaAnual[]
): KPIs {
  const anio1 = flujos[0];

  const capRateEntrada = anio1.noi / costes.precioCompra;
  const cashOnCashAnio1 =
    costes.equidadInicial > 0 ? anio1.cashFlowDespuesImpuestos / costes.equidadInicial : 0;
  const yieldNetoAnio1 = anio1.noi / costes.costeTotalAdquisicion;

  const dscrValidos = flujos.map((f) => f.dscr).filter((d): d is number => d !== null);
  const dscrAnio1 = anio1.dscr;
  const dscrPromedio =
    dscrValidos.length > 0 ? dscrValidos.reduce((s, d) => s + d, 0) / dscrValidos.length : null;

  // TIR apalancada
  const flujosTIRApalancada = [
    -costes.equidadInicial,
    ...flujos.map((f, i) =>
      i === flujos.length - 1 ? f.cashFlowDespuesImpuestos + venta.netoVendedorFinal : f.cashFlowDespuesImpuestos
    ),
  ];
  const tirApalancada = calcularTIR(flujosTIRApalancada);

  // TIR no apalancada (sin financiación): usamos flujos recalculados sin deuda
  // y el neto de venta antes de cancelar deuda (pues sin deuda no hay que cancelar nada)
  const flujosTIRNoApalancada = [
    -costes.costeTotalAdquisicion,
    ...flujosUnlevered.map((f, i) =>
      i === flujosUnlevered.length - 1
        ? f.cashFlowDespuesImpuestos + venta.netoVendedorAntesDeuda
        : f.cashFlowDespuesImpuestos
    ),
  ];
  const tirNoApalancada = calcularTIR(flujosTIRNoApalancada);

  const totalCashFlowsDespuesImpuestos = flujos.reduce((s, f) => s + f.cashFlowDespuesImpuestos, 0);
  const beneficioNetoTotal =
    totalCashFlowsDespuesImpuestos + venta.netoVendedorFinal - costes.equidadInicial;

  const multiploEquity =
    costes.equidadInicial > 0
      ? (totalCashFlowsDespuesImpuestos + venta.netoVendedorFinal) / costes.equidadInicial
      : null;

  // Payback simple: año en que el cash flow acumulado (operativo) cubre la equidad inicial
  let paybackAnios: number | null = null;
  for (let i = 0; i < flujos.length; i++) {
    if (flujos[i].cashFlowAcumulado >= costes.equidadInicial) {
      const anterior = i === 0 ? 0 : flujos[i - 1].cashFlowAcumulado;
      const delta = flujos[i].cashFlowAcumulado - anterior;
      const fraccion = delta !== 0 ? (costes.equidadInicial - anterior) / delta : 0;
      paybackAnios = i + fraccion;
      break;
    }
  }

  return {
    capRateEntrada,
    cashOnCashAnio1,
    dscrAnio1,
    dscrPromedio,
    tirApalancada,
    tirNoApalancada,
    multiploEquity,
    paybackAnios,
    yieldNetoAnio1,
    beneficioNetoTotal,
    totalCashFlowsDespuesImpuestos,
  };
}

// ---------------------------------------------------------------------------
// 6. Orquestador principal
// ---------------------------------------------------------------------------
export function ejecutarUnderwriting(esc: EscenarioCompleto): ResultadoUnderwriting {
  const costesCompra = calcularCostesCompra(esc);
  const flujosAnuales = calcularFlujosAnuales(esc, costesCompra, { aplicarFinanciacion: true });
  const flujosUnlevered = calcularFlujosAnuales(esc, costesCompra, { aplicarFinanciacion: false });
  const venta = calcularVenta(esc, costesCompra, flujosAnuales);
  const kpis = calcularKPIs(costesCompra, flujosAnuales, venta, flujosUnlevered);

  return { costesCompra, flujosAnuales, venta, kpis };
}
