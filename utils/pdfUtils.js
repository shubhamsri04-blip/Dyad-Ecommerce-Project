
const PDFDocument = require('pdfkit');

const fs = require('fs');

const path = require('path');

const { PDFParse } = require('pdf-parse');

const { formatMoney } = require('./priceUtils');


async function generateInvoice(
    filePath, customer, products, billing
) {

    fs.mkdirSync(path.dirname(filePath), {
        recursive: true
    });

    return new Promise((resolve, reject) => {

        const doc = new PDFDocument({
            size: 'A4',
            margin: 50
        });

        const stream = fs.createWriteStream(filePath);

        stream.on('finish', () => resolve(filePath));

        stream.on('error', reject);

        doc.on('error', reject);

        doc.pipe(stream);


        // Invoice heading

        doc.fontSize(24)
            .text('SWAG LABS - TEST INVOICE', {
                align: 'center'
            });

        doc.moveDown();

        doc.fontSize(12)
            .text(`Date: ${new Date().toISOString().slice(0, 10)}`);

        doc.text(
            `Customer: ${customer.firstName} ${customer.lastName}`
        );

        doc.text(`Postal Code: ${customer.postalCode}`);

        doc.moveDown();


        // Product details

        doc.fontSize(16).text('Order Details');

        doc.moveDown();

        products.forEach((product, index) => {

            doc.fontSize(12)
                .text(`${index + 1}. ${product.name}`);

            doc.text(`Quantity: ${product.quantity}`);

            doc.text(`Unit Price: ${formatMoney(product.price)}`);

            doc.text(
                `Amount: ${formatMoney(
                    product.price * product.quantity
                )}`
            );

            doc.moveDown();

        });


        // Billing details

        doc.fontSize(16).text('Billing Summary');

        doc.moveDown();

        doc.fontSize(12)
            .text(`Subtotal: ${formatMoney(billing.subtotal)}`);

        doc.text(`Tax: ${formatMoney(billing.tax)}`);

        doc.fontSize(16)
            .text(`Total: ${formatMoney(billing.total)}`);

        doc.moveDown(2);

        doc.fontSize(12)
            .text('Thank you for your order!', {
                align: 'center'
            });

        doc.end();

    });
}



async function readInvoice(filePath) {

    const dataBuffer = fs.readFileSync(filePath);

    const parser = new PDFParse({
        data: new Uint8Array(dataBuffer)
    });

    try {

        const result = await parser.getText();

        return result.text;

    } finally {

        await parser.destroy();

    }
}



module.exports = {
    generateInvoice,
    readInvoice
};
