import type { EscenarioCompleto, EscenarioBTS, EscenarioPromocion } from '../types';
import { CCAA_DATA, DEFAULT_CCAA } from './ccaa';

export function crearEscenarioPorDefecto(): EscenarioCompleto {
  const ccaa = CCAA_DATA[DEFAULT_CCAA];
  return {
    nombre: 'Piso Madrid Centro',
    inmueble: {
      ccaa: DEFAULT_CCAA,
      tipoInmueble: 'usada',
      precioCompra: 250000,
      valorCatastral: 120000,
      porcentajeSuelo: 40,
      reformaInicial: 8000,
      itpPct: ccaa.itpPct,
      ajdPct: ccaa.ajdPct,
      ivaPct: 10,
      notariaPct: 0.4,
      registroPct: 0.2,
      gestoriaPct: 0.15,
      otrosGastosCompra: 600,
    },
    financiacion: {
      usarFinanciacion: true,
      ltvPct: 70,
      tipoInteresPct: 3.2,
      plazoAnios: 25,
      comisionAperturaPct: 1,
      tipoAmortizacion: 'frances',
    },
    operacion: {
      rentaMensual: 1150,
      ocupacionPct: 95,
      crecimientoRentaPct: 2.5,
      ibiAnual: 550,
      comunidadAnual: 900,
      seguroHogarAnual: 180,
      seguroVidaAnual: 0,
      mantenimientoPct: 5,
      gestionPct: 6,
      otrosGastosAnual: 150,
      crecimientoGastosPct: 2,
    },
    fiscalidad: {
      tipoContribuyente: 'fisica',
      tipoMarginalIRPF: 37,
      tramoReduccionAlquiler: 50,
      tipoIS: 25,
    },
    venta: {
      horizonteAnios: 10,
      metodoValoracionSalida: 'apreciacion',
      apreciacionAnualPct: 3,
      capRateSalidaPct: 5,
      gastosVentaPct: 3,
      cancelacionHipotecaFijo: 0,
      calcularPlusvaliaMunicipal: true,
      tipoGravamenMunicipalPct: 25,
    },
  };
}

/**
 * Escenario de ejemplo para la estrategia "Built to Sell" (comprar - reformar
 * - vender). Piso a reformar en Madrid, obra de 4 meses, comercialización de
 * 3 meses (proyecto total de 7 meses), financiado con préstamo puente.
 */
export function crearEscenarioBTSPorDefecto(): EscenarioBTS {
  const ccaa = CCAA_DATA[DEFAULT_CCAA];
  return {
    nombre: 'Flip Piso Madrid Centro',
    proyecto: {
      ccaa: DEFAULT_CCAA,
      tipoInmueble: 'usada',
      precioCompra: 180000,
      valorCatastral: 95000,
      porcentajeSuelo: 40,
      superficieM2: 75,
      itpPct: ccaa.itpPct,
      ajdPct: ccaa.ajdPct,
      ivaPct: 10,
      notariaPct: 0.4,
      registroPct: 0.2,
      gestoriaPct: 0.15,
      otrosGastosCompra: 600,
    },
    reforma: {
      duracionObraMeses: 4,
      partidas: [
        { id: 'cocina', concepto: 'Cocina', importe: 8000 },
        { id: 'banos', concepto: 'Baños', importe: 6000 },
        { id: 'suelos', concepto: 'Suelos y pintura', importe: 7000 },
        { id: 'instalaciones', concepto: 'Electricidad y fontanería', importe: 6000 },
        { id: 'carpinteria', concepto: 'Carpintería interior/exterior', importe: 4000 },
      ],
      contingenciaPct: 10,
      licenciasYProyecto: 1500,
    },
    financiacion: {
      usarFinanciacion: true,
      ltvCompraPct: 70,
      financiarReforma: true,
      ltcReformaPct: 80,
      tipoInteresPct: 9,
      comisionAperturaPct: 1.5,
      mesesCarencia: 7,
    },
    holding: {
      mesesComercializacion: 3,
      ibiAnual: 420,
      comunidadAnual: 720,
      seguroHogarAnual: 150,
      suministrosMensual: 60,
      otrosGastosMensual: 40,
    },
    venta: {
      precioVentaObjetivo: 260000,
      gastosVentaPct: 4,
      calcularPlusvaliaMunicipal: true,
      tipoGravamenMunicipalPct: 25,
    },
    fiscalidad: {
      regimen: 'particular_ocasional',
      tipoMarginalIRPF: 37,
      tipoIS: 25,
      cuotaAutonomosMensual: 294,
    },
  };
}

/**
 * Escenario de ejemplo para "Comprar Solar y Promover": promoción de 6
 * viviendas en un solar en Madrid, financiada con préstamo promotor (interés
 * capitalizado), estructura de capital 20% Sponsor / 80% Inversores, pref
 * 8% anual y promote del 20% sobre el exceso — términos estándar de mercado
 * para capital raising de un operating partner.
 */
export function crearEscenarioPromocionPorDefecto(): EscenarioPromocion {
  const ccaa = CCAA_DATA[DEFAULT_CCAA];
  return {
    nombre: 'Promoción 6 viviendas Madrid',
    suelo: {
      ccaa: DEFAULT_CCAA,
      origenSuelo: 'particular',
      precioCompraSuelo: 350000,
      valorCatastralSuelo: 180000,
      superficieSueloM2: 400,
      edificabilidadM2: 720,
      numUnidades: 6,
      itpPct: ccaa.itpPct,
      ajdPct: ccaa.ajdPct,
      ivaPct: 21,
      notariaPct: 0.3,
      registroPct: 0.15,
      gestoriaPct: 0.1,
      otrosGastosCompra: 4500,
    },
    construccion: {
      mesesLicencia: 6,
      mesesConstruccion: 14,
      partidas: [
        { id: 'cimentacion', concepto: 'Movimiento de tierras y cimentación', importe: 90000 },
        { id: 'estructura', concepto: 'Estructura', importe: 140000 },
        { id: 'cerramientos', concepto: 'Cerramientos y cubierta', importe: 95000 },
        { id: 'instalaciones', concepto: 'Instalaciones (fontanería, electricidad, climatización)', importe: 130000 },
        { id: 'acabados', concepto: 'Acabados y carpintería', importe: 150000 },
        { id: 'urbanizacion', concepto: 'Urbanización y zonas comunes', importe: 35000 },
      ],
      honorariosTecnicosPct: 8,
      icioPct: 4,
      tasasLicencia: 12000,
      contingenciaPct: 8,
    },
    financiacion: {
      usarFinanciacion: true,
      ltvSueloPct: 60,
      ltcConstruccionPct: 70,
      tipoInteresPct: 8,
      comisionAperturaPct: 1.5,
      comisionNoDispuestoPct: 0.5,
    },
    comercializacion: {
      mesesComercializacion: 6,
      ibiAnualSuelo: 1400,
      seguroObraAnual: 3600,
      otrosGastosMensual: 150,
    },
    venta: {
      precioVentaTotal: 1620000,
      ivaRepercutidoPct: 10,
      gastosVentaPct: 4,
      calcularPlusvaliaMunicipal: true,
      tipoGravamenMunicipalPct: 25,
    },
    fiscalidad: {
      regimen: 'sociedad',
      tipoIS: 25,
      tipoMarginalIRPF: 37,
      cuotaAutonomosMensual: 294,
    },
    capital: {
      pctEquitySponsor: 20,
      prefReturnAnualPct: 8,
      promoteSponsorPct: 20,
    },
  };
}
