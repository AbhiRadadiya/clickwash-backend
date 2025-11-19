const html_to_pdf = require("html-pdf-node");
const { PDFDocument } = require("pdf-lib");
const s3 = require("../../config/s3.config");
const fs = require("fs");
const { uploadS3 } = require("../../helpers/uploadS3.helper");
module.exports = {
    invoiceGeneratorAndUploader: async ({ html, userId, pdfName = "", base64String }) => {

        try {
            let loadURL = base64String ? `${base64String}` : "data:text/html;base64," + Buffer.from(html).toString("base64");
            let file = { url: loadURL };
            let options = { format: "A4" };
            let url = "";
            await html_to_pdf.generatePdf(file, options).then(async (pdfBuffer) => {
                if (!pdfBuffer) throw Error("Error in buffer PDF data.");

                // store pdf in s3
                const document = await PDFDocument.load(pdfBuffer);
                let savedDocument = await document.save();
                let key = `invoice/${process.env.NODE_ENV}-${userId}-${Date.now()}.pdf`;
                const data = await uploadS3({ file: savedDocument, body: Buffer.from(new Uint8Array(savedDocument)), fileName: key })

                if (data && data.Location) {
                    url = data.Location;
                } else {
                    throw Error("Error in PDF Upload");
                }
            });
            return url
        } catch (error) {
            console.log("Error in PDF Generation - ", error);
            return {
                statusCode: 500,
                message: "Error in PDF Generation",
            }
        }
    },
}