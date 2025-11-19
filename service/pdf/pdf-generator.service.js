const html_to_pdf = require("html-pdf-node");
const s3 = require("../../config/s3.config");
const fs = require('fs')
const { BACKEND_URL, NODE_ENV, PORT } = require("../../config/env.config");
const { PDF_PRINT_TYPE } = require("../../json/enums.json");
const { mergePDFs } = require("../../helpers/common.helper");
module.exports = {
    pdfGeneratorAndUploader: async ({ html, userId, pdfName = "", base64String, pdfPrintType = PDF_PRINT_TYPE.ORIGINAL }) => {

        try {
            let loadURL = base64String ? `${base64String}` : "data:text/html;base64," + Buffer.from(html).toString("base64");
            let file = { url: loadURL };
            let options = { format: "A4" };
            let url = "";
            await html_to_pdf.generatePdf(file, options).then(async (pdfBuffer) => {
                if (!pdfBuffer) throw Error("Error in buffer PDF data.");

                //* if diractory not exist then create diractory
                if (!fs.existsSync('public/PDFs/Bill')) {
                    await fs.mkdirSync('public/PDFs/Bill', { recursive: true })
                }
                //* store pdf in local
                const outputPath = `public/PDFs/Bill/${pdfName}.pdf`
                await fs.writeFileSync(outputPath, pdfBuffer);

                const pdfPrintNumber = pdfPrintType === PDF_PRINT_TYPE.DUPLICATE ? 2 : pdfPrintType === PDF_PRINT_TYPE.TRIPLICATE ? 3 : 1;
                if (pdfPrintType !== PDF_PRINT_TYPE.ORIGINAL) await mergePDFs(outputPath, pdfPrintNumber)


                // store pdf in s3
                // const document = await PDFDocument.load(pdfBuffer);
                // let savedDocument = await document.save();
                // const params = {
                //     Bucket: process.env.BUCKET,
                //     Key: `Sample-PDFs/${userId}-${Date.now()}.pdf`,
                //     Body: Buffer.from(new Uint8Array(savedDocument)),
                // };

                // let data = await s3.upload(params).promise();
                // if (data) {
                //     url = data.Location;
                // }
            })
            url = `${BACKEND_URL}/static/${pdfName}.pdf`
            return url;

        } catch (error) {
            console.log("Error in PDF Generation - ", error);
            return {
                statusCode: 500,
                message: "Error in PDF Generation",
            }
        }
    },
}