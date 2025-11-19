const { jsPDF } = require('jspdf');
require('jspdf-autotable');
const { BACKEND_URL, NODE_ENV, PORT } = require('../../config/env.config');
const { REPORT_TYPE } = require('../../json/enums.json');
const fs = require('fs');
const moment = require('moment');
// Function to add header and footer
const reportPdfGenerator = async function ({ tableData, pdfName = 'sample-report', reportType, allData, firmName = '', dateRange = '' }) {
    try {
        let reportData = []
        let headRows = []
        let footRows = []
        let reportTypeOnPascalCase = reportType.charAt(0).toUpperCase() + reportType.slice(1)
        if (!reportType) return { statusCode: 500, message: "Report Type is required" }
        if (reportType === REPORT_TYPE.BILL) {
            reportData = tableData.map((item, index) => {
                return [
                    // index + 1,
                    item.billNo,
                    item.billDate,
                    item.partyName,
                    item.partyGSTNo,
                    item.challanNo,
                    item.amount || "-",
                    item.discount || "-",
                    item.taxableAmount || "-",
                    item.SGST,
                    item.CGST,
                    item.IGST,
                    item.billAmount || "-",
                ]

            })
            let { sumOfTaxableAmount, sumOfSGSTAmount, sumOfIGSTAmount, sumOfCGSTAmount, sumOfRoundAmount, sumOfAmount, } = allData
            headRows = ["Bill No", "Bill Date", "Party Name", "Party GST No", "Challan No", "Amount", "Discount (Amt./Per.)", "Taxable Amt", "SGST ", "CGST ", "IGST ", "Round Amt.",]
            footRows = ["Total", "", "", "", "", sumOfAmount, "", sumOfTaxableAmount, sumOfSGSTAmount, sumOfCGSTAmount, sumOfIGSTAmount, sumOfRoundAmount,]
        } else if (reportType === REPORT_TYPE.WITH_OUT_GST) {
            reportData = tableData.map((item, index) => {
                return [
                    // index + 1,
                    item.billNo,
                    item.billDate,
                    item.partyName,
                    // item.partyGSTNo,
                    item.challanNo,
                    item.amount || "-",
                    item.discount || "-",
                    // item.SGST,
                    // item.CGST,
                    // item.IGST,
                    item.billAmount || "-",
                ]

            })
            let { sumOfRoundAmount, sumOfAmount, } = allData
            headRows = ["Bill No", "Bill Date", "Party Name", "Challan No", "Amount", "Discount (Amt./Per.)", "Round Amt.",]
            footRows = ["Total", "", "", "", sumOfAmount, "", sumOfRoundAmount,]
        } else if (reportType === REPORT_TYPE.PAYMENT) {
            reportData = tableData.map((item, index) => {
                return [
                    index + 1,
                    item.billNo,
                    item.billDate,
                    item.partyName,
                    item.billAmount,
                    item.receivedPayment,
                    item.settlementAmount,
                    item.pendingPayment,
                ]

            })
            headRows = ["#", "Bill No", "Bill Date", "Party Name", "Bill Amount", "Received Payment", "Settlement Amount", "Pending Payment",]
            let { totalReceivedPayment, totalPendingPayment, totalBillAmount, totalSettlementAmount } = allData
            footRows = ["Total", "", "", "", totalBillAmount, totalReceivedPayment, totalSettlementAmount, totalPendingPayment,]
        } else if (reportType === REPORT_TYPE.TRANSACTION) {
            reportData = tableData.map((item, index) => {
                return [
                    index + 1,
                    item.partyName,
                    item.billNo,
                    item.date,
                    item.amount,
                    item.settlementAmount,
                    item.paymentMode,
                    item.transactionType,
                    item.notes
                ]
            })
            headRows = ["#", "Party Name", "Bill No", "Date", "Amount", "Settlement Amount", "Payment Mode", "Transaction Type", "Notes"]
            let { sumOfTransactionAmount } = allData
            footRows = ["Total", "", "", "", sumOfTransactionAmount, "", "", "", ""]

        } else if (reportType === REPORT_TYPE.PRODUCT) {
            reportData = tableData.map((item, index) => {
                return [
                    index + 1,
                    item.name,
                    item.partyName,
                    item.hsnCode,
                    item.itemCode,
                    item.unit,
                    item.rate,
                ]
            })
            headRows = ["#", "Product Name", "Party Name", "HSN Code", "Item Code", "Unit", "Rate"]
            // let { sumOfRate } = allData
            // footRows = ["Total", "", "", "", "", sumOfRate,]
        } else if (reportType === REPORT_TYPE.EXPENSE) {
            reportData = tableData.map((item, index) => {
                return [
                    index + 1,
                    item.expenseCategory || "-",
                    item.expenseDate,
                    item.note || "-",
                    item.supplier || "-",
                    item.supplierContactNo || "-",
                    item.expenseItem || "-",
                    item.qty || "-",
                    item.rate || "-",
                    item.amount || "-",
                    item.paymentMode || "-",
                ]
            })

            headRows = ["#", "Category Name", "Date", "Note", "Supplier Name", "Supplier Contact No", "Expense Item Name", "Qty", "Rate", "Amount", "Payment Mode",]
            let { sumOfAmount } = allData
            footRows = ["Total", "", "", "", "", "", "", "", "", sumOfAmount, "",]

        } else if (reportType === REPORT_TYPE.PURCHASE_BILL_WITH_GST) {
            reportData = tableData.map((item, index) => {
                return [
                    // index + 1,
                    item.billNo,
                    item.billDate,
                    item.partyName,
                    item.partyGSTNo,
                    item.amount || "-",
                    item.discount || "-",
                    item.SGSTAmount || "-",
                    item.CGSTAmount || "-",
                    item.IGSTAmount || "-",
                    item.billAmount || "-",
                ]

            })
            let { sumOfTotalTaxAmount, sumOfRoundAmount, sumOfAmount, sumOfCGSTAmount, sumOfDiscount, sumOfIGSTAmount, sumOfSGSTAmount } = allData
            headRows = ["Bill No", "Bill Date", "Party Name", "Party GST No", "Amount", "Discount Amt.", "SGST", "CGST", "IGST", "Round Amt.",]
            footRows = ["Total", "", "", "", sumOfAmount, sumOfDiscount, sumOfSGSTAmount, sumOfCGSTAmount, sumOfIGSTAmount, sumOfRoundAmount,]
        } else if (reportType === REPORT_TYPE.PURCHASE_BILL_WITHOUT_GST) {
            reportData = tableData.map((item, index) => {
                return [
                    // index + 1,
                    item.billNo,
                    item.billDate,
                    item.partyName,
                    // item.partyGSTNo,
                    item.amount || "-",
                    item.discount || "-",
                    // item.SGST,
                    // item.CGST,
                    // item.IGST,
                    item.billAmount || "-",
                ]

            })
            let { sumOfRoundAmount, sumOfAmount, } = allData
            headRows = ["Bill No", "Bill Date", "Party Name", "Amount", "Discount Amt.", "Round Amt.",]
            footRows = ["Total", "", "", sumOfAmount, "", sumOfRoundAmount,]
        } else if (reportType === REPORT_TYPE.ADMIN_SUBSCRIPTION) {
            reportData = tableData.map((item, index) => {
                return [
                    index + 1,
                    item.invoiceNo,
                    moment(item.createdAt).format('DD-MM-YYYY') || "-",
                    item.userDetails?.firmName || "", // firm name
                    item.userDetails?.GSTNo || "", // gst no
                    item.name,
                    item.planAmount, // plan amount
                    item.taxAmount, // tax amount
                    item.finalAmount, // total amount

                ]
            })
            headRows = ["#", "Invoice No", "Date", "Firm Name", "GST No", "Plan Name", "Plan Amount", "Tax Amount", "Total Amount",]
            footRows = ["Total", "", "", "", "", "", "", "", "",]
        }
        //* create pdf object
        let jsPdfObject = reportType === 'bill' ? {
            orientation: 'landscape',
            unit: 'pt',
            format: [842, 595]
        } : { unit: "mm", orientation: 'p', format: 'a4' }

        var doc = new jsPDF(jsPdfObject)

        // Read the custom font file
        const path = require("path")
        var totalPagesExp = '{total_pages_count_string}'
        doc.autoTable({
            head: [headRows],
            body: reportData,
            foot: [footRows],
            margin: { right: 1000 },
            tableWidth: 'auto',

            headStyles: {
                fillColor: [255, 255, 255],
                textColor: [0, 0, 0],
                fontSize: 7,
                lineColor: [0, 0, 0],
                lineWidth: 0.1,
            },
            footStyles: {
                fillColor: [255, 255, 255],
                textColor: [0, 0, 0],
                fontSize: 7,
                lineColor: [0, 0, 0],
                lineWidth: 0.1,
            },
            bodyStyles: {
                lineColor: [0, 0, 0],
                lineWidth: 0.1,
                fontSize: 7,
                // overflow:'ellipsize',
            },

            // Header
            willDrawPage: function (data) {
                doc.setFontSize(15)
                doc.setTextColor(40)
                // set position of header in center of page
                const headerText = (`${reportTypeOnPascalCase} Report of ${firmName} ${dateRange}`).toUpperCase();
                //* set left margin to center of page with header text character length
                const textWidth = doc.getStringUnitWidth(headerText) * doc.internal.getFontSize() / doc.internal.scaleFactor;
                let marginHorizontal = 0
                //* when header text length is more then page width then text align center and break line
                if (textWidth > doc.internal.pageSize.width) {
                    //* set left margin to center of page
                    doc.setFontSize(10)
                    marginHorizontal = (doc.internal.pageSize.width - doc.getStringUnitWidth(headerText) * doc.internal.getFontSize() / doc.internal.scaleFactor) / 2;
                    doc.text(headerText, marginHorizontal, 23)
                }
                else {
                    marginHorizontal = (doc.internal.pageSize.width - textWidth) / 2;
                    doc.text(headerText, marginHorizontal, 23)
                }
            },
            // Footer
            didDrawPage: function (data) {
                var str = 'Page ' + doc.internal.getNumberOfPages()
                // Total page number plugin only available in jspdf v1.0+
                if (typeof doc.putTotalPages === 'function') {
                    str = str + ' of ' + totalPagesExp
                }
                doc.setFontSize(10)

                // jsPDF 1.4+ uses getHeight, <1.4 uses .height
                var pageSize = doc.internal.pageSize
                var pageHeight = pageSize.height ? pageSize.height : pageSize.getHeight()
                doc.text(str, data.settings.margin.left, pageHeight - 10)

                // Add social media icons with links to footer
                const socialMediaIcons = [
                    { icon: `Powered by Bill Saathi`, link: 'https://www.billsaathi.com' },
                ];
                const iconSize = 10;
                const iconSpacing = 10;
                // set x position using page size width to calculate, focus on only landscape widht size & default page size
                let xPos = doc.internal.pageSize.width - (socialMediaIcons.length * ((iconSize * 2) + (iconSpacing * 3)));
                if (reportType === 'bill') {
                    xPos = xPos - 100;
                }
                const yPos = doc.internal.pageSize.height - 10;
                //* set link color to blue with underline
                doc.setTextColor(0, 0, 255);
                doc.setFontSize(10);

                socialMediaIcons.forEach((socialMedia, index) => {
                    doc.textWithLink(socialMedia.icon, xPos, yPos, { url: socialMedia.link });
                    xPos += iconSize + iconSpacing;
                });
            },
            margin: { top: 30 },
        })

        // Total page number plugin only available in jspdf v1.0+
        if (typeof doc.putTotalPages === 'function') {
            doc.putTotalPages(totalPagesExp)
        }
        // doc convert to base64
        // const base64 = doc.output('datauristring');
        //* if diractory not exist then create diractory
        if (!fs.existsSync('public/PDFs/Reports')) {
            await fs.mkdirSync('public/PDFs/Reports', { recursive: true })
        }
        doc.save(`public/PDFs/Reports/${pdfName}.pdf`);
        url = NODE_ENV === 'local' ? `https://58bc-2401-4900-1f3f-ef3-edc8-ab7d-39cd-deb3.ngrok-free.app/static/${pdfName}.pdf` : `${BACKEND_URL}/static/${pdfName}.pdf`;
        return url;
    }
    catch (err) {
        console.log(err.message);
        return {
            statusCode: 500,
            message: "Error in PDF Generation",
        }
    }
};
module.exports = {
    reportPdfGenerator
}