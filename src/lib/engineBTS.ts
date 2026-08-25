// ============================================================================
// Motor de cálculo "Built to Sell" (comprar - reformar - vender / "flip")
// Combina costes de adquisición, presupuesto de reforma, financiación puente
// (solo interés), costes de holding durante obra y comercialización, y la
// fiscalidad de la venta (ganancia patrimonial particular, actividad
// económica habitual o Impuesto sobre Sociedades) incluyendo la plusvalía
// municipal (IIVTNU) con coeficientes prorrateados por meses cuando el
// periodo de generación es inferior a 1 año.
// ============================================================================

import type {
  EscenarioBTS,
  DesgloseCostesBTS,
  FilaMensualBTS,
  ResultadoVentaBTS,
  KPIsBTS,
  ResultadoBTS,
} from '../types';
import { calcularTIR } from './finance';
import {
  calcularImpuestoAhorro,
  obtenerCoeficienteIIVTNU,
  obtenerCoeficienteIIVTNUMensual,
} from '../data/fiscal';

// ---------------------------------------------------------------------------
// 1. Costes del proyecto: adquisición + reforma + financiación + holding
// ---------------------------------------------------------------------------
export function calcularCostesBTS(esc: EscenarioBTS): DesgloseCostesBTS {
  const { proyecto, reforma, financiacion, holding } = esc;
  const p = proyecto.precioCompra;

  const itp = proyecto.tipoInmueble === 'usada' ? p * (proyecto.itpPct / 100) : 0;
  const ajd = proyecto.tipoInmueble === 'nueva' ? p * (proyecto.ajdPct / 100) : 0;
  const iva = proyecto.tipoInmueble === 'nueva' ? p * (proyecto.ivaPct / 100) : 0;
  const notaria = p * (proyecto.notariaPct / 100);
  const registro = p * (proyecto.registroPct / 100);
  const gestoria = p * (proyecto.gestoriaPct / 100);
  const otrosGastosCompra = proyecto.otrosGastosCompra;

  const totalImpuestosCompra = itp + ajd + iva;
  const totalGastosCompra = notaria + registro + gestoria + otrosGastosCompra;
  const costeAdquisicion = p + totalImpuestosCompra + totalGastosCompra;

  // --- Reforma ---
  const totalReformaPartidas = reforma.partidas.reduce((s, part) => s + part.importe, 0);
  const contingencia = totalReformaPartidas * (reforma.contingenciaPct / 100);
  const licenciasYProyecto = reforma.licenciasYProyecto;
  const totalReforma = totalReformaPartidas + contingencia + licenciasYProyecto;

  // --- Financiación (préstamo puente, solo interés) ---
  const importePrestamoCompra = financiacion.usarFinanciacion
    ? p * (financiacion.ltvCompraPct / 100)
    : 0;
  const importePrestamoReforma =
    financiacion.usarFinanciacion && financiacion.financiarReforma
      ? totalReforma * (financiacion.ltcReformaPct / 100)
      : 0;
  const importePrestamoTotal = importePrestamoCompra + importePrestamoReforma;
  const comisionApertura = importePrestamoTotal * (financiacion.comisionAperturaPct / 100);

  // --- Holding (mensual, durante obra + comercialización) ---
  const duracionTotalMeses = Math.max(1, Math.round(reforma.duracionObraMeses + holding.mesesComercializacion));
  const ibiMes = holding.ibiAnual / 12;
  const comunidadMes = holding.comunidadAnual / 12;
  const seguroMes = holding.seguroHogarAnual / 12;
  const totalHoldingMes = ibiMes + comunidadMes + seguroMes + holding.suministrosMensual + holding.otrosGastosMensual;
  const totalHolding = totalHoldingMes * duracionTotalMeses;

  // --- Intereses del préstamo puente (solo interés, bullet a la venta) ---
  const iMensual = financiacion.tipoInteresPct / 100 / 12;
  const interesesTotales = importePrestamoTotal * iMensual * duracionTotalMeses;
  const interesesPuenteCompra =
    importePrestamoTotal > 0 ? interesesTotales * (importePrestamoCompra / importePrestamoTotal) : 0;
  const interesesPuenteReforma = interesesTotales - interesesPuenteCompra;
  const totalFinanciero = interesesTotales + comisionApertura;

  const costeTotalProyecto = costeAdquisicion + totalReforma + totalHolding + totalFinanciero;
  const equidadInicial = costeTotalProyecto - importePrestamoTotal;

  return {
    precioCompra: p,
    itp,
    ajd,
    iva,
    notaria,
    registro,
    gestoria,
    otrosGastosCompra,
    totalImpuestosCompra,
    totalGastosCompra,
    costeAdquisicion,

    totalReformaPartidas,
    contingencia,
    licenciasYProyecto,
    totalReforma,

    totalHolding,

    interesesPuenteCompra,
    interesesPuenteReforma,
    comisionApertura,
    totalFinanciero,

    costeTotalProyecto,
    importePrestamoCompra,
    importePrestamoReforma,
    importePrestamoTotal,
    equidadInicial,
  };
}

// ---------------------------------------------------------------------------
// 2. Flujos mensuales de holding (para tabla y gráficos)
// ---------------------------------------------------------------------------
export function calcularFlujosMensualesBTS(esc: EscenarioBTS, costes: DesgloseCostesBTS): FilaMensualBTS[] {
  const { reforma, holding, financiacion } = esc;
  const duracionTotalMeses = Math.max(1, Math.round(reforma.duracionObraMeses + holding.mesesComercializacion));
  const ibiMes = holding.ibiAnual / 12;
  const comunidadMes = holding.comunidadAnual / 12;
  const seguroMes = holding.seguroHogarAnual / 12;
  const iMensual = financiacion.tipoInteresPct / 100 / 12;

  const filas: FilaMensualBTS[] = [];
  for (let mes = 1; mes <= duracionTotalMeses; mes++) {
    const fase: 'obra' | 'comercializacion' = mes <= reforma.duracionObraMeses ? 'obra' : 'comercializacion';
    const ibi = ibiMes;
    const comunidad = comunidadMes;
    const seguro = seguroMes;
    const suministros = holding.suministrosMensual;
    const otros = holding.otrosGastosMensual;
    const totalHoldingMes = ibi + comunidad + seguro + suministros + otros;
    const interesesMes = financiacion.usarFinanciacion ? costes.importePrestamoTotal * iMensual : 0;

    filas.push({ mes, fase, ibi, comunidad, seguro, suministros, otros, totalHoldingMes, interesesMes });
  }
  return filas;
}

// ---------------------------------------------------------------------------
// 3. Venta y fiscalidad
// ---------------------------------------------------------------------------
export function calcularVentaBTS(
  esc: EscenarioBTS,
  costes: DesgloseCostesBTS,
  precioVentaOverride?: number
): ResultadoVentaBTS {
  const { venta, fiscalidad, proyecto, reforma, holding } = esc;
  const precioVenta = precioVentaOverride ?? venta.precioVentaObjetivo;
  const gastosVenta = precioVenta * (venta.gastosVentaPct / 100);
  const saldoPendientePrestamo = costes.importePrestamoTotal; // bullet: se cancela íntegro al vender

  const mesesGeneracion = Math.max(1, Math.round(reforma.duracionObraMeses + holding.mesesComercializacion));

  // --- Plusvalía municipal (IIVTNU) ---
  let cuotaPlusvaliaMunicipal = 0;
  let basePlusvaliaMunicipal = 0;
  let coeficientePlusvalia = 0;
  if (venta.calcularPlusvaliaMunicipal) {
    const valorCatastralSuelo = proyecto.valorCatastral * (proyecto.porcentajeSuelo / 100);
    coeficientePlusvalia =
      mesesGeneracion >= 12
        ? obtenerCoeficienteIIVTNU(Math.floor(mesesGeneracion / 12))
        : obtenerCoeficienteIIVTNUMensual(mesesGeneracion);
    basePlusvaliaMunicipal = valorCatastralSuelo * coeficientePlusvalia;
    cuotaPlusvaliaMunicipal = basePlusvaliaMunicipal * (venta.tipoGravamenMunicipalPct / 100);
  }

  // --- Fiscalidad sobre el beneficio, según régimen ---
  let valorAdquisicionFiscal: number;
  let gananciaPatrimonial: number;
  let impuestoSobreGanancia: number;

  if (fiscalidad.regimen === 'particular_ocasional') {
    // Ganancia patrimonial IRPF: valor de adquisición = coste de compra + coste
    // de la reforma (mejora capitalizable). Los intereses del préstamo puente
    // y los gastos de holding NO forman parte del valor de adquisición fiscal
    // en una operación ocasional de un particular.
    valorAdquisicionFiscal = costes.costeAdquisicion + costes.totalReforma;
    const valorTransmisionFiscal = precioVenta - gastosVenta - cuotaPlusvaliaMunicipal;
    gananciaPatrimonial = valorTransmisionFiscal - valorAdquisicionFiscal;
    impuestoSobreGanancia = gananciaPatrimonial > 0 ? calcularImpuestoAhorro(gananciaPatrimonial) : 0;
  } else if (fiscalidad.regimen === 'autonomo_actividad') {
    // Actividad económica habitual: todos los costes del proyecto (incluidos
    // financieros y de holding) son gasto deducible, más la cuota de
    // autónomos durante la duración del proyecto. Tributa a IRPF general
    // (tipo marginal aportado por el usuario, de forma simplificada).
    const cuotaAutonomosTotal = fiscalidad.cuotaAutonomosMensual * mesesGeneracion;
    valorAdquisicionFiscal = costes.costeTotalProyecto + cuotaAutonomosTotal;
    const rendimientoNeto = precioVenta - gastosVenta - cuotaPlusvaliaMunicipal - valorAdquisicionFiscal;
    gananciaPatrimonial = rendimientoNeto;
    impuestoSobreGanancia = gananciaPatrimonial > 0 ? gananciaPatrimonial * (fiscalidad.tipoMarginalIRPF / 100) : 0;
  } else {
    // Sociedad: base imponible IS = beneficio contable (todos los costes son
    // deducibles, incluidos financieros y de holding).
    valorAdquisicionFiscal = costes.costeTotalProyecto;
    const beneficioContable = precioVenta - gastosVenta - cuotaPlusvaliaMunicipal - valorAdquisicionFiscal;
    gananciaPatrimonial = beneficioContable;
    impuestoSobreGanancia = gananciaPatrimonial > 0 ? gananciaPatrimonial * (fiscalidad.tipoIS / 100) : 0;
  }

  const netoVendedorAntesDeuda = precioVenta - gastosVenta - cuotaPlusvaliaMunicipal - impuestoSobreGanancia;
  const netoVendedorFinal = netoVendedorAntesDeuda - saldoPendientePrestamo;

  return {
    precioVenta,
    gastosVenta,
    saldoPendientePrestamo,
    basePlusvaliaMunicipal,
    coeficientePlusvalia,
    mesesGeneracion,
    cuotaPlusvaliaMunicipal,
    valorAdquisicionFiscal,
    gananciaPatrimonial,
    impuestoSobreGanancia,
    netoVendedorAntesDeuda,
    netoVendedorFinal,
  };
}

// ---------------------------------------------------------------------------
// 4. KPIs, punto de equilibrio y TIR anualizada
// ---------------------------------------------------------------------------
export function calcularKPIsBTS(esc: EscenarioBTS, costes: DesgloseCostesBTS, venta: ResultadoVentaBTS): KPIsBTS {
  const duracionTotalMeses = venta.mesesGeneracion;
  const margenBrutoSobreCoste =
    costes.costeTotalProyecto > 0 ? (venta.precioVenta - costes.costeTotalProyecto) / costes.costeTotalProyecto : 0;

  const beneficioNetoTotal = venta.netoVendedorFinal - costes.equidadInicial;
  const roiSobreEquity = costes.equidadInicial > 0 ? beneficioNetoTotal / costes.equidadInicial : null;

  // TIR anualizada: flujo de equity al inicio (mes 0) y retorno único al final
  // (mes = duracionTotalMeses). Se calcula la TIR periódica (mensual) y se
  // anualiza compuesta: (1 + tirMensual)^12 - 1.
  let tirAnualizada: number | null = null;
  if (costes.equidadInicial > 0) {
    const flujos = new Array(duracionTotalMeses + 1).fill(0);
    flujos[0] = -costes.equidadInicial;
    flujos[duracionTotalMeses] += venta.netoVendedorFinal;
    const tirMensual = calcularTIR(flujos);
    if (tirMensual !== null) {
      tirAnualizada = Math.pow(1 + tirMensual, 12) - 1;
    }
  }

  // Precio de venta de punto de equilibrio: precio mínimo tal que el
  // beneficio neto total (tras impuestos y deuda) sea cero. Búsqueda por
  // bisección ya que la relación precio -> impuesto no es estrictamente
  // lineal (tramos progresivos en el régimen particular).
  const beneficioParaPrecio = (precio: number): number => {
    const ventaPrueba = calcularVentaBTS(esc, costes, precio);
    return ventaPrueba.netoVendedorFinal - costes.equidadInicial;
  };

  let precioVentaPuntoEquilibrio = 0;
  {
    let lo = 0;
    let hi = Math.max(costes.costeTotalProyecto * 3, venta.precioVenta * 3, 1000);
    // Asegurar que hi sea suficientemente alto para cruzar el cero
    let intentos = 0;
    while (beneficioParaPrecio(hi) < 0 && intentos < 10) {
      hi *= 1.5;
      intentos++;
    }
    if (beneficioParaPrecio(lo) > 0) {
      precioVentaPuntoEquilibrio = 0;
    } else if (beneficioParaPrecio(hi) < 0) {
      precioVentaPuntoEquilibrio = hi; // no se alcanza equilibrio ni al triplicar el precio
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

  const superficie = esc.proyecto.superficieM2;
  const costePorM2 = superficie > 0 ? costes.costeTotalProyecto / superficie : null;

  return {
    duracionTotalMeses,
    margenBrutoSobreCoste,
    beneficioNetoTotal,
    roiSobreEquity,
    tirAnualizada,
    precioVentaPuntoEquilibrio,
    margenSeguridadPct,
    costePorM2,
  };
}

// ---------------------------------------------------------------------------
// 5. Orquestador principal
// ---------------------------------------------------------------------------
export function ejecutarBTS(esc: EscenarioBTS): ResultadoBTS {
  const costes = calcularCostesBTS(esc);
  const flujosMensuales = calcularFlujosMensualesBTS(esc, costes);
  const venta = calcularVentaBTS(esc, costes);
  const kpis = calcularKPIsBTS(esc, costes, venta);

  return { costes, flujosMensuales, venta, kpis };
}
