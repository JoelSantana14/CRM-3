/**
 * OTS Master CRM - Robust Multi-Page Print & PDF Engine
 * Solves viewport clipping, nested overflow-y-auto truncation, and multi-page repetition.
 */

export interface PrintOptions {
  title?: string;
  landscape?: boolean;
  styles?: string[];
  customCss?: string;
}

/**
 * Direct print using a dedicated, clean print iframe window to completely isolate
 * the printed content from React SPA layout containers (overflow-hidden, h-screen, fixed inset-0).
 */
export const printElement = (element: HTMLElement | null, options: PrintOptions = {}) => {
  if (!element) return;

  const title = options.title || 'Relatório OTS Master CRM';
  
  // Clone element to avoid modifying live DOM
  const clone = element.cloneNode(true) as HTMLElement;

  // Remove any interactive or no-print buttons from the clone
  const noPrints = clone.querySelectorAll('.no-print, button, input[type="button"], input[type="submit"]');
  noPrints.forEach((el) => el.remove());

  // Remove max-heights and overflow restrictions from cloned sub-elements
  const scrollables = clone.querySelectorAll('[class*="max-h-"], [class*="overflow-"]');
  scrollables.forEach((el) => {
    const htmlEl = el as HTMLElement;
    htmlEl.style.maxHeight = 'none';
    htmlEl.style.overflow = 'visible';
    htmlEl.style.height = 'auto';
  });

  // Create isolated print frame
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  iframe.style.visibility = 'hidden';
  document.body.appendChild(iframe);

  const doc = iframe.contentWindow?.document;
  if (!doc) {
    window.print();
    return;
  }

  // Get current stylesheet links and styles
  const styleTags: string[] = [];
  document.querySelectorAll('link[rel="stylesheet"], style').forEach((node) => {
    styleTags.push(node.outerHTML);
  });

  const printCss = `
    @page {
      margin: 12mm 10mm;
      size: ${options.landscape ? 'A4 landscape' : 'A4 portrait'};
    }
    *, *::before, *::after {
      box-sizing: border-box !important;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
      color-adjust: exact !important;
    }
    html, body {
      margin: 0 !important;
      padding: 0 !important;
      background: #ffffff !important;
      color: #0f172a !important;
      font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif !important;
      font-size: 11pt !important;
      line-height: 1.4 !important;
      width: 100% !important;
      height: auto !important;
      min-height: 100% !important;
      overflow: visible !important;
    }
    .print-container {
      width: 100% !important;
      max-width: 100% !important;
      margin: 0 !important;
      padding: 0 !important;
      overflow: visible !important;
    }
    table {
      width: 100% !important;
      border-collapse: collapse !important;
      page-break-inside: auto !important;
    }
    tr {
      page-break-inside: avoid !important;
      break-inside: avoid !important;
    }
    thead {
      display: table-header-group !important;
    }
    tfoot {
      display: table-footer-group !important;
    }
    th, td {
      padding: 6px 8px !important;
      border-color: #cbd5e1 !important;
    }
    .page-break-inside-avoid, .avoid-break, .signature-box, .print-card {
      page-break-inside: avoid !important;
      break-inside: avoid !important;
    }
    .page-break-after-always {
      page-break-after: always !important;
      break-after: always !important;
    }
    [class*="max-h-"], [class*="overflow-"] {
      max-height: none !important;
      overflow: visible !important;
      height: auto !important;
    }
    ${options.customCss || ''}
  `;

  doc.open();
  doc.write(`
    <!DOCTYPE html>
    <html lang="pt-BR">
      <head>
        <meta charset="utf-8" />
        <title>${title}</title>
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        ${styleTags.join('\n')}
        <style>${printCss}</style>
      </head>
      <body>
        <div class="print-container">
          ${clone.innerHTML}
        </div>
      </body>
    </html>
  `);
  doc.close();

  // Trigger print once styles are loaded
  setTimeout(() => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } catch (e) {
      console.warn('Iframe print error, falling back to window.print', e);
      window.print();
    } finally {
      setTimeout(() => {
        iframe.remove();
      }, 2000);
    }
  }, 450);
};
