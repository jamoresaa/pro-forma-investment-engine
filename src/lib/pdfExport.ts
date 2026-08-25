import jsPDF from 'jspdf';
import type { EscenarioCompleto, ResultadoUnderwriting } from '../types';
import { formatearMoneda, formatearPct, formatearNumero } from './finance';
import { CCAA_DATA } from '../data/ccaa';

export function exportarPDF(escenario: EscenarioCompleto, resultado: ResultadoUnderwriting) {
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
  addTitle(`Underwriting Inmobiliario: ${escenario.nombre}`);
  addSubtitle(
    `Generado el ${new Date().toLocaleDateString('es-ES')} · ${CCAA_DATA[escenario.inmueble.ccaa]?.nombre ?? ''} · Horizonte: ${escenario.venta.horizonteAnios} años`
  );

  // ---------------- KPIs ----------------
  addSectionHeader('Resumen Ejecutivo (KPIs)');
  addKPIGrid([
    { label: 'TIR Apalancada', value: resultado.kpis.tirApalancada !== null ? formatearPct(resultado.kpis.tirApalancada) : 'N/D' },
    { label: 'TIR No Apalancada', value: resultado.kpis.tirNoApalancada !== null ? formatearPct(resultado.kpis.tirNoApalancada) : 'N/D' },
    { label: 'Múltiplo Equity', value: resultado.kpis.multiploEquity !== null ? `${formatearNumero(resultado.kpis.multiploEquity, 2)}x` : 'N/D' },
    { label: 'Cash-on-Cash (año 1)', value: formatearPct(resultado.kpis.cashOnCashAnio1) },
    { label: 'Cap Rate de entrada', value: formatearPct(resultado.kpis.capRateEntrada) },
    { label: 'DSCR (año 1)', value: resultado.kpis.dscrAnio1 !== null ? formatearNumero(resultado.kpis.dscrAnio1, 2) : 'N/A' },
    { label: 'Payback', value: resultado.kpis.paybackAnios !== null ? `${formatearNumero(resultado.kpis.paybackAnios, 1)} años` : '> horizonte' },
    { label: 'Beneficio neto total', value: formatearMoneda(resultado.kpis.beneficioNetoTotal) },
  ]);

  // ---------------- Costes de adquisición ----------------
  addSectionHeader('Desglose de la Adquisición');
  const c = resultado.costesCompra;
  addRow('Precio de compra', formatearMoneda(c.precioCompra));
  if (escenario.inmueble.tipoInmueble === 'usada') {
    addRow(`ITP (${escenario.inmueble.itpPct}%)`, formatearMoneda(c.itp));
  } else {
    addRow(`IVA (${escenario.inmueble.ivaPct}%)`, formatearMoneda(c.iva));
    addRow(`AJD (${escenario.inmueble.ajdPct}%)`, formatearMoneda(c.ajd));
  }
  addRow('Notaría + Registro + Gestoría', formatearMoneda(c.notaria + c.registro + c.gestoria));
  addRow('Otros gastos + reforma inicial', formatearMoneda(c.otros + c.reformaInicial));
  addRow('Coste total de adquisición', formatearMoneda(c.costeTotalAdquisicion), true);
  addRow('Importe del préstamo', formatearMoneda(c.importePrestamo));
  addRow('Capital propio necesario (Equity)', formatearMoneda(c.equidadInicial), true);

  // ---------------- Venta ----------------
  addSectionHeader(`Venta en el Año ${escenario.venta.horizonteAnios}`);
  const v = resultado.venta;
  addRow('Precio de venta estimado', formatearMoneda(v.precioVenta));
  addRow('Gastos de venta', formatearMoneda(-v.gastosVenta));
  addRow('Plusvalía municipal (IIVTNU)', formatearMoneda(-v.cuotaPlusvaliaMunicipal));
  addRow('Impuesto ganancia patrimonial', formatearMoneda(-v.impuestoGananciaPatrimonial));
  addRow('Cancelación de hipoteca', formatearMoneda(-v.cancelacionHipoteca));
  addRow('Neto final para el inversor', formatearMoneda(v.netoVendedorFinal), true);

  // ---------------- Tabla de flujos ----------------
  addSectionHeader('Flujos de Caja Anuales (después de impuestos)');
  checkPageBreak(20);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(colorMuted);
  const headers = ['Año', 'Ingresos', 'NOI', 'Serv. Deuda', 'Impuesto', 'CF Neto', 'Saldo Deuda'];
  const colXs = [marginX + 8, marginX + 50, marginX + 130, marginX + 210, marginX + 290, marginX + 360, marginX + 430];
  headers.forEach((h, i) => doc.text(h, colXs[i], y));
  y += 5;
  doc.setDrawColor('#cbd5e1');
  doc.line(marginX, y, pageWidth - marginX, y);
  y += 12;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  resultado.flujosAnuales.forEach((f) => {
    checkPageBreak(14);
    doc.setTextColor(colorDark);
    doc.text(String(f.anio), colXs[0], y);
    doc.setTextColor(colorMuted);
    doc.text(formatearMoneda(f.ingresosBrutos, 0), colXs[1], y);
    doc.text(formatearMoneda(f.noi, 0), colXs[2], y);
    doc.text(formatearMoneda(-f.servicioDeuda, 0), colXs[3], y);
    doc.text(formatearMoneda(-f.impuestoRenta, 0), colXs[4], y);
    doc.setTextColor(f.cashFlowDespuesImpuestos >= 0 ? '#059669' : '#dc2626');
    doc.text(formatearMoneda(f.cashFlowDespuesImpuestos, 0), colXs[5], y);
    doc.setTextColor(colorMuted);
    doc.text(formatearMoneda(f.saldoPendientePrestamo, 0), colXs[6], y);
    y += 13;
  });

  // ---------------- Disclaimer ----------------
  checkPageBreak(60);
  y += 20;
  doc.setDrawColor('#e2e8f0');
  doc.line(marginX, y, pageWidth - marginX, y);
  y += 16;
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8);
  doc.setTextColor(colorMuted);
  const disclaimer =
    'Este informe es una herramienta de análisis financiero orientativa y no constituye asesoramiento fiscal, ' +
    'legal ni de inversión. Los tipos impositivos (ITP, AJD, IRPF, IIVTNU) son generales y pueden variar según ' +
    'bonificaciones autonómicas, municipales o circunstancias personales del inversor. Verifique siempre los ' +
    'datos con un asesor fiscal y la normativa vigente en el municipio y comunidad autónoma correspondiente.';
  const lines = doc.splitTextToSize(disclaimer, pageWidth - marginX * 2);
  doc.text(lines, marginX, y);

  doc.save(`Underwriting_${escenario.nombre.replace(/\s+/g, '_')}.pdf`);
}
