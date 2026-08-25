// ============================================================================
// Datos fiscales estatales (IRPF ahorro, IIVTNU, IS) — 2025/2026
// ============================================================================

/** Tramos de la base liquidable del ahorro (IRPF 2025), aplicables a ganancias
 * patrimoniales por venta de inmuebles (personas físicas). */
export const TRAMOS_IRPF_AHORRO = [
  { hasta: 6000, tipo: 0.19 },
  { hasta: 50000, tipo: 0.21 },
  { hasta: 200000, tipo: 0.23 },
  { hasta: 300000, tipo: 0.27 },
  { hasta: Infinity, tipo: 0.30 },
];

/** Calcula el impuesto sobre una ganancia patrimonial (base del ahorro),
 * aplicando la tarifa progresiva por tramos. */
export function calcularImpuestoAhorro(base: number): number {
  if (base <= 0) return 0;
  let impuesto = 0;
  let anterior = 0;
  for (const tramo of TRAMOS_IRPF_AHORRO) {
    if (base > anterior) {
      const enTramo = Math.min(base, tramo.hasta) - anterior;
      impuesto += enTramo * tramo.tipo;
      anterior = tramo.hasta;
    } else {
      break;
    }
  }
  return impuesto;
}

/** Tramos de reducción del rendimiento neto del alquiler de vivienda
 * (art. 23.2 LIRPF, tras Ley 12/2023). Solo aplica a persona física y
 * a rendimiento neto POSITIVO. */
export const TRAMOS_REDUCCION_ALQUILER = [
  { valor: 90 as const, label: '90% – Zona tensionada, nuevo contrato con rebaja de renta ≥5%' },
  { valor: 70 as const, label: '70% – Zona tensionada + primer alquiler a joven (18-35) o a Admón./entidad social' },
  { valor: 60 as const, label: '60% – Contrato anterior a 26/05/2023 (régimen transitorio) o rehabilitación reciente' },
  { valor: 50 as const, label: '50% – Régimen general (vivienda habitual del inquilino)' },
  { valor: 0 as const, label: '0% – Sin reducción (turístico, temporada, no vivienda habitual...)' },
];

/**
 * Coeficientes máximos legales del IIVTNU (plusvalía municipal), método
 * objetivo, vigentes según Real Decreto-ley 8/2023 (tabla aplicable en 2025).
 * Los ayuntamientos pueden aplicar coeficientes iguales o inferiores a estos
 * máximos. El usuario debe verificar la ordenanza fiscal de su municipio.
 * Clave: años completos del periodo de generación (20 = "20 o más").
 */
export const COEFICIENTES_IIVTNU: Record<number, number> = {
  0: 0.15, // menos de 1 año
  1: 0.15,
  2: 0.14,
  3: 0.14,
  4: 0.16,
  5: 0.18,
  6: 0.19,
  7: 0.20,
  8: 0.19,
  9: 0.15,
  10: 0.12,
  11: 0.10,
  12: 0.09,
  13: 0.09,
  14: 0.09,
  15: 0.09,
  16: 0.10,
  17: 0.13,
  18: 0.17,
  19: 0.23,
  20: 0.40,
};

export function obtenerCoeficienteIIVTNU(aniosCompletos: number): number {
  const clave = Math.min(20, Math.max(0, Math.floor(aniosCompletos)));
  return COEFICIENTES_IIVTNU[clave];
}

/**
 * Coeficientes IIVTNU cuando el periodo de generación es INFERIOR A 1 AÑO,
 * prorrateados por meses completos (art. 107.4 TRLHL, tabla vigente RD-ley
 * 8/2023, columna aplicable desde 23/01/2025). Muy relevante en proyectos
 * "Built to Sell" que suelen cerrarse en menos de 12 meses: el coeficiente
 * mensual reduce significativamente la cuota frente a aplicar el de "1 año".
 * Clave: nº de meses completos transcurridos (0 = menos de 1 mes).
 */
export const COEFICIENTES_IIVTNU_MENSUAL: Record<number, number> = {
  0: 0.0125, // menos de 1 mes: se aplica el mínimo (1 mes) por prudencia
  1: 0.0125,
  2: 0.0250,
  3: 0.0375,
  4: 0.0500,
  5: 0.0625,
  6: 0.0750,
  7: 0.0875,
  8: 0.1000,
  9: 0.1125,
  10: 0.1250,
  11: 0.1375,
};

export function obtenerCoeficienteIIVTNUMensual(mesesCompletos: number): number {
  const clave = Math.min(11, Math.max(0, Math.floor(mesesCompletos)));
  return COEFICIENTES_IIVTNU_MENSUAL[clave];
}

/** Tipos del Impuesto sobre Sociedades disponibles (general 25%, reducida
 * empresas de reducida dimensión / nueva creación en algunos casos 23%, y
 * tipo reducido 15% para entidades de nueva creación primeros ejercicios). */
export const TIPOS_IS = [
  { valor: 25 as const, label: '25% – Tipo general' },
  { valor: 23 as const, label: '23% – Empresas de reducida dimensión / cifra negocio < 1M€' },
  { valor: 15 as const, label: '15% – Entidades de nueva creación (primeros 2 ejercicios con base positiva)' },
];
