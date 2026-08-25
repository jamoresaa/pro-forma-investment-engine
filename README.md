# 🏠 Underwriting Inmobiliario España

Aplicación web (React + TypeScript + Vite + Tailwind) para realizar un **underwriting fiable de operaciones de compraventa de inmuebles en España**, integrando financiación, operación y **fiscalidad española real** (no un modelo genérico en USD).

## ¿Qué calcula?

1. **Costes de adquisición**: ITP (vivienda usada) o IVA + AJD (obra nueva) según Comunidad Autónoma, notaría, registro, gestoría y reforma inicial.
2. **Financiación**: cuadro de amortización francés o "solo interés", cálculo de capital propio (equity) necesario.
3. **Explotación anual**: ingresos por alquiler (con vacancy y crecimiento), gastos (IBI, comunidad, seguros, mantenimiento, gestión), NOI, servicio de deuda y **DSCR**.
4. **Fiscalidad sobre la renta**:
   - Persona física (IRPF): amortización fiscal del 3% (excluyendo suelo), reducción por arrendamiento de vivienda habitual según los **4 tramos de la Ley 12/2023** (50% / 60% / 70% / 90%), aplicada solo sobre rendimiento neto positivo.
   - Sociedad (Impuesto sobre Sociedades): tipo general 25%, reducida 23% o nueva creación 15%.
5. **Venta / salida**:
   - **Plusvalía municipal (IIVTNU)** por método objetivo, con tabla de coeficientes máximos legales vigente (RD-ley 8/2023).
   - **Ganancia patrimonial**: tramos progresivos de la base del ahorro (19%–30%, IRPF 2025) o tipo de IS.
   - Cancelación de hipoteca y neto final para el inversor.
6. **KPIs**: TIR apalancada y no apalancada, múltiplo sobre equity, Cash-on-Cash, Cap Rate de entrada, DSCR, Payback.
7. **Análisis de sensibilidad**: matriz cruzada de TIR frente a dos variables (apreciación, renta, tipo de interés, precio de compra).
8. **Exportación a PDF** con el informe completo e importación/exportación de escenarios en JSON.

## Stack técnico

- React 19 + TypeScript + Vite
- Tailwind CSS v4
- Recharts (gráficos)
- jsPDF (exportación de informes)
- Motor de cálculo 100% en TypeScript, auditable (`src/lib/engine.ts`, `src/lib/finance.ts`), sin dependencias de backend — todo se ejecuta en el navegador.

## Desarrollo local

```bash
npm install
npm run dev
```

## Build de producción

```bash
npm run build
npm run preview
```

## ⚠️ Aviso legal

Esta herramienta es un **modelo de apoyo a la decisión de inversión** y no constituye asesoramiento fiscal, legal ni financiero. Los tipos de ITP/AJD/IRPF/IIVTNU aplicados son **tipos generales orientativos** vigentes en 2025-2026 y pueden variar según bonificaciones autonómicas, municipales o circunstancias personales del inversor (edad, familia numerosa, discapacidad, zona rural/tensionada, etc.). Verifique siempre los datos con un asesor fiscal antes de tomar decisiones de inversión.

### Fuentes de referencia utilizadas

- Tipos ITP/AJD por Comunidad Autónoma: Idealista, Rankia (2025-2026)
- Tramos IRPF base del ahorro 2025: Agencia Tributaria
- Reducciones por arrendamiento (Ley 12/2023): Manual práctico IRPF AEAT, art. 23.2 LIRPF
- Coeficientes IIVTNU: Real Decreto-ley 8/2023, art. 107.4 TRLHL
