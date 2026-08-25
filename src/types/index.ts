// ============================================================================
// Modelo de datos para el Underwriting Inmobiliario España
// ============================================================================

export type TipoInmueble = 'usada' | 'nueva';
export type TipoContribuyente = 'fisica' | 'sociedad';
export type TramoReduccionAlquiler = 0 | 50 | 60 | 70 | 90;
export type TipoISOpcion = 25 | 23 | 15;
export type TipoAmortizacion = 'frances' | 'solo_interes';

/** Estrategia de inversión disponible en la aplicación:
 * - promocion_suelo: comprar solar, promover obra nueva y vender (con
 *   estructura de capital Sponsor/Inversores para capital raising).
 * - built_to_sell: comprar-reformar-vender ("flip").
 * - buy_to_rent: compra para alquiler a largo plazo (rendimiento + tenencia).
 */
export type EstrategiaInversion = 'promocion_suelo' | 'built_to_sell' | 'buy_to_rent';

export interface DatosInmueble {
  ccaa: string;
  tipoInmueble: TipoInmueble;
  precioCompra: number;
  valorCatastral: number;
  porcentajeSuelo: number; // % del valor catastral que corresponde al suelo (no amortizable)
  reformaInicial: number; // capex inicial antes de alquilar
  // Costes de adquisición (algunos se auto-rellenan según CCAA, todos editables)
  itpPct: number; // solo si usada
  ajdPct: number; // solo si nueva
  ivaPct: number; // solo si nueva
  notariaPct: number;
  registroPct: number;
  gestoriaPct: number;
  otrosGastosCompra: number; // importe fijo (tasación, due diligence, etc.)
}

export interface DatosFinanciacion {
  usarFinanciacion: boolean;
  ltvPct: number; // % sobre precio de compra
  tipoInteresPct: number; // nominal anual
  plazoAnios: number;
  comisionAperturaPct: number;
  tipoAmortizacion: TipoAmortizacion;
}

export interface DatosOperacion {
  rentaMensual: number;
  ocupacionPct: number; // % ocupación (100 - vacancy)
  crecimientoRentaPct: number; // anual
  ibiAnual: number;
  comunidadAnual: number;
  seguroHogarAnual: number;
  seguroVidaAnual: number;
  mantenimientoPct: number; // % sobre ingresos brutos
  gestionPct: number; // % gestión inmobiliaria sobre ingresos brutos
  otrosGastosAnual: number;
  crecimientoGastosPct: number; // anual
}

export interface DatosFiscalidad {
  tipoContribuyente: TipoContribuyente;
  // Persona física
  tipoMarginalIRPF: number; // % tipo marginal sobre base general
  tramoReduccionAlquiler: TramoReduccionAlquiler;
  // Sociedad
  tipoIS: TipoISOpcion;
  // Venta (ganancia patrimonial fisica usa tramos del ahorro automáticamente)
}

export interface DatosVenta {
  horizonteAnios: number;
  metodoValoracionSalida: 'apreciacion' | 'cap_rate_salida';
  apreciacionAnualPct: number;
  capRateSalidaPct: number;
  gastosVentaPct: number; // agencia + gastos varios
  cancelacionHipotecaFijo: number;
  // Plusvalía municipal (IIVTNU)
  calcularPlusvaliaMunicipal: boolean;
  tipoGravamenMunicipalPct: number; // hasta 30%
}

export interface EscenarioCompleto {
  nombre: string;
  inmueble: DatosInmueble;
  financiacion: DatosFinanciacion;
  operacion: DatosOperacion;
  fiscalidad: DatosFiscalidad;
  venta: DatosVenta;
}

// ============================================================================
// COMPRAR SOLAR Y PROMOVER (desarrollo desde suelo, obra nueva)
// Modelo pensado para operating partners que originan el activo, hacen el
// underwriting y levantan capital de terceros: incluye préstamo promotor con
// interés capitalizado, calendario de licencia/obra/comercialización, y una
// estructura de capital Sponsor (GP) / Inversores (LP) con retorno preferente
// y promote (carry), sin catch-up (waterfall simplificado de 3 tramos).
// ============================================================================

export type OrigenSuelo = 'particular' | 'empresa'; // particular = ITP; empresa = IVA + AJD
export type RegimenFiscalPromocion = 'sociedad' | 'autonomo_actividad';

export interface DatosSueloPromocion {
  ccaa: string;
  origenSuelo: OrigenSuelo;
  precioCompraSuelo: number;
  valorCatastralSuelo: number; // base para el IIVTNU en la venta de la promoción
  superficieSueloM2: number;
  edificabilidadM2: number; // m² construibles (techo edificable) sobre rasante
  numUnidades: number;
  itpPct: number;
  ajdPct: number;
  ivaPct: number;
  notariaPct: number;
  registroPct: number;
  gestoriaPct: number;
  otrosGastosCompra: number; // estudio geotécnico, topográfico, due diligence urbanística...
}

export interface PartidaPEM {
  id: string;
  concepto: string;
  importe: number;
}

export interface DatosConstruccionPromocion {
  mesesLicencia: number; // tramitación de licencia de obras, antes de iniciar
  mesesConstruccion: number;
  partidas: PartidaPEM[]; // Presupuesto de Ejecución Material desglosado por capítulos
  honorariosTecnicosPct: number; // % sobre PEM: arquitecto, aparejador, dirección de obra, coordinador SS
  icioPct: number; // Impuesto sobre Construcciones, Instalaciones y Obras, % sobre PEM
  tasasLicencia: number; // importe fijo (tasas municipales de licencia)
  contingenciaPct: number; // % sobre PEM, colchón por imprevistos/desviaciones de obra
}

export interface DatosFinanciacionPromocion {
  usarFinanciacion: boolean;
  ltvSueloPct: number; // % financiado sobre precio de compra del suelo
  ltcConstruccionPct: number; // % financiado sobre coste total de construcción (loan-to-cost)
  tipoInteresPct: number; // nominal anual; el interés se capitaliza (se suma al principal, no se paga mensualmente)
  comisionAperturaPct: number; // sobre el importe total dispuesto
  comisionNoDispuestoPct: number; // anual, sobre el saldo medio no dispuesto del tramo de construcción
}

export interface DatosComercializacionPromocion {
  mesesComercializacion: number; // desde fin de obra hasta escrituración de venta
  ibiAnualSuelo: number;
  seguroObraAnual: number; // todo riesgo construcción + decenal
  otrosGastosMensual: number; // administración, mantenimiento del solar/obra, varios
}

export interface DatosVentaPromocion {
  precioVentaTotal: number; // suma del precio de venta de todas las unidades
  ivaRepercutidoPct: number; // informativo (10% obra nueva), no es coste del promotor
  gastosVentaPct: number; // comercialización, agencia, marketing sobre precio de venta
  calcularPlusvaliaMunicipal: boolean;
  tipoGravamenMunicipalPct: number;
}

export interface DatosFiscalidadPromocion {
  regimen: RegimenFiscalPromocion; // promover suelo es siempre actividad económica (nunca ganancia ocasional)
  tipoIS: TipoISOpcion; // usado si regimen = sociedad
  tipoMarginalIRPF: number; // usado si regimen = autonomo_actividad
  cuotaAutonomosMensual: number; // usado si regimen = autonomo_actividad
}

export interface DatosCapitalPromocion {
  pctEquitySponsor: number; // % del equity total aportado por el Sponsor/GP (resto = Inversores/LP)
  prefReturnAnualPct: number; // retorno preferente anual simple, prorrateado por meses reales, pro-rata a todo el capital
  promoteSponsorPct: number; // % del remanente tras el pref que recibe el Sponsor (carry / promote)
}

export interface EscenarioPromocion {
  nombre: string;
  suelo: DatosSueloPromocion;
  construccion: DatosConstruccionPromocion;
  financiacion: DatosFinanciacionPromocion;
  comercializacion: DatosComercializacionPromocion;
  venta: DatosVentaPromocion;
  fiscalidad: DatosFiscalidadPromocion;
  capital: DatosCapitalPromocion;
}

// ---------------------------------------------------------------------------
// Resultados Promoción de Suelo
// ---------------------------------------------------------------------------

export interface DesgloseCostesPromocion {
  // Suelo
  precioCompraSuelo: number;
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

  // Construcción
  totalPEM: number;
  honorariosTecnicos: number;
  icio: number;
  tasasLicencia: number;
  contingencia: number;
  costeTotalConstruccion: number;

  // Holding / comercialización
  totalComercializacionHolding: number;

  // Financiación
  importePrestamoSuelo: number;
  importePrestamoConstruccion: number;
  importePrestamoTotalDispuesto: number; // principal dispuesto (sin intereses)
  interesesCapitalizados: number; // se acumulan al principal, se cancelan íntegros en la venta
  comisionApertura: number;
  comisionNoDispuesto: number;
  totalFinanciero: number; // intereses capitalizados + comisiones

  // Totales
  costeDirectoProyecto: number; // suelo + construcción + holding (sin financiación)
  costeTotalProyecto: number; // costeDirectoProyecto + comisiones (necesita financiación equity+deuda)
  costeTotalProyectoConFinanciero: number; // costeTotalProyecto + intereses capitalizados ("all-in cost")
  deudaFinalTotal: number; // principal dispuesto + intereses capitalizados, a cancelar en la venta
  equidadTotal: number; // capital propio necesario (Sponsor + Inversores)
  duracionTotalMeses: number;
}

export interface FilaMensualPromocion {
  mes: number;
  fase: 'licencia' | 'construccion' | 'comercializacion';
  disposicionMes: number; // nuevo principal dispuesto del préstamo este mes
  interesesMes: number; // interés capitalizado este mes
  saldoPrestamo: number; // saldo vivo del préstamo (principal + intereses capitalizados) a fin de mes
  gastosHoldingMes: number; // IBI + seguro obra + otros, prorrateados mensualmente
}

export interface ResultadoVentaPromocion {
  precioVenta: number;
  ivaRepercutido: number; // informativo
  gastosVenta: number;
  deudaFinalACancelar: number;
  basePlusvaliaMunicipal: number;
  coeficientePlusvalia: number;
  mesesGeneracion: number;
  cuotaPlusvaliaMunicipal: number;
  valorAdquisicionFiscal: number;
  beneficioFiscal: number; // base imponible de la actividad (antes de impuesto)
  impuestoSobreGanancia: number;
  netoAntesDeuda: number;
  netoFinalProyecto: number; // tras cancelar toda la deuda del préstamo promotor, a repartir Sponsor/Inversores
}

export interface DistribucionCapital {
  equidadSponsor: number;
  equidadInversores: number;
  retornoCapitalSponsor: number;
  retornoCapitalInversores: number;
  prefPagadoSponsor: number;
  prefPagadoInversores: number;
  residualSponsor: number;
  residualInversores: number;
  totalDistribuidoSponsor: number;
  totalDistribuidoInversores: number;
  beneficioNetoSponsor: number;
  beneficioNetoInversores: number;
  roiSponsor: number | null;
  roiInversores: number | null;
  tirSponsor: number | null;
  tirInversores: number | null;
  multiploSponsor: number | null;
  multiploInversores: number | null;
}

export interface KPIsPromocion {
  duracionTotalMeses: number;
  margenBrutoSobreCoste: number; // (precioVenta - costeTotalProyectoConFinanciero) / costeTotalProyectoConFinanciero
  beneficioNetoTotalProyecto: number; // netoFinalProyecto - equidadTotal (antes de reparto Sponsor/Inversores)
  tirProyecto: number | null; // TIR anualizada del proyecto (equidadTotal in -> netoFinalProyecto out)
  precioVentaPuntoEquilibrio: number;
  margenSeguridadPct: number;
  costePorM2Construido: number | null; // costeTotalProyectoConFinanciero / edificabilidadM2
  precioVentaPorM2: number | null;
}

export interface ResultadoPromocion {
  costes: DesgloseCostesPromocion;
  flujosMensuales: FilaMensualPromocion[];
  venta: ResultadoVentaPromocion;
  capital: DistribucionCapital;
  kpis: KPIsPromocion;
}

// ============================================================================
// BUILT TO SELL (comprar - reformar - vender / "flip")
// Modelo de negocio a corto plazo: se compra, se reforma, se comercializa y
// se vende, sin fase de explotación en alquiler. La rentabilidad se mide en
// margen sobre coste, ROI sobre equity y TIR anualizada sobre un periodo de
// meses (no de años).
// ============================================================================

/** Régimen de tributación de la plusvalía obtenida en la venta. */
export type RegimenFiscalBTS =
  | 'particular_ocasional' // ganancia patrimonial IRPF (tramos del ahorro)
  | 'autonomo_actividad' // actividad económica habitual, IRPF general (tipo marginal + IRPF)
  | 'sociedad'; // Impuesto sobre Sociedades

export interface DatosProyectoBTS {
  ccaa: string;
  tipoInmueble: TipoInmueble;
  precioCompra: number;
  valorCatastral: number;
  porcentajeSuelo: number; // % del valor catastral que corresponde al suelo
  superficieM2: number; // superficie construida, para coste/m²
  // Impuestos y gastos de adquisición
  itpPct: number;
  ajdPct: number;
  ivaPct: number;
  notariaPct: number;
  registroPct: number;
  gestoriaPct: number;
  otrosGastosCompra: number;
}

export interface PartidaReforma {
  id: string;
  concepto: string;
  importe: number;
}

export interface DatosReformaBTS {
  duracionObraMeses: number;
  partidas: PartidaReforma[]; // desglose editable (cocina, baño, suelos, instalaciones...)
  contingenciaPct: number; // % sobre el total de partidas, colchón por imprevistos
  licenciasYProyecto: number; // proyecto técnico, licencia de obra, dirección facultativa
}

export interface DatosFinanciacionBTS {
  usarFinanciacion: boolean;
  ltvCompraPct: number; // % financiado sobre precio de compra
  financiarReforma: boolean;
  ltcReformaPct: number; // % financiado del presupuesto de reforma (loan-to-cost)
  tipoInteresPct: number; // nominal anual (préstamo puente, solo interés)
  comisionAperturaPct: number;
  mesesCarencia: number; // meses en los que solo se pagan intereses (normalmente todo el proyecto)
}

export interface DatosHoldingBTS {
  mesesComercializacion: number; // meses estimados hasta encontrar comprador tras acabar obra
  ibiAnual: number;
  comunidadAnual: number;
  seguroHogarAnual: number;
  suministrosMensual: number; // luz/agua/gas durante obra y comercialización
  otrosGastosMensual: number;
}

export interface DatosVentaBTS {
  precioVentaObjetivo: number;
  gastosVentaPct: number; // agencia + marketing + gastos varios
  calcularPlusvaliaMunicipal: boolean;
  tipoGravamenMunicipalPct: number;
}

export interface DatosFiscalidadBTS {
  regimen: RegimenFiscalBTS;
  tipoMarginalIRPF: number; // usado si autonomo_actividad
  tipoIS: TipoISOpcion; // usado si sociedad
  cuotaAutonomosMensual: number; // usado si autonomo_actividad (coste de estructura)
}

export interface EscenarioBTS {
  nombre: string;
  proyecto: DatosProyectoBTS;
  reforma: DatosReformaBTS;
  financiacion: DatosFinanciacionBTS;
  holding: DatosHoldingBTS;
  venta: DatosVentaBTS;
  fiscalidad: DatosFiscalidadBTS;
}

// ---------------------------------------------------------------------------
// Resultados Built to Sell
// ---------------------------------------------------------------------------

export interface DesgloseCostesBTS {
  precioCompra: number;
  itp: number;
  ajd: number;
  iva: number;
  notaria: number;
  registro: number;
  gestoria: number;
  otrosGastosCompra: number;
  totalImpuestosCompra: number;
  totalGastosCompra: number;
  costeAdquisicion: number; // precio + impuestos + gastos de compra

  totalReformaPartidas: number;
  contingencia: number;
  licenciasYProyecto: number;
  totalReforma: number; // partidas + contingencia + licencias

  totalHolding: number; // suma de todos los meses de holding costs

  interesesPuenteCompra: number;
  interesesPuenteReforma: number;
  comisionApertura: number;
  totalFinanciero: number;

  costeTotalProyecto: number; // adquisición + reforma + holding + financiero
  importePrestamoCompra: number;
  importePrestamoReforma: number;
  importePrestamoTotal: number;
  equidadInicial: number; // capital propio necesario
}

export interface FilaMensualBTS {
  mes: number;
  fase: 'obra' | 'comercializacion';
  ibi: number;
  comunidad: number;
  seguro: number;
  suministros: number;
  otros: number;
  totalHoldingMes: number;
  interesesMes: number;
}

export interface ResultadoVentaBTS {
  precioVenta: number;
  gastosVenta: number;
  saldoPendientePrestamo: number;
  basePlusvaliaMunicipal: number;
  coeficientePlusvalia: number;
  mesesGeneracion: number;
  cuotaPlusvaliaMunicipal: number;
  valorAdquisicionFiscal: number; // coste total del proyecto capitalizable (sin financieros deducibles ya aplicados)
  gananciaPatrimonial: number; // beneficio bruto fiscal antes del impuesto sobre la renta/beneficio
  impuestoSobreGanancia: number;
  netoVendedorAntesDeuda: number;
  netoVendedorFinal: number; // tras cancelar toda la deuda
}

export interface KPIsBTS {
  duracionTotalMeses: number;
  margenBrutoSobreCoste: number; // (precioVenta - costeTotalProyecto) / costeTotalProyecto
  beneficioNetoTotal: number; // tras impuestos y cancelación de deuda, neto - equity aportado
  roiSobreEquity: number | null; // beneficioNetoTotal / equidadInicial
  tirAnualizada: number | null; // TIR anualizada del proyecto (equity in -> equity out)
  precioVentaPuntoEquilibrio: number; // precio mínimo de venta para no perder dinero (beneficio neto = 0)
  margenSeguridadPct: number; // % que puede caer el precio de venta objetivo respecto al de equilibrio
  costePorM2: number | null;
}

export interface ResultadoBTS {
  costes: DesgloseCostesBTS;
  flujosMensuales: FilaMensualBTS[];
  venta: ResultadoVentaBTS;
  kpis: KPIsBTS;
}

// ============================================================================
// Resultados
// ============================================================================

export interface DesgloseCostesCompra {
  precioCompra: number;
  itp: number;
  ajd: number;
  iva: number;
  notaria: number;
  registro: number;
  gestoria: number;
  otros: number;
  reformaInicial: number;
  comisionApertura: number;
  totalImpuestos: number;
  totalGastos: number;
  costeTotalAdquisicion: number; // precio + todos los costes
  importePrestamo: number;
  equidadInicial: number; // capital propio necesario
}

export interface FilaAnual {
  anio: number;
  ingresosBrutos: number;
  ibi: number;
  comunidad: number;
  seguros: number;
  mantenimiento: number;
  gestion: number;
  otrosGastos: number;
  totalOpex: number;
  noi: number; // Net Operating Income (antes de financiación e impuestos)
  interesesPrestamo: number;
  amortizacionPrestamo: number; // principal
  servicioDeuda: number;
  cashFlowAntesImpuestos: number;
  amortizacionFiscal: number; // 3% anual deducible
  baseImponibleAlquiler: number; // antes de reducción
  reduccionAplicada: number;
  baseImponibleReducida: number;
  impuestoRenta: number; // IRPF o IS sobre el alquiler
  cashFlowDespuesImpuestos: number;
  cashFlowAcumulado: number;
  saldoPendientePrestamo: number;
  valorInmuebleEstimado: number;
  dscr: number | null;
}

export interface ResultadoVenta {
  precioVenta: number;
  gastosVenta: number;
  saldoPendientePrestamo: number;
  cancelacionHipoteca: number;
  basePlusvaliaMunicipal: number;
  coeficientePlusvalia: number;
  cuotaPlusvaliaMunicipal: number;
  valorAdquisicionFiscal: number; // precio compra + costes de adquisición capitalizables
  gananciaPatrimonial: number;
  impuestoGananciaPatrimonial: number;
  netoVendedorAntesDeuda: number;
  netoVendedorFinal: number; // lo que recibe el inversor tras cancelar deuda e impuestos
}

export interface KPIs {
  capRateEntrada: number;
  cashOnCashAnio1: number;
  dscrAnio1: number | null;
  dscrPromedio: number | null;
  tirApalancada: number | null;
  tirNoApalancada: number | null;
  multiploEquity: number | null;
  paybackAnios: number | null;
  yieldNetoAnio1: number;
  beneficioNetoTotal: number;
  totalCashFlowsDespuesImpuestos: number;
}

export interface ResultadoUnderwriting {
  costesCompra: DesgloseCostesCompra;
  flujosAnuales: FilaAnual[];
  venta: ResultadoVenta;
  kpis: KPIs;
}
