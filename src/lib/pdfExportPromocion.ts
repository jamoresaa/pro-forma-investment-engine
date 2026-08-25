import jsPDF from 'jspdf';
import type { EscenarioPromocion, ResultadoPromocion } from '../types';
import { formatearMoneda, formatearPct, formatearNumero } from './finance';
import { CCAA_DATA } from '../data/ccaa';

export function exportarPDFPromocion(escenario: EscenarioPromocion, resultado: ResultadoPromocion) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const marginX = 40;
  let y = 50;

  const colorPrimary = '#1e3a8a';
  const colorMuted = '#64748b';
  const colorDark = '#0f172a';

  const checkPageBreak = (needed: number) => {
    if (y + needed > 780) {
      doc.addPage();
      y = 50;
    }
  };

  const addTitle = (text: string, size = 18) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(size);
    doc.setTextColor(colorPrimary);
    doc.text(text, marginX, y);
    y += size * 0.9;
  };

  const addSubtitle = (text: string) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(colorMuted);
    doc.text(text, marginX, y);
    y += 20;
  };

  const addSectionHeader = (text: string) => {
    checkPageBreak(30);
    y += 10;
    doc.setFillColor('#eff6ff');
    doc.rect(marginX, y - 12, pageWidth - marginX * 2, 20, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(colorPrimary);
    doc.text(text, marginX + 8, y + 2);
    y += 24;
  };

  const addRow = (label: string, value: string, bold = false) => {
    checkPageBreak(16);
    doc.setFont('helvetica', bold ? 'bold' : 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(bold ? colorDark : colorMuted);
    doc.text(label, marginX + 8, y);
    doc.text(value, pageWidth - marginX - 8, y, { align: 'right' });
    y += 15;
  };

  const addKPIGrid = (items: { label: string; value: string }[]) => {
    checkPageBreak(50);
    const colWidth = (pageWidth - marginX * 2) / 2;
    items.forEach((item, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const x = marginX + col * colWidth;
      const boxY = y + row * 46;
      doc.setDrawColor('#e2e8f0');
      doc.roundedRect(x, boxY, colWidth - 8, 40, 4, 4, 'S');
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(colorMuted);
      doc.text(item.label.toUpperCase(), x + 8, boxY + 14);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(13);
      doc.setTextColor(colorDark);
      doc.text(item.value, x + 8, boxY + 30);
    });
    y += Math.ceil(items.length / 2) * 46 + 10;
  };

  // ---------------- Header ----------------
  addTitle(`Underwriting de Promoción: ${escenario.nombre}`);
  addSubtitle(
    `Generado el ${new Date().toLocaleDateString('es-ES')} · ${CCAA_DATA[escenario.suelo.ccaa]?.nombre ?? ''} · ${
      escenario.suelo.numUnidades
    } unidades · Duración: ${resultado.kpis.duracionTotalMeses} meses`
  );

  // ---------------- KPIs ----------------
  addSectionHeader('Resumen Ejecutivo (KPIs)');
  addKPIGrid([
    { label: 'Margen bruto s/coste', value: formatearPct(resultado.kpis.margenBrutoSobreCoste) },
    { label: 'TIR del proyecto', value: resultado.kpis.tirProyecto !== null ? formatearPct(resultado.kpis.tirProyecto) : 'N/D' },
    { label: 'Beneficio neto total', value: formatearMoneda(resultado.kpis.beneficioNetoTotalProyecto) },
    { label: 'Margen de seguridad', value: formatearPct(resultado.kpis.margenSeguridadPct) },
    { label: 'Precio venta punto equilibrio', value: formatearMoneda(resultado.kpis.precioVentaPuntoEquilibrio) },
    { label: 'Coste por m² construido', value: resultado.kpis.costePorM2Construido !== null ? formatearMoneda(resultado.kpis.costePorM2Construido, 0) : 'N/D' },
  ]);

  // ---------------- Costes ----------------
  addSectionHeader('Desglose de Costes del Proyecto');
  const c = resultado.costes;
  addRow('Coste total del suelo', formatearMoneda(c.costeTotalSuelo));
  addRow('Coste total de construcción', formatearMoneda(c.costeTotalConstruccion));
  addRow('Holding (IBI, seguro obra, otros)', formatearMoneda(c.totalComercializacionHolding));
  addRow('Comisiones + intereses capitalizados', formatearMoneda(c.totalFinanciero));
  addRow('Coste total del proyecto (all-in)', formatearMoneda(c.costeTotalProyectoConFinanciero), true);
  addRow('Préstamo promotor dispuesto', formatearMoneda(c.importePrestamoTotalDispuesto));
  addRow('Capital propio total necesario (Equity)', formatearMoneda(c.equidadTotal), true);

  // ---------------- Venta ----------------
  addSectionHeader(`Venta de la Promoción (mes ${resultado.venta.mesesGeneracion})`);
  const v = resultado.venta;
  addRow('Precio de venta total', formatearMoneda(v.precioVenta));
  addRow('Gastos de venta', formatearMoneda(-v.gastosVenta));
  addRow('Plusvalía municipal (IIVTNU)', formatearMoneda(-v.cuotaPlusvaliaMunicipal));
  addRow('Impuesto sobre el beneficio', formatearMoneda(-v.impuestoSobreGanancia));
  addRow('Cancelación préstamo promotor', formatearMoneda(-v.deudaFinalACancelar));
  addRow('Neto final del proyecto', formatearMoneda(v.netoFinalProyecto), true);

  // ---------------- Estructura de capital ----------------
  addSectionHeader('Estructura de Capital: Sponsor vs. Inversores');
  const cap = resultado.capital;
  checkPageBreak(20);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(colorMuted);
  const headers = ['Concepto', 'Sponsor (GP)', 'Inversores (LP)'];
  const colXs = [marginX + 8, marginX + 250, marginX + 380];
  headers.forEach((h, i) => doc.text(h, colXs[i], y));
  y += 5;
  doc.setDrawColor('#cbd5e1');
  doc.line(marginX, y, pageWidth - marginX, y);
  y += 12;

  const filasWaterfall: [string, number, number][] = [
    ['Equity aportado', cap.equidadSponsor, cap.equidadInversores],
    ['1) Retorno de capital', cap.retornoCapitalSponsor, cap.retornoCapitalInversores],
    ['2) Retorno preferente (pref)', cap.prefPagadoSponsor, cap.prefPagadoInversores],
    ['3) Reparto del remanente (promote)', cap.residualSponsor, cap.residualInversores],
    ['Total distribuido', cap.totalDistribuidoSponsor, cap.totalDistribuidoInversores],
  ];
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  filasWaterfall.forEach(([label, sp, inv], i) => {
    checkPageBreak(14);
    doc.setFont('helvetica', i === filasWaterfall.length - 1 ? 'bold' : 'normal');
    doc.setTextColor(colorDark);
    doc.text(label, colXs[0], y);
    doc.text(formatearMoneda(sp), colXs[1], y);
    doc.text(formatearMoneda(inv), colXs[2], y);
    y += 13;
  });

  y += 10;
  addRow('TIR Sponsor', cap.tirSponsor !== null ? formatearPct(cap.tirSponsor) : 'N/D');
  addRow('TIR Inversores', cap.tirInversores !== null ? formatearPct(cap.tirInversores) : 'N/D');
  addRow('Múltiplo Sponsor', cap.multiploSponsor !== null ? `${formatearNumero(cap.multiploSponsor, 2)}x` : 'N/D');
  addRow('Múltiplo Inversores', cap.multiploInversores !== null ? `${formatearNumero(cap.multiploInversores, 2)}x` : 'N/D');

  // ---------------- Calendario mensual (resumen) ----------------
  addSectionHeader('Calendario Mensual del Préstamo (resumen)');
  checkPageBreak(20);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(colorMuted);
  const headers2 = ['Mes', 'Fase', 'Disposición', 'Intereses', 'Saldo préstamo'];
  const colXs2 = [marginX + 8, marginX + 50, marginX + 150, marginX + 260, marginX + 360];
  headers2.forEach((h, i) => doc.text(h, colXs2[i], y));
  y += 5;
  doc.line(marginX, y, pageWidth - marginX, y);
  y += 12;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  // Para no saturar el PDF, mostramos solo 1 de cada N meses en proyectos largos
  const paso = Math.max(1, Math.ceil(resultado.flujosMensuales.length / 24));
  resultado.flujosMensuales
    .filter((f) => f.mes % paso === 0 || f.mes === resultado.flujosMensuales.length)
    .forEach((f) => {
      checkPageBreak(14);
      doc.setTextColor(colorDark);
      doc.text(String(f.mes), colXs2[0], y);
      doc.setTextColor(colorMuted);
      doc.text(f.fase, colXs2[1], y);
      doc.text(formatearMoneda(f.disposicionMes, 0), colXs2[2], y);
      doc.text(formatearMoneda(f.interesesMes, 0), colXs2[3], y);
      doc.setTextColor(colorDark);
      doc.text(formatearMoneda(f.saldoPrestamo, 0), colXs2[4], y);
      y += 13;
    });

  // ---------------- Disclaimer ----------------
  checkPageBreak(70);
  y += 20;
  doc.setDrawColor('#e2e8f0');
  doc.line(marginX, y, pageWidth - marginX, y);
  y += 16;
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8);
  doc.setTextColor(colorMuted);
  const disclaimer =
    'Este informe es una herramienta de análisis financiero orientativa dirigida a operating partners para el ' +
    'underwriting y presentación a inversores, y no constituye asesoramiento fiscal, legal ni de inversión, ni ' +
    'una oferta de valores. Los tipos impositivos (ITP, AJD, IVA, ICIO, IS, IIVTNU) son generales y pueden variar ' +
    'según bonificaciones autonómicas, municipales o circunstancias del vehículo inversor. La estructura de ' +
    'capital (pref, promote) es una propuesta simplificada sin catch-up; cualquier levantamiento de capital debe ' +
    'formalizarse con asesoramiento legal y fiscal específico y la documentación contractual correspondiente.';
  const lines = doc.splitTextToSize(disclaimer, pageWidth - marginX * 2);
  doc.text(lines, marginX, y);

  doc.save(`Underwriting_Promocion_${escenario.nombre.replace(/\s+/g, '_')}.pdf`);
}
