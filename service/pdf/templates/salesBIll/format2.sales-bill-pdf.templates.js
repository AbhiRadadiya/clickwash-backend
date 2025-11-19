const moment = require('moment');
const { ToWords } = require('to-words');
const DB = require("../../../../models");
const { SETTING_TYPE } = require("../../../../json/enums.json")
module.exports = {
  billInvoiceTemplate: async (data) => {
    let { userId, firmId, dueDays, dueDate, billNo, billDate, totalAmount, discountPer, discountAmt, taxableAmount, totalTaxAmount, SGSTPer, IGSTPer, CGSTPer, SGSTAmount, IGSTAmount, CGSTAmount, finalTotalAmount, roundAmount, remarks, totalQty, challanItems, firmDetails, partyDetails, isZoomAllowed, isSameState, isGSTBill, challanNo } = data
    const { bankAccountDetails, image, watermarkImage, isWatermarkApplied, isLogoApplied } = firmDetails
    const toWords = new ToWords();
    let challanItemsDetails = {
      srNo: '',
      productName: '',
      hsn: '',
      qty: '',
      rate: '',
      totalAmount: '',
      itemType: ''
    }
    let amountInWords = isNaN(Number(roundAmount)) ? 0 :
      toWords.convert(Number(roundAmount), { currency: true, ignoreDecimal: true });

    // firm settings
    const setting = (await DB.settings.findOne({ userId, settingType: SETTING_TYPE.SALES_BILL }))
    return `<!DOCTYPE html>
    <html lang="en">
    
    <head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <title>Document</title>
      <!-- <link rel="stylesheet" href="style.css"> -->
      <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.0.1/dist/css/bootstrap.min.css" rel="stylesheet"
        integrity="sha384-EVSTQN3/azprG1Anm3QDgpJLIm9Nao0Yz1ztcQTwFspd3yD65VohhpuuCOmLASjC" crossorigin="anonymous">
      <style>
        /* table { empty-cells: hide; }
                  th:empty, td:empty { visibility: hidden; }
      
                  td:empty{ display: none; }
                  td:empty { value: remove; } */
        @import url("https://fonts.googleapis.com/css2?family=Source+Sans+3:ital,wght@0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900&display=swap");
        @import url("https://fonts.googleapis.com/css2?family=Noto+Sans+Gujarati:wght@100;200;300;400;500;600;700;800;900&family=Tiro+Devanagari+Hindi:ital@0;1&display=swap");
    
        p {
          line-height: 1.5rem;
        }
    
        /* tbody tr {
          border-bottom: 1px solid;
          border-collapse: collapse;
        } */
    
        .page-header-space {
          margin: 5px;
        }
    
        .page-header {
          margin: 5px;
        }
    
        .page-footer,
        .page-footer-space {
          height: 50px;
        }
    
        .page-footer {
          position: fixed;
          bottom: 5px;
          width: 100%;
        }
    
        .page-header {
          position: fixed;
          width: 100%;
        }
    
        .page {
          page-break-after: always;
        }
    
        .print-mb-3 {
          min-height: 150px;
          margin-bottom: 5px;
          font-size: 15px;
          min-width: 100%;
        }
    
        .identix-company-amnt {
          border: 1px solid #808080;
        }
    
        .identix-pdd-10 {
          padding: 0 10px;
        }
    
        .identix-sub-amnt {
          height: auto;
          display: flex;
          justify-content: space-between;
          padding: 10px;
        }
    
        @page {
          margin: 0px;
          font-family: "Noto Sans Gujarati", sans-serif;
          font-family: "Tiro Devanagari Hindi", serif;
        }
    
        @page {
          @top-center {
            content: counter(page);
          }
        }
    
        @page :first {
    
          /* Styles for the first page */
          @top-center {
            content: element(firstHeader);
          }
        }
    
        @page {
    
          /* Styles for all pages except the first page */
          @top-center {
            content: element(secondHeader);
          }
        }
    
        /* Images */
        div[class="row"] {
          outline: 1px dotted rgba(0, 77, 0, 0.25);
        }
    
        table {
          width: 100%;
        }
    
        .w-50 {
          width: 50%;
        }
    
        p {
          margin: 0;
          font-weight: 400;
          color: #000;
        }
    
        .main-invoice-space p {
          font-weight: 500;
        }
    
        .invoice-fnt-12 {
          font-size: 12px;
          color: #000;
        }
    
        .invoice-padd-10 {
          padding: 10px;
        }
    
        .invoice-fnt-11 {
          font-size: 11px;
        }
    
        .invoice-padd-5 {
          padding: 4px 8px;
        }
    
        .pagebreak {
          break-after: page;
        }
    
        .main-invoice {
          width: 770px;
          margin: 0 auto;
          page-break-after: always;
          page-break-before: always;
          font-family: system-ui;
        }
    
        .main-invoice-space {
          padding: 6px;
          box-shadow: 0px 0px 8px 1px rgba(0, 0, 0, 0.15);
          min-height: 842px;
        }
    
        .main-tax-invoice h2 {
          font-size: 14px;
          text-align: center;
          font-weight: 700;
          margin: 0 0 5px;
        }
    
        .main-details {
          border: 1px solid #000;
          border-bottom: 0;
        }
    
        .main-details h3 {
          margin: 0 0 5px;
        }
    
        .bill-data b {
          display: table;
        }
    
        .bill-data .d-flex {
          /* gap: 100px; */
          justify-content: space-between;
        }
    
        .bill-data .invoice-padd-5 p {
          margin: 2px 0;
        }
    
        .invoice-second-table table,
        .invoice-third-table {
          width: 100%;
          border-collapse: collapse;
        }
    
        .invoice-second-table table thead th {
          font-size: 11px;
          padding: 10px 5px;
          text-align: center;
        }
    
        .invoice-second-table table td {
          border-top: none;
          border-bottom: none;
        }
    
        .invoice-second-table table tfoot td {
          border-bottom: 1px solid #000000;
        }
    
        .invoice-second-table table td:first-child {
          width: 3%;
        }
    
        .invoice-second-table table td:nth-child(2) {
          width: 36%;
        }
    
        .invoice-second-table table td:nth-child(3),
        .invoice-second-table table td:nth-child(4) {
          width: 7%;
        }
    
        .invoice-second-table table td:nth-child(5),
        .invoice-second-table table td:nth-child(6) {
          width: 9%;
        }
    
        .invoice-second-table table td:nth-child(7),
        .invoice-second-table table td:nth-child(8) {
          width: 11%;
        }
    
        .invoice-third-table td:nth-child(3),
        .invoice-third-table td:nth-child(5),
        .invoice-third-table td:nth-child(7) {
          width: 8%;
        }
    
        .invoice-third-table td:nth-child(4),
        .invoice-third-table td:nth-child(6),
        .invoice-third-table td:nth-child(8) {
          width: 12%;
        }
    
        .invoice-third-table td:nth-child(9) {
          width: 10%;
        }
    
        .invoice-third-table table thead th {
          font-size: 11px;
          padding: 10px 5px;
          border-top: 0;
        }
    
        .invoice-second-table table {
          color: #000;
          width: 100%;
        }
    
        .invoice-third-table table {
          border-top: none;
          color: #000;
          width: 100%;
        }
    
        .invoice-second-table table td,
        .invoice-third-table table td {
          font-size: 11px;
          padding: 5px;
          text-align: right;
          border-top: none;
          vertical-align: top;
        }
    
        .invoice-second-table table td div {
          color: #6f6f6f;
          font-size: 9px;
        }
    
        .invoice-second-table table td:nth-child(2) {
          text-align: left;
        }
    
        .invoice-second-table table td:first-child,
        .invoice-second-table table td:nth-child(3) {
          text-align: center;
        }
    
        .invoice-second-table tfoot td,
        .invoice-third-table tfoot td {
          border-top: 1px solid #000;
        }
    
        .main-inner-bank-detail {
          border: 1px solid #000;
          margin: 5px 0;
          display: flex;
          grid-template-columns: repeat(2, 1fr);
        }
    
        .bank-tax-detail {
          border-right: 1px solid #000;
        }
    
        .bank-tax-detail p {
          padding: 1px 0;
        }
    
        .bottom-section {
          display: block;
          float: right;
          text-align: end;
          padding-top: 8px;
          font-size: 12px;
        }
    
        .m-b {
          margin-bottom: 5px;
        }
    
        .qr-section {
          border: 1px solid #000;
          display: flex;
        }
    
        .qr-section-tax {
          border-right: 1px solid #000;
        }
    
        .qr-section-tax-inner {
          padding: 5px 10px;
        }
    
        .qr-section-tax-inner p {
          padding: 1px 0;
        }
    
        .invoice-number.m-b.invoice-fnt-11 {
          display: flex;
          justify-content: space-between;
          border: 1px solid #000;
        }
    
        .terms-conditions {
          border: 1px solid #000;
        }
    
        .small-detail {
          border-bottom: 1px solid #000;
          border-right: 1px solid #000;
        }
    
        .small-detail td {
          display: flex;
          border: none;
          width: 100%;
          max-height: fit-content;
          margin: -1px 0;
        }
    
        .small-detail-main {
          border-right: 1px solid #000;
        }
    
        .small-detail-main td {
          display: flex;
          margin: -1px 0;
          border: none;
          width: 100%;
          align-items: center;
        }
    
        .small-inner-detail {
          text-align: center;
          align-items: center;
        }
    
        .invoice-logo-content {
          display: flex;
        }
    
        tbody th,
        tbody td {
          border: 1px solid #000000;
          border-collapse: collapse;
        }
    
        .invoice-lh-normal {
          line-height: inherit;
        }
    
        .invoice-lh-inherit {
          line-height: inherit;
        }
    
        .inv-border-block-0 {
          border-bottom: 0px;
          border-top: 0px;
        }
    
        .page-footer h6 {
          font-family: "Source Sans 3", sans-serif;
          color: #808080;
        }
    
        .main-invoice-watermark-img img {
          width: 100%;
          object-fit: contain;
        }
    
        .main-invoice-watermark-img {
          position: absolute;
          z-index: -1;
          width: 100%;
          height: 100%;
          top: 0;
          left: 0;
        }
    
        .break-all {
          word-break: break-all;
        }
    
        .conditions table tr td:first-child {
          width: 30%;
        }
    
        .conditions table td {
          font-size: 11px;
          font-weight: 400;
          border: 0px;
        }
    
        .conditions p {
          line-height: 1rem;
        }
    
        .invoice-logo {
          position: relative;
          width: 100px;
          height: 100px;
        }
    
        .invoice-logo img {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          max-height: 100%;
          width: 100%;
        }
    
        .product-image {
          margin-top:15px;
          position: relative;
          width: 200px;
          height: 100px;
        }
    
        .product-image img {
          
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          max-height: 100%;
          width: 100%;
        }
      </style>
    
    
    </head>
    
    <body>
      <div class="printing-temp-img" id="pdfTemp">
        <table id="pdfTable">
          <!-- <thead>
                <tr>
                    <td> -->
          <!--place holder for the fixed-position header-->
          <!-- <div class="page-header-space" style="height: 40px;">
                        </div>
                    </td>
                </tr>
            </thead> -->
    
          <tbody id="pdfTbody">
            <tr style="border-collapse: collapse;">
              <td style="border: 0px;">
                <div class="main-invoice" id="pdfMainInvoice">
                  <div class="main-invoice-space">
                    <div id="pdfMainInvoiceSpace">
                      <div>
                        <div class="main-tax-invoice">
                          <h2 style="margin: 0px;">
                            Tax Invoice</h2>
                        </div>
    
                        <!-- show which invoice is this (original,duplicate or triplicate) -->
                        <div style="display: flex; align-items: center; justify-content: flex-end; width: 100%;">
                          <div style="display: flex; align-items: center; margin: 0 10px;">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                              <g fill="#000">
                                <path
                                  d="M10.33 16.08a.74.74 0 0 1-.53-.22l-3.12-3.11a.75.75 0 0 1 0-1.06.74.74 0 0 1 1.06 0l2.59 2.58 6.09-6.09a.77.77 0 0 1 1.07 0 .75.75 0 0 1 0 1.06l-6.63 6.62a.74.74 0 0 1-.53.22Z">
                                </path>
                                <path
                                  d="M17.68 21.81H6.36a4.13 4.13 0 0 1-4.13-4.13V6.36a4.13 4.13 0 0 1 4.13-4.13h11.32a4.13 4.13 0 0 1 4.13 4.13v11.32a4.13 4.13 0 0 1-4.13 4.13ZM6.36 3.73a2.63 2.63 0 0 0-2.63 2.63v11.32a2.63 2.63 0 0 0 2.63 2.63h11.32a2.63 2.63 0 0 0 2.63-2.63V6.36a2.63 2.63 0 0 0-2.63-2.63H6.36Z">
                                </path>
                              </g>
                            </svg>
                            <p class="invoice-fnt-11" style="padding-left: 10px;">
                              Original
                            </p>
                          </div>
                          <div style="display: flex; align-items: center; margin: 0 10px;">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                              <g fill="#000">
                                <path
                                  d="M17.68 21.81H6.36a4.13 4.13 0 0 1-4.13-4.13V6.36a4.13 4.13 0 0 1 4.13-4.13h11.32a4.13 4.13 0 0 1 4.13 4.13v11.32a4.13 4.13 0 0 1-4.13 4.13ZM6.36 3.73a2.63 2.63 0 0 0-2.63 2.63v11.32a2.63 2.63 0 0 0 2.63 2.63h11.32a2.63 2.63 0 0 0 2.63-2.63V6.36a2.63 2.63 0 0 0-2.63-2.63H6.36Z">
                                </path>
                              </g>
                            </svg>
                            <p class="invoice-fnt-11" style="padding-left: 10px;">
                              Duplicate
                            </p>
                          </div>
                          <div style="display: flex; align-items: center; margin: 0 6px 0 10px;">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                              <g fill="#000">
                                <path
                                  d="M17.68 21.81H6.36a4.13 4.13 0 0 1-4.13-4.13V6.36a4.13 4.13 0 0 1 4.13-4.13h11.32a4.13 4.13 0 0 1 4.13 4.13v11.32a4.13 4.13 0 0 1-4.13 4.13ZM6.36 3.73a2.63 2.63 0 0 0-2.63 2.63v11.32a2.63 2.63 0 0 0 2.63 2.63h11.32a2.63 2.63 0 0 0 2.63-2.63V6.36a2.63 2.63 0 0 0-2.63-2.63H6.36Z">
                                </path>
                              </g>
                            </svg>
                            <p class="invoice-fnt-11" style="padding-left: 10px;">
                              Triplicate
                            </p>
                          </div>
                        </div>
                      </div>
    
                      <div class="invoice-table-setion">
                        <table style="border-collapse: collapse;">
                          <tbody>
                            <tr style="vertical-align: top;">
                              <!-- Firm details -->
                              <td class="invoice-padd-5 w-50" style="border: 1px solid #000000; vertical-align: top;"
                                rowspan="6">
                                <div class="invoice-logo-content" style="align-items: center;">
                                  <div class="invoice-logo">
                                    <img
                                      src="https://radhe-creation-dev.s3.ap-south-1.amazonaws.com/Radhe-Creation/assets/Black+and+White+Minimalist+Professional+Initial+Logo.png"
                                      alt="logo">
                                  </div>
                                  <div style="width: 72%; margin-left: 5px;">
                                    <h3 style="font-size: 14px; margin-bottom: 0px; margin-top: 0px;">
                                      <b>${firmDetails.firmName}</b>
                                    </h3>
                                    ${firmDetails?.address ? `<p class="invoice-fnt-11">Address:${firmDetails?.address}</p>` : ""}
                                    
                                    <!-- <p class="invoice-fnt-11">LUT/Bond No.: LUTDEMO1</p>
                                    <div style="display: flex;">
                                      <p class="invoice-fnt-11" style="margin-right: 15px;">From: DD-MM-YYYY</p>
                                      <p class="invoice-fnt-11">To: DD-MM-YYYY</p>
                                    </div>
                                    <p class="invoice-fnt-11">
                                      Email: nitesh.harkhani@gmail.com
                                    </p> -->
                                    ${firmDetails?.mobileNo ? `<p class="invoice-fnt-11">Mobile: ${firmDetails.mobileNo}</p>` : ""}
                                    ${firmDetails?.GSTNo ? `<b class="invoice-fnt-11">GSTIN:${firmDetails.GSTNo}</b>` : ""}
                                  </div>
                                </div>
                              </td>
                              <!-- Invoice Details -->
                              <td class="invoice-padd-5 invoice-fnt-11" style="vertical-align: middle;">
                                <b>Bill Number:</b> ${billNo}
                              </td>
                              <td class="invoice-padd-5 invoice-fnt-11" style="vertical-align: middle; width: 25%;">
                                <b>Bill Date:</b> ${moment(billDate).format("DD-MM-YYYY")}
                              </td>
                            </tr>
    
                            <tr>
                              <td colspan="3" style="padding: 0px;">
                                <div style="display: flex;">
                                  <div class="invoice-padd-5" style="flex: 1;">
                                    <p class="invoice-fnt-11"><b>Bill to: ${partyDetails.partyName}</b></p>
                                    ${partyDetails?.partyName ? `<p class="invoice-fnt-11">GSTIN: ${partyDetails?.partyName}</p>` : ""}
                                    ${partyDetails?.address ? `<p class="invoice-fnt-11">Address : ${partyDetails.address}</p>` : ""}
                                    ${partyDetails?.mobileNo ? `<p class="invoice-fnt-11">Mobile: ${partyDetails?.mobileNo}</p>` : ""}
                                    ${challanNo ? `<p class="invoice-fnt-11"><b>Challan No:</b> ${challanNo}</p>` : ""}
                                  </div>
                                </div>
                              </td>
                            </tr>
                          </tbody>
                        </table>
    
                        <!-- Product Details -->
                        <table style="border-collapse: collapse;" id="productTable">
                          <thead>
                            <tr style="border-collapse: collapse;page-break-inside: avoid;">
                              <th class="invoice-fnt-11 break-all"
                                style="white-space: nowrap; text-align: center; padding: 5px;">
                                <b>Sr no.</b>
                              </th>
                              <th class="invoice-fnt-11 break-all" style="text-align: center; padding: 5px;">
                                <b>Product/Service</b>
                              </th>

                              <th class="invoice-fnt-11 break-all" style="text-align: center; padding: 5px;">
                                <b>HSN/SAC</b>
                              </th>
    
    
                              <th class="invoice-fnt-11 break-all" style="text-align: center; padding: 5px;">
                                <b>Qty</b>
                              </th>
    
                              <th class="invoice-fnt-11 break-all" style="text-align: center; padding: 5px;">
                                <b>Rate</b>
                              </th>    
    
                              <th class="invoice-fnt-11 break-all" style="text-align: center; padding: 5px;">
                                <b>Total (₹)</b>
                              </th>
                            </tr>
                          </thead>
                          <tbody id="productTableBody">    
                            <!-- Loop of product details -->
                            ${challanItems.length > 0 ?
        challanItems.map((item, index) => {
          return `


          <tr style="border-collapse: collapse;">
    
              <td class="invoice-fnt-11" style="vertical-align: top; text-align: center; padding: 3px 5px;">
                ${index + 1}
              </td>

              <td class="invoice-fnt-11" style="vertical-align: top; padding: 3px 5px; page-break-inside: avoid;">
                <b>${item.productName}</b>
                <div class="product-image">${item?.imageUrl ? ` <img src="${item?.imageUrl}" alt="no image">` : ""}</div >
              </td >

              <td class="invoice-fnt-11" style="text-align: center; vertical-align: top; padding: 3px 5px;">
                ${item.hsnCode || "-"}
              </td>
              
              <td class="invoice-fnt-11"style="text-align: right; vertical-align: top; padding: 3px 5px;">
                ${item.qty}
                <div style="color: #6f6f6f; font-size: 9px;">
                    ${item.unit}
                </div>
              </td>

              <td class="invoice-fnt-11" style="text-align: right; vertical-align: top; padding: 3px 5px;">
                ${item.rate}
              </td>

              <td class="invoice-fnt-11" style="text-align: right; vertical-align: top; padding: 3px 5px;">
                ${item.totalAmount}
              </td>
          </tr >
            `
        }).join('') : ''

      }
    
                            <!-- <tr style="">
                              <td class="inv-border-block-0"></td>
                              <td class="inv-border-block-0"></td>
    
                              <td class="inv-border-block-0"></td>
                              <td class="inv-border-block-0"></td>
    
                              <td class="inv-border-block-0"></td>
                              <td class="inv-border-block-0"></td>
    
    
                              <td class="inv-border-block-0"></td>
                            </tr> -->
    
                            <!-- Row for Sub Total -->
                            <tr
                              style="border-collapse: collapse; page-break-inside: avoid;border-top: 1px solid #000000; height: 25px;">
                              <td></td>
                              <td class="invoice-fnt-11 break-all" style="padding: 5px;">
                                <b>Sub Total</b>
                              </td>
    
                              <td></td>
                              <td class="invoice-fnt-11" style="text-align: right; padding: 5px;">
                                ${totalQty}
                              </td>
    
                              <td></td>
    
                              <td class="invoice-fnt-11" style="text-align: right; padding: 5px;">
                                <b>${totalAmount}</b>
                              </td>
                            </tr>
                          </tbody>
    
                          <tfoot>
    
                            <tr></tr>
                          </tfoot>
                        </table>
    
                        <!-- Calculations -->
                        <table style="border: 1px solid #000000; border-collapse: collapse; border-bottom: 0px;">
                          <!-- <thead>
                            <tr>
                              <th class="invoice-fnt-11 invoice-padd-5" style="text-align: center; border-top: 0px;">GST
                                Rate</th>
                              <th class="invoice-fnt-11 invoice-padd-5" style="text-align: right; border-top: 0px;">Taxable
                                Value</th>
                              <th class="invoice-fnt-11 invoice-padd-5" style="text-align: right; border-top: 0px;">SGST
                              </th>
                              <th class="invoice-fnt-11 invoice-padd-5" style="text-align: right; border-top: 0px;">CGST
                              </th>
                            </tr>
                          </thead> -->
                          <!-- <tr>
                            <td class="invoice-fnt-11 invoice-padd-5" style="text-align: center;">  
                              3%</td>
                              <td class="invoice-fnt-11 invoice-padd-5" style="text-align: right;">
                                75000.00</td>
                                <td class="invoice-fnt-11 invoice-padd-5" style="text-align: right;">
                                  1125.00</td>
                                  <td class="invoice-fnt-11 invoice-padd-5" style="text-align: right;">
                                    1125.00</td>
                                  </tr> -->
                          <tbody>
                          ${discountPer ?
        `<tr>
                              
                              <td class="invoice-fnt-11 invoice-padd-5" style="text-align: right;" colspan="3">
                                <b>Discount Amount(${discountPer}%)</b>
                              </td>

                              <td class="invoice-fnt-11 invoice-padd-5" style="text-align: right;">
                                <b>${discountAmt}</b>
                              </td>
                            
                            </tr>`: ''
      }
    
                          ${isGSTBill ?
        `<tr>
                              <td class="invoice-fnt-11 invoice-padd-5" style="text-align: right;" colspan="3">
                                <b>Taxable Amt</b>
                              </td>
                              <td class="invoice-fnt-11 invoice-padd-5" style="text-align: right;">
                                <b>${taxableAmount}</b>
                              </td>
                            </tr>` : ""
      }
    
      ${isSameState && isGSTBill ?
        `<tr>
                              <td class="invoice-fnt-11 invoice-padd-5" style="text-align: right;" colspan="3">
                                <b>CGST(${CGSTPer}%)</b>
                              </td>
                              <td class="invoice-fnt-11 invoice-padd-5" style="text-align: right;">
                                <b>${CGSTAmount}</b>
                              </td>
                            </tr>
    
                            <tr>
                              <td class="invoice-fnt-11 invoice-padd-5" style="text-align: right;" colspan="3">
                                <b>SGST(${SGSTPer}%)</b>
                              </td>
                              <td class="invoice-fnt-11 invoice-padd-5" style="text-align: right;">
                                <b>${SGSTAmount}</b>
                              </td>
                            </tr>` : ''
      }

                          ${!isSameState && isGSTBill ?
        `<tr>
                              <td class="invoice-fnt-11 invoice-padd-5" style="text-align: right;" colspan="3">
                                <b>IGST(${IGSTPer}%)</b>
                              </td>
                              <td class="invoice-fnt-11 invoice-padd-5" style="text-align: right;">
                                <b>${IGSTAmount}</b>
                              </td>
                              </tr>` : ''
      }
  
                              <tr>
                                <td class="invoice-fnt-11 invoice-padd-5" style="text-align: right;" colspan="3"><b>Net
                                    Amount</b>
                                </td>
                                <td class="invoice-fnt-11 invoice-padd-5" style="text-align: right;">
                                  <b>${finalTotalAmount}</b>
                                </td>
                              </tr>
    
                              <tr>
                                <td class="invoice-fnt-11 invoice-padd-5" style="text-align: right;" colspan="3"><b>
                                Round Amount</b>
                                </td>
                                <td class="invoice-fnt-11 invoice-padd-5" style="text-align: right;">
                                  <b>${roundAmount}</b>
                                </td>
                              </tr>
    
                          </tbody>
                        </table>
    
    
                        <table style="border-collapse: collapse;">
                          <tbody>
                            <tr>
                              <td class="invoice-padd-5" style="border-bottom: 0px solid;">
                                <div style="display: flex; justify-content: space-between;">
                                  <p class="invoice-fnt-11">Amount chargeable (in words)</p>
                                  <p class="invoice-fnt-11">E. &amp; O.E</p>
                                </div>
                                <p class="invoice-fnt-11"><b>${amountInWords}</b></p>
                                </td>
                            </tr>
                          </tbody>
                        </table>
    
                        <table style="border-collapse: collapse;">
                          <tbody>
                            <tr>
                              <td style="border-bottom: 0px; padding: 0px;">
                                <div style="display: flex;">
                                  <div class="invoice-fnt-11 invoice-padd-5 conditions" style="flex: 1; height:45px;">
                                    <p class="invoice-fnt-11">Terms &amp; Conditions:</p>
                                    ${setting.termsAndConditions || ''}
                                    </div>
    
                                  <div style="flex: 1; border-left: 1px solid #000000; ">
                                    <div class="invoice-fnt-11 invoice-padd-5" style="display: flex;">
                                      <p class="invoice-lh-normal" style="white-space: nowrap; margin-right: 2px;">
                                        <b>Remarks:</b>
                                      </p>
                                      <p class="invoice-lh-normal" style="width: 100%;">
                                      ${remarks || ''}
                                      </p>
                                    </div>
                                  </div>
                                </div>
                              </td>
                            </tr>
    
                          </tbody>
                        </table>
    
                        <!-- <table style="border-collapse: collapse;">
                          <tbody>
                            <tr>
                              <td class="invoice-padd-5" style="border-bottom: 0px solid;">
                                <div style="page-break-inside: avoid" class="invoice-fnt-11">
                                  <p class="invoice-fnt-11">Terms &amp; Conditions:</p>
                                  <p>due days 45 <br> as per msme</p>
                                </div>
                              </td>
                            </tr>
                          </tbody>
                        </table> -->
    
                        <!-- Signature -->
                        <table style="border-collapse: collapse; page-break-inside: avoid; border-top: 1px solid #000000;">
                          <tbody>
                            <tr>
                              <td class="invoice-padd-5 invoice-fnt-11" style="vertical-align: top; border-top: 0px;">
                                <b>Bank Details</b>
                                <div>
                                <p>Bank Name : ${bankAccountDetails?.bankName ? bankAccountDetails?.bankName : ''}</p>   
                                <p>Account No : ${bankAccountDetails?.accountNo ? bankAccountDetails?.accountNo : ''}</p>   
                                <p>Account Type : ${bankAccountDetails?.accountType ? bankAccountDetails?.accountType : ''}</p>   
                                <p>IFSC Code : ${bankAccountDetails?.IFSC ? bankAccountDetails?.IFSC : ''}</p>   
                                </div>    
                              </td>
                              <td class="invoice-padd-5" style="text-align: right; border-top: 0px;">
                                <p class="invoice-fnt-11">For, ${firmDetails.firmName}</p>
                                <div style="margin-left: auto; width: 120px; height: 66px;">
                                ${firmDetails.signatureImage ? `
                                <img style="width: 100%; height: 100%;" src="${firmDetails.signatureImage}">
                                ` : ''
      }                                </div>
                                <p class="invoice-fnt-11">Signature</p>
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                </div>
              </td>
            </tr>
          </tbody>
          <tfoot>
            <tr>
              <td>
                <!--place holder for the fixed-position footer-->
                <div class="page-footer-space"></div>
              </td>
            </tr>
          </tfoot>
        </table>
    
    
      </div>
    
    </body>
    <script>
    
      function adjustTableHeight() {
        const element = document.getElementById('pdfMainInvoiceSpace');
    
        // Get the height of the element in pixels
        const heightInPixels = element.offsetHeight;
    
        var table = document.getElementById("productTable");
        var tbody = document.getElementById("productTableBody");
        const tbodyHeight = tbody.offsetHeight
    
        var minHeight = 950; // A4 height in pixels
    
        const heightDifference = minHeight - heightInPixels;
    
    
        if (heightDifference > 0) {
    
          var elementCreateTr = document.createElement('tr');
          elementCreateTr.style = "border-collapse: collapse; height:heightDifference+"px";
    
          elementCreateTr.innerHTML = "
        <td class="inv-border-block-0"></td>
        <><td class="inv-border-block-0"></td><td class="inv-border-block-0"></td><td class="inv-border-block-0"></td><td class="inv-border-block-0"></td><td class="inv-border-block-0"></td><td class="inv-border-block-0"></td></>
    ";
    
          var existingRow = tbody.getElementsByTagName("tr")[tbody.rows.length - 2]; // Get the existing row at index 2
          tbody.insertBefore(elementCreateTr, existingRow.nextSibling);
        }
    
      }
    
      adjustTableHeight()
    
    </script>
    
    </html>`

  },
}