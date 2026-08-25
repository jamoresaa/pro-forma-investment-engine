// ============================================================================
// Utilidades financieras genéricas: hipoteca, TIR, VAN
// ============================================================================

export interface FilaAmortizacion {
  periodo: number;
  cuota: number;
  interes: number;
  principal: number;
  saldoPendiente: number;
}

/**
 * Genera la tabla de amortización de un préstamo francés (cuota constante)
 * o de amortización solo-interés (bullet al final).
 */
export function generarTablaAmortizacion(
  importe: number,
  tipoInteresAnualPct: number,
  plazoAnios: number,
  tipo: 'frances' | 'solo_interes'
): FilaAmortizacion[] {
  const meses = Math.round(plazoAnios * 12);
  const iMensual = tipoInteresAnualPct / 100 / 12;
  const filas: FilaAmortizacion[] = [];
  let saldo = importe;

  if (importe <= 0 || meses <= 0) return filas;

  if (tipo === 'solo_interes') {
    for (let m = 1; m <= meses; m++) {
      const interes = saldo * iMensual;
      const principal = m === meses ? saldo : 0;
      saldo -= principal;
      filas.push({ periodo: m, cuota: interes + principal, interes, principal, saldoPendiente: saldo });
    }
    return filas;
  }

  // Amortización francesa (cuota constante)
  const cuota =
    iMensual === 0
      ? importe / meses
      : (importe * iMensual) / (1 - Math.pow(1 + iMensual, -meses));

  for (let m = 1; m <= meses; m++) {
    const interes = saldo * iMensual;
    let principal = cuota - interes;
    if (m === meses || principal > saldo) principal = saldo; // ajuste redondeo final
    saldo = Math.max(0, saldo - principal);
    filas.push({ periodo: m, cuota: interes + principal, interes, principal, saldoPendiente: saldo });
  }
  return filas;
}

/** Agrega la tabla de amortización mensual en totales anuales. */
export function agregarAmortizacionAnual(
  filasMensuales: FilaAmortizacion[],
  anios: number
): { interesesAnio: number; principalAnio: number; saldoFinAnio: number }[] {
  const resultado: { interesesAnio: number; principalAnio: number; saldoFinAnio: number }[] = [];
  for (let a = 1; a <= anios; a++) {
    const inicio = (a - 1) * 12;
    const fin = a * 12;
    const filasAnio = filasMensuales.slice(inicio, fin);
    const interesesAnio = filasAnio.reduce((s, f) => s + f.interes, 0);
    const principalAnio = filasAnio.reduce((s, f) => s + f.principal, 0);
    const saldoFinAnio =
      filasAnio.length > 0 ? filasAnio[filasAnio.length - 1].saldoPendiente : (resultado[a - 2]?.saldoFinAnio ?? 0);
    resultado.push({ interesesAnio, principalAnio, saldoFinAnio });
  }
  return resultado;
}

/**
 * Calcula la Tasa Interna de Retorno (TIR) anual dado un array de flujos de
 * caja donde el índice 0 es el momento inicial (t=0) y los siguientes son
 * flujos anuales sucesivos (t=1, t=2, ...). Usa el método de Newton-Raphson
 * con fallback a búsqueda por bisección para garantizar convergencia.
 */
export function calcularTIR(flujos: number[]): number | null {
  if (flujos.length < 2) return null;
  // Debe haber al menos un flujo negativo y uno positivo
  const haySigno = flujos.some((f) => f < 0) && flujos.some((f) => f > 0);
  if (!haySigno) return null;

  const van = (tasa: number): number =>
    flujos.reduce((acc, f, t) => acc + f / Math.pow(1 + tasa, t), 0);

  const derivadaVan = (tasa: number): number =>
    flujos.reduce((acc, f, t) => acc - (t * f) / Math.pow(1 + tasa, t + 1), 0);

  // Newton-Raphson
  let tasa = 0.1;
  for (let i = 0; i < 100; i++) {
    const f = van(tasa);
    const fp = derivadaVan(tasa);
    if (Math.abs(fp) < 1e-9) break;
    const nuevaTasa = tasa - f / fp;
    if (!isFinite(nuevaTasa)) break;
    if (Math.abs(nuevaTasa - tasa) < 1e-7) {
      tasa = nuevaTasa;
      return isFinite(tasa) ? tasa : null;
    }
    tasa = nuevaTasa;
  }

  // Fallback: bisección en rango amplio
  let lo = -0.99;
  let hi = 10;
  let vanLo = van(lo);
  let vanHi = van(hi);
  if (vanLo * vanHi > 0) {
    // Intentar encontrar un rango válido explorando
    for (let h = 1; h <= 50; h++) {
      hi = h;
      vanHi = van(hi);
      if (vanLo * vanHi <= 0) break;
    }
    if (vanLo * vanHi > 0) return isFinite(tasa) ? tasa : null;
  }
  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2;
    const vanMid = van(mid);
    if (Math.abs(vanMid) < 1e-6) return mid;
    if (vanLo * vanMid < 0) {
      hi = mid;
      vanHi = vanMid;
    } else {
      lo = mid;
      vanLo = vanMid;
    }
  }
  return (lo + hi) / 2;
}

export function formatearMoneda(valor: number, decimales = 0): string {
  return new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: decimales,
    minimumFractionDigits: decimales,
  }).format(valor);
}

export function formatearPct(valor: number, decimales = 2): string {
  return new Intl.NumberFormat('es-ES', {
    style: 'percent',
    maximumFractionDigits: decimales,
    minimumFractionDigits: decimales,
  }).format(valor);
}

export function formatearNumero(valor: number, decimales = 0): string {
  return new Intl.NumberFormat('es-ES', {
    maximumFractionDigits: decimales,
    minimumFractionDigits: decimales,
  }).format(valor);
}
