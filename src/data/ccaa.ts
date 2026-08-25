// ============================================================================
// Datos fiscales por Comunidad Autónoma (tipos generales, 2025-2026)
// Fuentes: Idealista, Rankia, Agencias Tributarias autonómicas (ver referencias
// en el informe metodológico de la app). Son TIPOS GENERALES orientativos:
// existen múltiples bonificaciones (jóvenes, familia numerosa, VPO, zonas
// rurales, discapacidad...) que el usuario debe verificar y ajustar
// manualmente en el formulario si le resultan de aplicación.
// ============================================================================

export interface DatosCCAA {
  nombre: string;
  itpPct: number; // Transmisiones Patrimoniales (vivienda usada) - tipo general
  ajdPct: number; // Actos Jurídicos Documentados (vivienda nueva) - tipo general
}

export const CCAA_DATA: Record<string, DatosCCAA> = {
  andalucia: { nombre: 'Andalucía', itpPct: 7, ajdPct: 1.2 },
  aragon: { nombre: 'Aragón', itpPct: 8, ajdPct: 1.5 },
  asturias: { nombre: 'Asturias', itpPct: 8, ajdPct: 1.2 },
  baleares: { nombre: 'Illes Balears', itpPct: 8, ajdPct: 1.5 },
  canarias: { nombre: 'Canarias', itpPct: 6.5, ajdPct: 1.0 },
  cantabria: { nombre: 'Cantabria', itpPct: 9, ajdPct: 1.5 },
  castilla_leon: { nombre: 'Castilla y León', itpPct: 8, ajdPct: 1.5 },
  castilla_mancha: { nombre: 'Castilla-La Mancha', itpPct: 9, ajdPct: 1.25 },
  cataluna: { nombre: 'Cataluña', itpPct: 10, ajdPct: 1.5 },
  ceuta: { nombre: 'Ceuta', itpPct: 6, ajdPct: 0.5 },
  extremadura: { nombre: 'Extremadura', itpPct: 8, ajdPct: 1.5 },
  galicia: { nombre: 'Galicia', itpPct: 8, ajdPct: 1.5 },
  madrid: { nombre: 'Comunidad de Madrid', itpPct: 6, ajdPct: 0.75 },
  melilla: { nombre: 'Melilla', itpPct: 6, ajdPct: 0.5 },
  murcia: { nombre: 'Región de Murcia', itpPct: 8, ajdPct: 1.5 },
  navarra: { nombre: 'Comunidad Foral de Navarra', itpPct: 6, ajdPct: 0.5 },
  pais_vasco: { nombre: 'País Vasco', itpPct: 4, ajdPct: 0 },
  la_rioja: { nombre: 'La Rioja', itpPct: 7, ajdPct: 1.0 },
  valencia: { nombre: 'Comunidad Valenciana', itpPct: 10, ajdPct: 1.4 },
};

export const CCAA_LIST = Object.entries(CCAA_DATA)
  .map(([key, v]) => ({ key, ...v }))
  .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));

export const DEFAULT_CCAA = 'madrid';
