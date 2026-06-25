const { PDFDocument, rgb, StandardFonts } = require('pdf-lib');

async function generateInvoicePDF(invoice) {
    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage([600, 750]);
    const { width, height } = page.getSize();

    const helveticaFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const helveticaBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

    // Header Title
    page.drawText('INVOICE', {
        x: 50,
        y: height - 60,
        size: 24,
        font: helveticaBold,
        color: rgb(0.1, 0.2, 0.4),
    });

    // Invoice Meta Info
    page.drawText(`Invoice No: ${invoice.invoice_number}`, { x: 50, y: height - 100, size: 12, font: helveticaBold });
    page.drawText(`Due Date: ${new Date(invoice.due_date).toLocaleDateString()}`, { x: 50, y: height - 118, size: 11, font: helveticaFont });
    page.drawText(`Currency: ${invoice.currency}`, { x: 50, y: height - 136, size: 11, font: helveticaFont });

    // Bill To info
    page.drawText('BILL TO:', { x: 350, y: height - 100, size: 11, font: helveticaBold });
    page.drawText(invoice.clients?.name || 'Client', { x: 350, y: height - 118, size: 11, font: helveticaFont });
    page.drawText(invoice.clients?.email || '', { x: 350, y: height - 136, size: 11, font: helveticaFont });

    // Table Headers
    let currentY = height - 200;
    page.drawText('Description', { x: 50, y: currentY, size: 11, font: helveticaBold });
    page.drawText('Qty', { x: 320, y: currentY, size: 11, font: helveticaBold });
    page.drawText('Rate', { x: 400, y: currentY, size: 11, font: helveticaBold });
    page.drawText('Amount', { x: 500, y: currentY, size: 11, font: helveticaBold });

    // Draw Horizontal Separator Line
    page.drawLine({
        start: { x: 50, y: currentY - 8 },
        end: { x: 550, y: currentY - 8 },
        thickness: 1,
        color: rgb(0.8, 0.8, 0.8),
    });

    currentY -= 25;

    // Render Line Items
    if (invoice.items && invoice.items.length > 0) {
        invoice.items.forEach((item) => {
            page.drawText(item.description, { x: 50, y: currentY, size: 10, font: helveticaFont });
            page.drawText(String(item.quantity), { x: 320, y: currentY, size: 10, font: helveticaFont });
            page.drawText(`$${Number(item.rate).toFixed(2)}`, { x: 400, y: currentY, size: 10, font: helveticaFont });
            page.drawText(`$${Number(item.amount).toFixed(2)}`, { x: 500, y: currentY, size: 10, font: helveticaFont });
            currentY -= 20;
        });
    }

    // Draw Separator for Totals
    page.drawLine({
        start: { x: 350, y: currentY },
        end: { x: 550, y: currentY },
        thickness: 1,
        color: rgb(0.8, 0.8, 0.8),
    });

    // Summary Totals
    currentY -= 20;
    page.drawText('Subtotal:', { x: 350, y: currentY, size: 11, font: helveticaFont });
    page.drawText(`$${Number(invoice.subtotal).toFixed(2)}`, { x: 500, y: currentY, size: 11, font: helveticaFont });

    currentY -= 20;
    page.drawText(`Tax (${invoice.tax_rate}%):`, { x: 350, y: currentY, size: 11, font: helveticaFont });
    page.drawText(`$${Number(invoice.tax_amount).toFixed(2)}`, { x: 500, y: currentY, size: 11, font: helveticaFont });

    currentY -= 25;
    page.drawText('Total Due:', { x: 350, y: currentY, size: 13, font: helveticaBold });
    page.drawText(`$${Number(invoice.total).toFixed(2)}`, { x: 500, y: currentY, size: 13, font: helveticaBold, color: rgb(0.1, 0.2, 0.4) });

    // Return raw buffer data back to express route
    const pdfBytes = await pdfDoc.save();
    return Buffer.from(pdfBytes);
}

module.exports = { generateInvoicePDF };