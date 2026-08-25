// ============================================================================
// Motor de cálculo "Comprar Solar y Promover" (desarrollo desde suelo)
// Incluye préstamo promotor con interés capitalizado (roll-up), calendario de
// licencia/construcción/comercialización, fiscalidad de la actividad
// promotora (IS o autónomo en actividad económica) con IIVTNU, y una
// estructura de capital Sponsor(GP)/Inversores(LP) con retorno preferente y
// promote (waterfall simplificado de 3 tramos, sin catch-up), pensada para
// operating partners que levantan capital de terceros.
// ============================================================================

import type {
  EscenarioPromocion,
  DesgloseCostesPromocion,
  FilaMensualPromocion,
  ResultadoVentaPromocion,
  DistribucionCapital,
  KPIsPromocion,
  ResultadoPromocion,
} from '../types';
import { calcularTIR } from './finance';
import {
  calcularImpuestoAhorro as _calcularImpuestoAhorro, // no usado en promoción (siempre actividad económica), se mantiene el import fuera por si se añade en el futuro un régimen de particular
  obtenerCoeficienteIIVTNU,
  obtenerCoeficienteIIVTNUMensual,
} from '../data/fiscal';

void _calcularImpuestoAhorro; // evita warning de import no usado sin eliminar la referencia documentada arriba

// ---------------------------------------------------------------------------
// 1. Costes de suelo, construcción, financiación (sizing) y holding
// ---------------------------------------------------------------------------

interface CostesBaseYPrestamo {
  // suelo
  itp: number;
  ajd: number;
  iva: number;
  notaria: number;
  registro: number;
  gestoria: number;
  otrosGastosCompra: number;
  totalImpuestosSuelo: number;
  totalGastosSuelo: number;
  costeTotalSuelo: number;
  // construcción
  totalPEM: number;
  honorariosTecnicos: number;
  icio: number;
  tasasLicencia: number;
  contingencia: number;
  costeTotalConstruccion: number;
  // holding
  totalComercializacionHolding: number;
  // financiación (principal, sin intereses)
  importePrestamoSuelo: number;
  importePrestamoConstruccion: number;
  importePrestamoTotalDispuesto: number;
  comisionApertura: number;
  comisionNoDispuesto: number;
  // calendario
  duracionTotalMeses: number;
}

function calcularCostesBaseYPrestamo(esc: EscenarioPromocion): CostesBaseYPrestamo {
  const { suelo, construccion, financiacion, comercializacion } = esc;
  const p = suelo.precioCompraSuelo;

  const itp = suelo.origenSuelo === 'particular' ? p * (suelo.itpPct / 100) : 0;
  const ajd = suelo.origenSuelo === 'empresa' ? p * (suelo.ajdPct / 100) : 0;
  const iva = suelo.origenSuelo === 'empresa' ? p * (suelo.ivaPct / 100) : 0;
  const notaria = p * (suelo.notariaPct / 100);
  const registro = p * (suelo.registroPct / 100);
  const gestoria = p * (suelo.gestoriaPct / 100);
  const otrosGastosCompra = suelo.otrosGastosCompra;

  const totalImpuestosSuelo = itp + ajd + iva;
  const totalGastosSuelo = notaria + registro + gestoria + otrosGastosCompra;
  const costeTotalSuelo = p + totalImpuestosSuelo + totalGastosSuelo;

  const totalPEM = construccion.partidas.reduce((s, part) => s + part.importe, 0);
  const honorariosTecnicos = totalPEM * (construccion.honorariosTecnicosPct / 100);
  const icio = totalPEM * (construccion.icioPct / 100);
  const tasasLicencia = construccion.tasasLicencia;
  const contingencia = totalPEM * (construccion.contingenciaPct / 100);
  const costeTotalConstruccion = totalPEM + honorariosTecnicos + icio + tasasLicencia + contingencia;

  const duracionTotalMeses = Math.max(
    1,
    Math.round(construccion.mesesLicencia + construccion.mesesConstruccion + comercializacion.mesesComercializacion)
  );

  const totalIBI = (comercializacion.ibiAnualSuelo / 12) * duracionTotalMeses;
  const totalSeguroObra = (comercializacion.seguroObraAnual / 12) * construccion.mesesConstruccion;
  const totalOtros = comercializacion.otrosGastosMensual * duracionTotalMeses;
  const totalComercializacionHolding = totalIBI + totalSeguroObra + totalOtros;

  const importePrestamoSuelo = financiacion.usarFinanciacion ? p * (financiacion.ltvSueloPct / 100) : 0;
  const importePrestamoConstruccion = financiacion.usarFinanciacion
    ? costeTotalConstruccion * (financiacion.ltcConstruccionPct / 100)
    : 0;
  const importePrestamoTotalDispuesto = importePrestamoSuelo + importePrestamoConstruccion;

  const comisionApertura = importePrestamoTotalDispuesto * (financiacion.comisionAperturaPct / 100);
  // Comisión de no dispuesto: sobre el saldo medio no dispuesto del tramo de
  // construcción, que con disposición lineal desde 0 hasta el 100% tiene una
  // media de la mitad del importe comprometido, durante los meses de obra.
  const comisionNoDispuesto =
    construccion.mesesConstruccion > 0
      ? (importePrestamoConstruccion / 2) *
        (financiacion.comisionNoDispuestoPct / 100) *
        (construccion.mesesConstruccion / 12)
      : 0;

  return {
    itp,
    ajd,
    iva,
    notaria,
    registro,
    gestoria,
    otrosGastosCompra,
    totalImpuestosSuelo,
    totalGastosSuelo,
    costeTotalSuelo,
    totalPEM,
    honorariosTecnicos,
    icio,
    tasasLicencia,
    contingencia,
    costeTotalConstruccion,
    totalComercializacionHolding,
    importePrestamoSuelo,
    importePrestamoConstruccion,
    importePrestamoTotalDispuesto,
    comisionApertura,
    comisionNoDispuesto,
    duracionTotalMeses,
  };
}

// ---------------------------------------------------------------------------
// 2. Calendario mensual: disposición del préstamo + interés capitalizado
// ---------------------------------------------------------------------------
export function calcularFlujosMensualesPromocion(
  esc: EscenarioPromocion,
  base: CostesBaseYPrestamo
): FilaMensualPromocion[] {
  const { construccion, financiacion, comercializacion } = esc;
  const { mesesLicencia, mesesConstruccion } = construccion;
  const duracionTotalMeses = base.duracionTotalMeses;
  const iMensual = financiacion.tipoInteresPct / 100 / 12;

  const disposicionConstruccionMes =
    mesesConstruccion > 0 ? base.importePrestamoConstruccion / mesesConstruccion : 0;

  const filas: FilaMensualPromocion[] = [];
  let saldo = 0;

  for (let mes = 1; mes <= duracionTotalMeses; mes++) {
    const fase: FilaMensualPromocion['fase'] =
      mes <= mesesLicencia
        ? 'licencia'
        : mes <= mesesLicencia + mesesConstruccion
        ? 'construccion'
        : 'comercializacion';

    let disposicionMes = 0;
    if (financiacion.usarFinanciacion) {
      if (mes === 1) disposicionMes += base.importePrestamoSuelo; // suelo se dispone íntegro al inicio
      if (fase === 'construccion') disposicionMes += disposicionConstruccionMes;
    }
    saldo += disposicionMes;

    const interesesMes = financiacion.usarFinanciacion ? saldo * iMensual : 0;
    saldo += interesesMes;

    const ibiMes = comercializacion.ibiAnualSuelo / 12;
    const seguroMes = fase === 'construccion' ? comercializacion.seguroObraAnual / 12 : 0;
    const otrosMes = comercializacion.otrosGastosMensual;
    const gastosHoldingMes = ibiMes + seguroMes + otrosMes;

    filas.push({ mes, fase, disposicionMes, interesesMes, saldoPrestamo: saldo, gastosHoldingMes });
  }

  return filas;
}

// ---------------------------------------------------------------------------
// 3. Desglose de costes completo (incluye financiero, tras simular calendario)
// ---------------------------------------------------------------------------
export function calcularCostesPromocion(esc: EscenarioPromocion): DesgloseCostesPromocion {
  const base = calcularCostesBaseYPrestamo(esc);
  const flujos = calcularFlujosMensualesPromocion(esc, base);

  const interesesCapitalizados = flujos.reduce((s, f) => s + f.interesesMes, 0);
  const totalFinanciero = interesesCapitalizados + base.comisionApertura + base.comisionNoDispuesto;

  const costeDirectoProyecto = base.costeTotalSuelo + base.costeTotalConstruccion + base.totalComercializacionHolding;
  const costeTotalProyecto = costeDirectoProyecto + base.comisionApertura + base.comisionNoDispuesto;
  const costeTotalProyectoConFinanciero = costeTotalProyecto + interesesCapitalizados;
  const deudaFinalTotal = base.importePrestamoTotalDispuesto + interesesCapitalizados;
  const equidadTotal = costeTotalProyecto - base.importePrestamoTotalDispuesto;

  return {
    precioCompraSuelo: esc.suelo.precioCompraSuelo,
    itp: base.itp,
    ajd: base.ajd,
    iva: base.iva,
    notaria: base.notaria,
    registro: base.registro,
    gestoria: base.gestoria,
    otrosGastosCompra: base.otrosGastosCompra,
    totalImpuestosSuelo: base.totalImpuestosSuelo,
    totalGastosSuelo: base.totalGastosSuelo,
    costeTotalSuelo: base.costeTotalSuelo,

    totalPEM: base.totalPEM,
    honorariosTecnicos: base.honorariosTecnicos,
    icio: base.icio,
    tasasLicencia: base.tasasLicencia,
    contingencia: base.contingencia,
    costeTotalConstruccion: base.costeTotalConstruccion,

    totalComercializacionHolding: base.totalComercializacionHolding,

    importePrestamoSuelo: base.importePrestamoSuelo,
    importePrestamoConstruccion: base.importePrestamoConstruccion,
    importePrestamoTotalDispuesto: base.importePrestamoTotalDispuesto,
    interesesCapitalizados,
    comisionApertura: base.comisionApertura,
    comisionNoDispuesto: base.comisionNoDispuesto,
    totalFinanciero,

    costeDirectoProyecto,
    costeTotalProyecto,
    costeTotalProyectoConFinanciero,
    deudaFinalTotal,
    equidadTotal,
    duracionTotalMeses: base.duracionTotalMeses,
  };
}

// ---------------------------------------------------------------------------
// 4. Venta y fiscalidad de la promoción
// ---------------------------------------------------------------------------
export function calcularVentaPromocion(
  esc: EscenarioPromocion,
  costes: DesgloseCostesPromocion,
  precioVentaOverride?: number
): ResultadoVentaPromocion {
  const { venta, fiscalidad, suelo } = esc;
  const precioVenta = precioVentaOverride ?? venta.precioVentaTotal;
  const ivaRepercutido = precioVenta * (venta.ivaRepercutidoPct / 100); // informativo, no afecta al neto del promotor
  const gastosVenta = precioVenta * (venta.gastosVentaPct / 100);
  const deudaFinalACancelar = costes.deudaFinalTotal;
  const mesesGeneracion = costes.duracionTotalMeses;

  // --- Plusvalía municipal (IIVTNU) ---
  let cuotaPlusvaliaMunicipal = 0;
  let basePlusvaliaMunicipal = 0;
  let coeficientePlusvalia = 0;
  if (venta.calcularPlusvaliaMunicipal) {
    coeficientePlusvalia =
      mesesGeneracion >= 12
        ? obtenerCoeficienteIIVTNU(Math.floor(mesesGeneracion / 12))
        : obtenerCoeficienteIIVTNUMensual(mesesGeneracion);
    basePlusvaliaMunicipal = suelo.valorCatastralSuelo * coeficientePlusvalia;
    cuotaPlusvaliaMunicipal = basePlusvaliaMunicipal * (venta.tipoGravamenMunicipalPct / 100);
  }

  // --- Fiscalidad: promover suelo es siempre actividad económica (nunca
  // ganancia patrimonial ocasional de un particular) ---
  let valorAdquisicionFiscal: number;
  let impuestoSobreGanancia: number;

  if (fiscalidad.regimen === 'sociedad') {
    valorAdquisicionFiscal = costes.costeTotalProyectoConFinanciero;
  } else {
    const cuotaAutonomosTotal = fiscalidad.cuotaAutonomosMensual * mesesGeneracion;
    valorAdquisicionFiscal = costes.costeTotalProyectoConFinanciero + cuotaAutonomosTotal;
  }

  const beneficioFiscal = precioVenta - gastosVenta - cuotaPlusvaliaMunicipal - valorAdquisicionFiscal;

  if (fiscalidad.regimen === 'sociedad') {
    impuestoSobreGanancia = beneficioFiscal > 0 ? beneficioFiscal * (fiscalidad.tipoIS / 100) : 0;
  } else {
    impuestoSobreGanancia = beneficioFiscal > 0 ? beneficioFiscal * (fiscalidad.tipoMarginalIRPF / 100) : 0;
  }

  const netoAntesDeuda = precioVenta - gastosVenta - cuotaPlusvaliaMunicipal - impuestoSobreGanancia;
  const netoFinalProyecto = netoAntesDeuda - deudaFinalACancelar;

  return {
    precioVenta,
    ivaRepercutido,
    gastosVenta,
    deudaFinalACancelar,
    basePlusvaliaMunicipal,
    coeficientePlusvalia,
    mesesGeneracion,
    cuotaPlusvaliaMunicipal,
    valorAdquisicionFiscal,
    beneficioFiscal,
    impuestoSobreGanancia,
    netoAntesDeuda,
    netoFinalProyecto,
  };
}

// ---------------------------------------------------------------------------
// 5. Estructura de capital: Sponsor (GP) / Inversores (LP)
// Waterfall simplificado de 3 tramos, sin catch-up:
//   1) Retorno de capital, pro-rata a la aportación de cada parte.
//   2) Retorno preferente (pref) simple, prorrateado por meses reales del
//      proyecto, pro-rata a la aportación de cada parte.
//   3) Reparto del remanente: promote% para el Sponsor, resto para Inversores.
// ---------------------------------------------------------------------------
export function calcularDistribucionCapital(
  esc: EscenarioPromocion,
  costes: DesgloseCostesPromocion,
  venta: ResultadoVentaPromocion
): DistribucionCapital {
  const { capital } = esc;
  const equidadTotal = costes.equidadTotal;
  const equidadSponsor = equidadTotal * (capital.pctEquitySponsor / 100);
  const equidadInversores = equidadTotal - equidadSponsor;

  let disponible = Math.max(0, venta.netoFinalProyecto);

  // Tramo 1: retorno de capital
  const retornoCapitalTotal = Math.min(disponible, equidadTotal);
  const retornoCapitalSponsor = equidadTotal > 0 ? retornoCapitalTotal * (equidadSponsor / equidadTotal) : 0;
  const retornoCapitalInversores = retornoCapitalTotal - retornoCapitalSponsor;
  disponible -= retornoCapitalTotal;

  // Tramo 2: retorno preferente simple, prorrateado por meses reales
  const mesesGeneracion = venta.mesesGeneracion;
  const prefSponsorAccrued = equidadSponsor * (capital.prefReturnAnualPct / 100) * (mesesGeneracion / 12);
  const prefInversoresAccrued = equidadInversores * (capital.prefReturnAnualPct / 100) * (mesesGeneracion / 12);
  const prefTotalAccrued = prefSponsorAccrued + prefInversoresAccrued;
  const prefPagadoTotal = Math.min(disponible, prefTotalAccrued);
  const prefPagadoSponsor = prefTotalAccrued > 0 ? prefPagadoTotal * (prefSponsorAccrued / prefTotalAccrued) : 0;
  const prefPagadoInversores = prefPagadoTotal - prefPagadoSponsor;
  disponible -= prefPagadoTotal;

  // Tramo 3: reparto del remanente (promote)
  const residualSponsor = disponible * (capital.promoteSponsorPct / 100);
  const residualInversores = disponible - residualSponsor;

  const totalDistribuidoSponsor = retornoCapitalSponsor + prefPagadoSponsor + residualSponsor;
  const totalDistribuidoInversores = retornoCapitalInversores + prefPagadoInversores + residualInversores;

  const beneficioNetoSponsor = totalDistribuidoSponsor - equidadSponsor;
  const beneficioNetoInversores = totalDistribuidoInversores - equidadInversores;

  const roiSponsor = equidadSponsor > 0 ? beneficioNetoSponsor / equidadSponsor : null;
  const roiInversores = equidadInversores > 0 ? beneficioNetoInversores / equidadInversores : null;

  const multiploSponsor = equidadSponsor > 0 ? totalDistribuidoSponsor / equidadSponsor : null;
  const multiploInversores = equidadInversores > 0 ? totalDistribuidoInversores / equidadInversores : null;

  const anualizarTIR = (equidad: number, totalDistribuido: number): number | null => {
    if (equidad <= 0) return null;
    const flujos = new Array(mesesGeneracion + 1).fill(0);
    flujos[0] = -equidad;
    flujos[mesesGeneracion] += totalDistribuido;
    const tirMensual = calcularTIR(flujos);
    return tirMensual !== null ? Math.pow(1 + tirMensual, 12) - 1 : null;
  };

  const tirSponsor = anualizarTIR(equidadSponsor, totalDistribuidoSponsor);
  const tirInversores = anualizarTIR(equidadInversores, totalDistribuidoInversores);

  return {
    equidadSponsor,
    equidadInversores,
    retornoCapitalSponsor,
    retornoCapitalInversores,
    prefPagadoSponsor,
    prefPagadoInversores,
    residualSponsor,
    residualInversores,
    totalDistribuidoSponsor,
    totalDistribuidoInversores,
    beneficioNetoSponsor,
    beneficioNetoInversores,
    roiSponsor,
    roiInversores,
    tirSponsor,
    tirInversores,
    multiploSponsor,
    multiploInversores,
  };
}

// ---------------------------------------------------------------------------
// 6. KPIs del proyecto, punto de equilibrio y márgenes
// ---------------------------------------------------------------------------
export function calcularKPIsPromocion(
  esc: EscenarioPromocion,
  costes: DesgloseCostesPromocion,
  venta: ResultadoVentaPromocion
): KPIsPromocion {
  const duracionTotalMeses = costes.duracionTotalMeses;
  const margenBrutoSobreCoste =
    costes.costeTotalProyectoConFinanciero > 0
      ? (venta.precioVenta - costes.costeTotalProyectoConFinanciero) / costes.costeTotalProyectoConFinanciero
      : 0;

  const beneficioNetoTotalProyecto = venta.netoFinalProyecto - costes.equidadTotal;

  let tirProyecto: number | null = null;
  if (costes.equidadTotal > 0) {
    const flujos = new Array(duracionTotalMeses + 1).fill(0);
    flujos[0] = -costes.equidadTotal;
    flujos[duracionTotalMeses] += venta.netoFinalProyecto;
    const tirMensual = calcularTIR(flujos);
    if (tirMensual !== null) tirProyecto = Math.pow(1 + tirMensual, 12) - 1;
  }

  // Precio de venta de punto de equilibrio (a nivel proyecto): precio mínimo
  // para que el beneficio neto total del proyecto sea cero. Bisección, ya que
  // la relación precio -> impuesto no es perfectamente lineal en el límite 0.
  const beneficioParaPrecio = (precio: number): number => {
    const ventaPrueba = calcularVentaPromocion(esc, costes, precio);
    return ventaPrueba.netoFinalProyecto - costes.equidadTotal;
  };

  let precioVentaPuntoEquilibrio = 0;
  {
    let lo = 0;
    let hi = Math.max(costes.costeTotalProyectoConFinanciero * 3, venta.precioVenta * 3, 1000);
    let intentos = 0;
    while (beneficioParaPrecio(hi) < 0 && intentos < 10) {
      hi *= 1.5;
      intentos++;
    }
    if (beneficioParaPrecio(lo) > 0) {
      precioVentaPuntoEquilibrio = 0;
    } else if (beneficioParaPrecio(hi) < 0) {
      precioVentaPuntoEquilibrio = hi;
    } else {
      for (let i = 0; i < 60; i++) {
        const mid = (lo + hi) / 2;
        const b = beneficioParaPrecio(mid);
        if (Math.abs(b) < 1) {
          precioVentaPuntoEquilibrio = mid;
          break;
        }
        if (b < 0) lo = mid;
        else hi = mid;
        precioVentaPuntoEquilibrio = mid;
      }
    }
  }

  const margenSeguridadPct =
    venta.precioVenta > 0 ? (venta.precioVenta - precioVentaPuntoEquilibrio) / venta.precioVenta : 0;

  const edificabilidad = esc.suelo.edificabilidadM2;
  const costePorM2Construido = edificabilidad > 0 ? costes.costeTotalProyectoConFinanciero / edificabilidad : null;
  const precioVentaPorM2 = edificabilidad > 0 ? venta.precioVenta / edificabilidad : null;

  return {
    duracionTotalMeses,
    margenBrutoSobreCoste,
    beneficioNetoTotalProyecto,
    tirProyecto,
    precioVentaPuntoEquilibrio,
    margenSeguridadPct,
    costePorM2Construido,
    precioVentaPorM2,
  };
}

// ---------------------------------------------------------------------------
// 7. Orquestador principal
// ---------------------------------------------------------------------------
export function ejecutarPromocion(esc: EscenarioPromocion): ResultadoPromocion {
  const costes = calcularCostesPromocion(esc);
  const base = calcularCostesBaseYPrestamo(esc);
  const flujosMensuales = calcularFlujosMensualesPromocion(esc, base);
  const venta = calcularVentaPromocion(esc, costes);
  const capital = calcularDistribucionCapital(esc, costes, venta);
  const kpis = calcularKPIsPromocion(esc, costes, venta);

  return { costes, flujosMensuales, venta, capital, kpis };
}
