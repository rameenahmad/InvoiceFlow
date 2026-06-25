const { Resend } = require('resend');
require('dotenv').config();

const resend = new Resend(process.env.RESEND_API_KEY);

async function sendInvoiceEmail({ clientEmail, invoiceNumber, pdfBuffer }) {
    try {
        const data = await resend.emails.send({
            from: 'InvoiceFlow <onboarding@resend.dev>', // Keep onboarding@resend.dev for free plan testing
            to: [clientEmail],
            subject: `New Invoice Issued: ${invoiceNumber}`,
            html: `
        <p>Hello,</p>
        <p>Please find attached your invoice <strong>${invoiceNumber}</strong>.</p>
        <p>Thank you for your business!</p>
        <p>Best regards,<br>InvoiceFlow Team</p>
      `,
            attachments: [
                {
                    filename: `${invoiceNumber}.pdf`,
                    content: pdfBuffer,
                },
            ],
        });
        return data;
    } catch (error) {
        throw new Error(`Email failed to send: ${error.message}`);
    }
}

module.exports = { sendInvoiceEmail };