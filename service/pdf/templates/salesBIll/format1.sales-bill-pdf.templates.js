const moment = require('moment');
const { ToWords } = require('to-words');
const DB = require("../../../../models");
module.exports = {
    billInvoiceTemplate: async (data) => {
        let { userId, firmId, dueDays, dueDate, billNo, billDate, totalAmount, discountPer, discountAmt, taxableAmount, totalTaxAmount, SGSTPer, IGSTPer, CGSTPer, SGSTAmount, IGSTAmount, CGSTAmount, finalTotalAmount, roundAmount, remarks, totalQty, challanItems, challanNo, firmDetails, partyDetails, isZoomAllowed, isSameState, isGSTBill } = data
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
        if (challanItems?.length > 0) {
            for (let i = 0; i < challanItems.length; i++) {
                const element = challanItems[i];
                challanItemsDetails.srNo += `${i + 1}<br />`
                const productName = element.productName && element.itemCode ? `${element.productName} (${element.itemCode})` : element.productName ? element.productName : ''
                challanItemsDetails.productName += `${productName}<br />`;
                challanItemsDetails.hsn += `${element.hsnCode ? element.hsnCode : "-"}<br />`
                challanItemsDetails.qty += `${element.qty ? element.qty && element.unit ? `${element.qty} ${element.unit}` : element.qty : ''}<br />`
                challanItemsDetails.rate += `${element.rate ? element.rate : ''}<br />`
                // let conditinallyTotalAmount = (element.itemType !== ITEM_TYPE.LOSS || element.itemType === '') ? element.totalAmount : `- ${element.totalAmount}`
                challanItemsDetails.totalAmount += `${element.totalAmount ? element.totalAmount : ''}<br />`
                challanItemsDetails.itemType = element.itemType
            }
        }
        let amountInWords = isNaN(Number(roundAmount)) ? 0 :
            toWords.convert(Number(roundAmount), { currency: true, ignoreDecimal: true });

        return `<!DOCTYPE html>
        <html lang="en">
        
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <link rel='stylesheet' href='https://cdn.jsdelivr.net/npm/bootstrap@5.2.3/dist/css/bootstrap.min.css' />
            <link rel="preconnect" href="https://fonts.googleapis.com">
            <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
            <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;600&display=swap" rel="stylesheet">
            <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.2/css/all.min.css" />
            <title>Document</title>
        
            <style>
                body {
                    font-family: 'Poppins', sans-serif;
                    margin: 0;
                    padding: 0;
                    font-size: 12px;
                    height: 100vh;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    -webkit-print-color-adjust: exact;
                    background-color: #F5FAFF;
                }
        
                b {
                    font-weight: 600;
                }
        
                .page {
                    width: 210mm;
                    height: 297mm;
                    margin: 0 auto;
                    padding:25px 25px 65px;
                    box-sizing: border-box;
                    /* Add conditinally zoom propert used by isZoomAllowed*/
                    ${isZoomAllowed ? 'zoom: 0.5;' : ''}
                }
        
                span {
                    display: block;
                }
        
                .invoice-header {
                    text-align: center;
                    color: #fff;
                    background-color: #f2f2f2; 
                    color: black;
                     border-bottom: 1px solid;
                     display: flex;
                     align-items: center;

                }
        
                .invoice {
                    border: 1px solid;
                    background-color: white;
                }
        
                .table tbody {
                    height: 540px;
                }
        
                .invoice-header h1 {
                    margin: 0;
                    padding: 10px 0;
                }
        
                .invoice-details {
                    text-align: start;
                    margin: 8px 0;
                }
        
                .invoice-details p {
                    margin: 0;
                }
        
                .remarks {
                    width: 41.8%;
                    border-right: 1px solid;
                    border-left: 1px solid;
                }
        
                .remarks h6 {
                    height: 39px;
                    border-bottom: 1px solid;
                }
        
                .d-flex-common {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                }
        
                .bill-by-section {
                    border-right: 1px solid;
                    height: 130px;
                }
        
                .bill-to-section {
                    height: 130px;
                    margin-left: 13px;
                }
        
                .bank-details span  {
                    padding: 5px 0;
                }
        
                .all-total-amount .total-inner-element {
                    display: flex;
                    justify-content: space-between;
                    text-align: end;
                    border-right: 1px solid;
                    padding: 0 7px;
                }
        
                .all-total-amount .total-inner-element:last-child {
                    border-bottom: inherit;
                }
        
                .all-total-amount span:last-child {
                    text-align: start;
                    width: 24%;
                }
        
                .all-total-amount .total-inner-element span {
                    padding: 3px 10px;
                }
        
                .all-total-amount .total-inner-element span:first-child {
                    width: 76%;
                }
        
                .table-footer-amount {
                    border: 1px solid;
                }
        
                a {
                    text-decoration: none;
                    color: black;
                }
        
                .table {
                    width: 100%;
                    border-collapse: collapse;
                    margin: 0;
                }
        
                .table th {
                    border-right: 1px solid #000;
                    text-align: center;
                }
        
                thead {
                    border-top: 1px solid;
                    border-bottom: 1px solid;
                    background-color: #f2f2f2;
                }
        
                thead th {
                    padding: 5px 0 !important;
                }
        
                .table thead th:last-child {
                    border-right: none;
                }
        
                .table td {
                    border-left: 1px solid #000;
                    border-bottom: none;
                    text-align: center;
                }
        
                .table td:first-child {
                    width: 60px;
                    border-left: none;
                }
        
                .table tr:first-child td {
                    padding-top: 8px;
                }
        
                .table td:nth-child(3) {
                    width: 81px;
                }
        
                .table td:nth-child(2) {
                    text-align: start;
                    padding: 0 6px;
                }
        
                .table td:nth-child(4) {
                    width: 90px;
                }
        
                .table td:nth-child(5) {
                    width: 90px;
                }
        
                .table td:last-child {
                    width: 113px;
                }
        
                .table tbody tr {
                    height: 25px;
                }
        
                .table td:last-child {
                    border-right: 1px solid #000;
                    border-right: none;
                }
        
                .table tbody tr:last-child {
                    border-top: 1px solid;
                    vertical-align: middle;
                }
        
                .table .table-last-row td:first-child {
                    text-align: right;
                    padding-right: 5px;
                    font-weight: bold;
                }
        
                table .table-last-row td:nth-child(2) {
                    text-align: center;
                }
        
                .table .table-last-row td {
                    background-color: #f2f2f2;
                }
        
        
                .remarks {
                    text-align: left;
                }
        
                .footer {
                    text-align: center;
                }
        
                .table>:not(caption)>*>* {
                    padding: 0;
                }
        
                .invoice-total {
                    border-collapse: collapse;
                    width: 100%;
                }
        
                .invoice-total th,
        
                .invoice-total td {
                    border-top: 1px solid;
                    border-bottom: 1px solid;
                    padding: 8px;
                    text-align: center;
                    border-right: 1px solid;
                }
        
                .invoice-total td:last-child {
                    border-right: none;
                }
        
                .invoice-total th:last-child {
                    border-right: none;
                }
        
                .invoice-total td {
                    width: 100px;
                }
        
                .total-in-words span {
                    font-style: italic;
                    font-weight: 600;
                }
        
                .total-amount-invoice {
                    display: flex;
                    justify-content: space-between;
                    border-bottom: 1px solid;
                    margin-bottom: 1px;
                }
        
                .total-amount-invoice:last-child {
                    border-bottom: none;
                }
        
                .total-amount-invoice span:first-child {
                    width: 65%;
                    padding: 4.5px 10px;
                    text-align: right;
                    border-right: 1px solid;
                }
        
                .total-amount-invoice span:last-child {
                    width: 35%;
                    padding: 4.5px 30px;
                    text-align: start;
                }
        
                .total-amount-invoice:nth-child(even) {
                    background-color: #f2f2f2;
                }
                
                .srno {
                width: 8%;
                border-right: 1px solid;
                float: left;
                font-size: 14px;
                padding: 0;
        
              }
              .itemname {
                width: 41%;
                border-right: 1px solid;
                float: left;
                font-size: 14px;
                padding: 0;
                position: relative;
              }
              .hsn {
                width: 12.5%;
                border-right: 1px solid;
                float: left;
                font-size: 14px;
                padding: 0;
        
              }
              .quantiy {
                width: 12.5%;
                border-right: 1px solid;
                float: left;
                font-size: 14px;
                padding: 0;
        
              }
              .rate {
                width: 12.5%;
                border-right: 1px solid;
                float: left;
                font-size: 14px;
                padding: 0;
        
              }
              .amount {
                width: 13.5%;
                float: left;
                font-size: 14px;
                padding: 0;
        
              }

              .input {
                word-wrap: break-word;
                text-align: center;
                #height: 415px;
                ${!partyDetails.brokerDetails?.brokerName &&
                partyDetails.brokerDetails?.brokerName === ""
                ? (isLogoApplied && image) ? `height: 455px;` : `height: 500px;`
                : isSameState ?
                    (isLogoApplied && image) ? `height: 425px;` : `height: 480px;`
                    : (isLogoApplied && image) ? `height: 465px;` : `height: 510px;`
            }
                width: 100%;
                margin: 0;
                padding: 8px;
                border-bottom: 1px solid;
                line-height: 1.7;
                font-size: 12px;
                float: left;
                position: relative;
              }


              .watermark {
                background-image: url(${isWatermarkApplied ? watermarkImage : ''});
                position: absolute;
                top: 50%;
                left: 52%;
                transform: translate(-50%, -50%) rotate(-45deg);
                opacity: 0.2;
                z-index: 0;
                background-size: contain;
                background-repeat: no-repeat;
                width: 800px;
                height: 200px;
              }

              .challan-no span{
                word-wrap: break-word;
              }

            </style>
        </head>
        
        <body>
            <div class="page">
                <div class="invoice">
                <div class="watermark" ></div>
                    <div class="invoice-header">
                    ${isLogoApplied && image ? `<img src="${image}" alt="logo" style="width: 100px; height: 100px; object-fit: contain;"/>` : ""}
                        <h2 class="mb-0 text-center" style=${isLogoApplied && image ? "width:90%" : "width:100%"}>${firmDetails.firmName}</h2>
                    </div>
                    <div class="invoice-details px-2" style="font-size: 14px;">
                        <div class="d-flex-common">
                            <div>
                                <p style="max-width: 320px;">
                                    ${firmDetails.address ? firmDetails.address : ''} </p>
                                </p>
                            </div>
                            <div>
                                ${firmDetails.mobileNo ? `<p><b>Mobile No :-</b> ${firmDetails.mobileNo}</p>` : ''}
                                <p><b>GST No &nbsp;&nbsp;&nbsp;:-</b>
                                    ${firmDetails.GSTNo ? firmDetails.GSTNo : ''}</p>
                                    ${firmDetails.msmeNo ? `<p><b>MSME No :-</b> ${firmDetails.msmeNo}</p>` : ''}
                                </div>
        
                        </div>
                    </div>
                    <div style="border-top: 1px solid; border-bottom: 1px solid;">
                        <h6 class="text-center mb-0 py-1" style="background-color: #f2f2f2;"><b>${isGSTBill ? 'TAX INVOICE' : 'JOB CHALLAN'}</b></h6>
                    </div>
                    <div class="d-flex w-100">
                        <div class="w-50" style="border-right: 1px solid;">
                            <div class="px-2">
                                <span class="mt-3"><strong>Billed To - </strong> <b>${partyDetails.partyName ? partyDetails.partyName : ''}</b></span>
                                <span style="height:72px;"> <b>Address :-</b>
                                ${partyDetails.address ? partyDetails.address : ''}</span>
                                ${partyDetails.mobileNo ? `<span><b>Mobile No :-</b> ${partyDetails.mobileNo}</span>` : ""}
                                ${isGSTBill ?
                ` <span class="mb-2"><b>GSTIN - </b> ${partyDetails.GSTNo ? partyDetails.GSTNo : ''}</span>  `
                : ""}
                            ${!partyDetails.brokerDetails?.brokerName ?
                `<span class="mb-2"><b>Broker - </b> DIRECT </span>`
                : `<span class="mb-2"><b>Broker - </b> ${partyDetails.brokerDetails?.brokerName ? partyDetails.brokerDetails?.brokerName : ''}</span>`
            }
                    </div>
                        </div>
                        <div class="w-50 mt-3 mx-2">
                            <div class="d-flex-common">
                                <p class="m-0"><b>Bill No :</b> <b>${billNo ? billNo : ''}</b></p>
                                <p class="m-0"><b>Bill Date :</b> ${moment(billDate).format('DD/MM/YYYY')}</p>
                            </div>
                            ${!challanNo.includes("#NONE") ? `<p class="my-1 challan-no"><b>Challan No. :</b> ${challanNo} </p>` : (challanNo.replace("#NONE", "") !== "") ? `<p class="my-1"><b>Challan No. :</b> ${challanNo.replace("#NONE", "")}</p>` : ""}        

                            <!-- toggle display due days and due date on displayDueDetailsInInvoice ===  true -->
                            <p class="m-0"><b>Due Days :</b> ${dueDays ? dueDays : ''}</p>
                            <p class="m-0"><b>Due Date :</b> ${dueDate ? moment(dueDate).format('DD/MM/YYYY') : ''}</p>
                        </div>
                    </div>
                    <div class>
                        <div class="w-100">
                           
                            <div class="row p-0 m-0" style="border-top: 1px solid;">
                                <div class="srno">
                                  <div class="headline" style="padding: 6px; border-bottom: 1px solid;background-color: #f2f2f2; text-align: center;"  >Sr. No</div>
                                  <div class="input">${challanItemsDetails.srNo}</div>
                                  </div>
                        
                                <div class="itemname">
                                  <div class="headline" style="padding: 6px;border-bottom: 1px solid; text-align: center; background-color: #f2f2f2;text-align: center;">Item Name</div>
                                  <!-- loop start from challanItems -->
                                  <div class="input" style="text-align: left">
                                        ${challanItemsDetails.productName}
                                        <span style="position: absolute; bottom: 0; left: 5px"
                                          >Total in Words<br /><b
                                            ><i>${amountInWords.toUpperCase()}</i></b
                                          ></span
                                        >
                                      </div>
                                    </div>
                            
                                    <div class="hsn">
                                      <div class="headline" style="padding: 6px;border-bottom: 1px solid; text-align: center;background-color: #f2f2f2">HSN</div>
                                      <div class="input">${challanItemsDetails.hsn}</div>
                                    </div>
                            
                                    <div class="quantiy">
                                      <div class="headline" style="padding: 6px;border-bottom: 1px solid; text-align: center;background-color: #f2f2f2">Qty</div>
                                      <div class="input">${challanItemsDetails.qty}</div>
                                    </div>
                            
                                    <div class="rate">
                                      <div class="headline" style="padding: 6px;border-bottom: 1px solid; text-align: center;background-color: #f2f2f2">Rate</div>
                                      <div class="input">${challanItemsDetails.rate}</div>
                                    </div>
                            
                                    <div class="amount">
                                      <div class="headline" style="padding: 6px;border-bottom: 1px solid; text-align: center;background-color: #f2f2f2;">Amount</div>
                                      <div class="input">${challanItemsDetails.totalAmount}</div>
                                    </div>
                                  </div>
                                  
                                  
        
                              <div class="d-flex align-items-center">
                                <div
                                  class="headline"
                                  style="
                                    padding: 4px;
                                    width: 468px;
                                    text-align: right;
                                    float: left;
                                    border-right: 1px solid;
                                    background-color: #f2f2f2;
                                  "
                                >
                                  Total
                                </div>
                                <div
                                  class="headline"
                                  style="
                                    padding: 4px;
                                    width: 95px;
                                    text-align: right;
                                    float: left;
                                    border-right: 1px solid;
                                    background-color: #f2f2f2;
                                  "
                                >
                                ${totalQty ? totalQty : 0}
                                </div>
                                <div
                                  class="headline"
                                  style="
                                    padding: 4px;
                                    width: 95px;
                                    text-align: right;
                                    float: left;
                                    border-right: 1px solid;
                                    background-color: #f2f2f2;
                                  "
                                >
                                  &emsp;
                                </div>
                                <div
                                  class="headline"
                                  style="padding: 4px; width: 102px; text-align: right; float: left;background-color: #f2f2f2;"
                                  
                                >
                                ${totalAmount ? totalAmount : 0}
                                </div>
                              </div>
                        </div>
        
                        <div style="border-top: 1px solid;">
                            <div class="d-flex m-0">
                                <div class=" p-0" style="border-right: 1px solid; width: 64%; display: grid; align-content: space-between;">
                                    <div class="px-2">
                                        <span><b>Remarks :</b> ${remarks ? `${remarks}` : ''}</span>
                                    </div>
                                    <div class="px-2" style=" border-top: 1px solid;">
                                        <span><b>Signature :</b> </span>
                                        <!-- Add signatre image here -->
                                        ${firmDetails.signatureImage ? `<img src="${firmDetails.signatureImage}" alt="signature" style="width: 100px; height: 50px; object-fit: contain;"/>` : ''}
                                    </div>
                                    <div class="bank-details">
                                        <span class=" text-center"
                                            style="border-bottom: 1px solid; border-top: 1px solid; background-color: #f2f2f2;margin: 1px; padding: 6px 0;"><b>Bank
                                                Details</b></span>
                                        <div class="d-flex-common px-2">
                                            <div style="border-right: 1px solid;" class="w-50">
                                                <span><b>Bank Name </b>-${bankAccountDetails?.bankName ? bankAccountDetails?.bankName : ''}</span>
                                            </span>
                                                <span><b>A/c Number</b>- ${bankAccountDetails?.accountNo ? bankAccountDetails?.accountNo : ''}</span>
                                            </div>
                                            <div class="px-1 w-50">
                                                <span><b>A/c Type</b>- ${bankAccountDetails?.accountType ? bankAccountDetails?.accountType : ''}</span>
                                                <span><b>IFSC Code</b>- ${bankAccountDetails?.IFSC ? bankAccountDetails?.IFSC : ''}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div class="" style="width: 40%;">
                                    <div class="total-amount-invoice">
                                        <span>Discount (${discountPer}%)</span>
                                        <span>${discountAmt}</span>
                                    </div>
                                    ${isGSTBill ?
                ` <div class="total-amount-invoice">
                                                            <span>Taxable Amount </span>
                                                            <span>${taxableAmount}</span>
                                        </div>`
                : ""
            }   
            ${isGSTBill ?
                `${!(isSameState) ? `<div class="total-amount-invoice">
                                        <span>IGST (${IGSTPer}%)</span>
                                        <span>${IGSTAmount}</span>
                                    </div>`
                    : `<div class="total-amount-invoice">
                                    <span>CGST (${CGSTPer}%)</span>
                                    <span>${CGSTAmount}</span>
                                </div>
                                <div class="total-amount-invoice">
                                    <span>SGST (${SGSTPer}%)</span>
                                    <span>${SGSTAmount}</span>
                                </div>`
                }` : ""}
                ${isGSTBill ?
                `<div class="total-amount-invoice">
                                        <span>Tax Amount</span>
                                        <span>${totalTaxAmount ? totalTaxAmount : 0}</span>
                                    </div>` : ""}
                                    <div class="total-amount-invoice">
                                        <span>Net Amount</span>
                                        <span>${finalTotalAmount ? finalTotalAmount : 0}</span>
                                    </div>
                                    <div class="total-amount-invoice" style="font-weight: bold;">
                                        <span>Round Amount</span>
                                        <span>${roundAmount ? roundAmount : 0}</span>
                                    </div>
                                </div>
        
                            </div>
                        </div>
                    </div>
                </div>
        
            </div>
            </div>
        

        </body>
        
        </html>`

    },

    withOutGSTBillInvoiceTemplate: async (data) => {
        let {
            _id,
            userId,
            firmId,
            partyId,
            dueDate,
            dueDays,
            billNo,
            billDate,
            totalAmount,
            discountPer,
            discountAmt,
            taxableAmount,
            totalTaxAmount,
            SGSTPer,
            IGSTPer,
            CGSTPer,
            SGSTAmount,
            IGSTAmount,
            CGSTAmount,
            finalTotalAmount,
            roundAmount,
            remarks,
            totalQty,
            challanItems,
            challanNo,
            firmDetails,
            partyDetails,
            isZoomAllowed,
            isSameState,
            isGSTBill,
        } = data;
        const { bankAccountDetails, image, watermarkImage, isWatermarkApplied, isLogoApplied } = firmDetails
        const toWords = new ToWords();
        let challanItemsDetails = {
            srNo: "",
            productName: "",
            hsn: "",
            qty: "",
            rate: "",
            totalAmount: "",
            itemType: "",
        };
        if (challanItems?.length > 0) {
            for (let i = 0; i < challanItems.length; i++) {
                const element = challanItems[i];
                challanItemsDetails.srNo += `${i + 1}<br />`;
                const productName = element.productName && element.itemCode ? `${element.productName} (${element.itemCode})` : element.productName ? element.productName : ''
                challanItemsDetails.productName += `${productName}<br />`;
                challanItemsDetails.hsn += `${element.hsnCode ? element.hsnCode : "-"
                    }<br />`;
                challanItemsDetails.qty += `${element.qty ? element.qty + " " + element.unit : ""}<br />`;
                challanItemsDetails.rate += `${element.rate ? element.rate : ""}<br />`;
                // let conditinallyTotalAmount = (element.itemType !== ITEM_TYPE.LOSS || element.itemType === '') ? element.totalAmount : `- ${element.totalAmount}`
                challanItemsDetails.totalAmount += `${element.totalAmount ? element.totalAmount : ""
                    }<br />`;
                challanItemsDetails.itemType = element.itemType;
            }
        }
        let amountInWords = isNaN(Number(roundAmount))
            ? 0
            : toWords.convert(Number(roundAmount), {
                currency: true,
                ignoreDecimal: true,
            });

        return `<!DOCTYPE html>
            <html lang="en">
            
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <link rel='stylesheet' href='https://cdn.jsdelivr.net/npm/bootstrap@5.2.3/dist/css/bootstrap.min.css' />
                <link rel="preconnect" href="https://fonts.googleapis.com">
                <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
                <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;600&display=swap" rel="stylesheet">
                <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.2/css/all.min.css" />
                <title>Document</title>
            
                <style>
                    body {
                        font-family: 'Poppins', sans-serif;
                        margin: 0;
                        padding: 0;
                        font-size: 12px;
                        height: 100vh;
                        display: flex;
                        justify-content: center;
                        align-items: center;
                        -webkit-print-color-adjust: exact;
                        background-color: #F5FAFF;
                    }
            
                    b {
                        font-weight: 600;
                    }
            
                    .page {
                        width: 210mm;
                        height: 297mm;
                        margin: 0 auto;
                        padding:25px 25px 65px;
                        box-sizing: border-box;
                        /* Add conditinally zoom propert used by isZoomAllowed*/
                        ${isZoomAllowed ? "zoom: 0.5;" : ""}
                    }
            
                    span {
                        display: block;
                    }
                    
                    .invoice-header {
                        text-align: center;
                        color: #fff;
                        background-color: #f2f2f2; 
                        color: black;
                         border-bottom: 1px solid;
                         display: flex;
                         align-items: center;
    
                    }
    
            
                    .invoice {
                        border: 1px solid;
                        background-color: white;
                    }
            
                    .table tbody {
                        height: 540px;
                    }
            
                    .invoice-header h1 {
                        margin: 0;
                        padding: 10px 0;
                    }

                    .watermark {
                        background-image: url(${isWatermarkApplied ? watermarkImage : ''});
                        position: absolute;
                        top: 50%;
                        left: 52%;
                        transform: translate(-50%, -50%) rotate(-45deg);
                        opacity: 0.2;
                        z-index: 0;
                        background-size: contain;
                        background-repeat: no-repeat;
                        width: 800px;
                        height: 200px;
                      }
            
                    .invoice-details {
                        text-align: start;
                        margin: 8px 0;
                    }
            
                    .invoice-details p {
                        margin: 0;
                    }
            
                    .d-flex-common {
                        display: flex;
                        justify-content: space-between;
                        align-items: center;
                    }
            
                    .bill-by-section {
                        border-right: 1px solid;
                        height: 130px;
                    }
            
                    .bill-to-section {
                        height: 130px;
                        margin-left: 13px;
                    }
            
                    .bank-details span  {
                        padding: 5px 0;
                    }
            
                    .all-total-amount .total-inner-element {
                        display: flex;
                        justify-content: space-between;
                        text-align: end;
                        border-right: 1px solid;
                        padding: 0 7px;
                    }
            
                    .all-total-amount .total-inner-element:last-child {
                        border-bottom: inherit;
                    }
            
                    .all-total-amount span:last-child {
                        text-align: start;
                        width: 24%;
                    }
            
                    .all-total-amount .total-inner-element span {
                        padding: 3px 10px;
                    }
            
                    .all-total-amount .total-inner-element span:first-child {
                        width: 76%;
                    }
            
                    .table-footer-amount {
                        border: 1px solid;
                    }
            
                    a {
                        text-decoration: none;
                        color: black;
                    }
            
                    .table {
                        width: 100%;
                        border-collapse: collapse;
                        margin: 0;
                    }
            
                    .table th {
                        border-right: 1px solid #000;
                        text-align: center;
                    }
            
                    thead {
                        border-top: 1px solid;
                        border-bottom: 1px solid;
                        background-color: #f2f2f2;
                    }
            
                    thead th {
                        padding: 5px 0 !important;
                    }
            
                    .table thead th:last-child {
                        border-right: none;
                    }
            
                    .table td {
                        border-left: 1px solid #000;
                        border-bottom: none;
                        text-align: center;
                    }
            
                    .table td:first-child {
                        width: 60px;
                        border-left: none;
                    }
            
                    .table tr:first-child td {
                        padding-top: 8px;
                    }
            
                    .table td:nth-child(3) {
                        width: 81px;
                    }
            
                    .table td:nth-child(2) {
                        text-align: start;
                        padding: 0 6px;
                    }
            
                    .table td:nth-child(4) {
                        width: 90px;
                    }
            
                    .table td:nth-child(5) {
                        width: 90px;
                    }
            
                    .table td:last-child {
                        width: 113px;
                    }
            
                    .table tbody tr {
                        height: 25px;
                    }
            
                    .table td:last-child {
                        border-right: 1px solid #000;
                        border-right: none;
                    }
            
                    .table tbody tr:last-child {
                        border-top: 1px solid;
                        vertical-align: middle;
                    }
            
                    .table .table-last-row td:first-child {
                        text-align: right;
                        padding-right: 5px;
                        font-weight: bold;
                    }
            
                    table .table-last-row td:nth-child(2) {
                        text-align: center;
                    }
            
                    .table .table-last-row td {
                        background-color: #f2f2f2;
                    }
            
            
                    .remarks {
                        ${!isGSTBill ? `padding : 20px 0` : `padding : 0`}
                    }
    
                  
            
                    .footer {
                        text-align: center;
                    }
            
                    .table>:not(caption)>*>* {
                        padding: 0;
                    }
            
                    .invoice-total {
                        border-collapse: collapse;
                        width: 100%;
                    }
            
                    .invoice-total th,
            
                    .invoice-total td {
                        border-top: 1px solid;
                        border-bottom: 1px solid;
                        padding: 8px;
                        text-align: center;
                        border-right: 1px solid;
                    }
            
                    .invoice-total td:last-child {
                        border-right: none;
                    }
            
                    .invoice-total th:last-child {
                        border-right: none;
                    }
            
                    .invoice-total td {
                        width: 100px;
                    }
            
                    .total-in-words span {
                        font-style: italic;
                        font-weight: 600;
                    }
            
                    .total-amount-invoice {
                        display: flex;
                        justify-content: space-between;
                        border-bottom: 1px solid;
                        margin-bottom: 1px;
                    }
            
                    .total-amount-invoice:last-child {
                        border-bottom: none;
                    }
            
                    .total-amount-invoice span:first-child {
                        width: 65%;
                        padding: 4.5px 10px;
                        text-align: right;
                        border-right: 1px solid;
                    }
            
                    .total-amount-invoice span:last-child {
                        width: 35%;
                        padding: 4.5px 30px;
                        text-align: start;
                    }
            
                    .total-amount-invoice:nth-child(even) {
                        background-color: #f2f2f2;
                    }
                    .without-gst-signature {
                        margin: 20px 10px 0;
                        vertical-align: middle;
                    }
                    
                    .srno {
                    width: 8%;
                    border-right: 1px solid;
                    float: left;
                    font-size: 14px;
                    padding: 0;
            
                  }
                  .itemname {
                    width: 41%;
                    border-right: 1px solid;
                    float: left;
                    font-size: 14px;
                    padding: 0;
                    position: relative;
                  }
                  .hsn {
                    width: 12.5%;
                    border-right: 1px solid;
                    float: left;
                    font-size: 14px;
                    padding: 0;
            
                  }
                  .quantiy {
                    width: 12.5%;
                    border-right: 1px solid;
                    float: left;
                    font-size: 14px;
                    padding: 0;
            
                  }
                  .rate {
                    width: 12.5%;
                    border-right: 1px solid;
                    float: left;
                    font-size: 14px;
                    padding: 0;
            
                  }
                  .amount {
                    width: 13.5%;
                    float: left;
                    font-size: 14px;
                    padding: 0;
            
                  }

                  .input {
                    word-wrap: break-word;
                    text-align: center;
                    #height: 415px;
                    ${!partyDetails.brokerDetails?.brokerName &&
                partyDetails.brokerDetails?.brokerName === ""
                ? `height: 435px;`
                : `height: 560px;`
            }
                    width: 100%;
                    margin: 0;
                    padding: 8px;
                    border-bottom: 1px solid;
                    line-height: 1.7;
                    font-size: 12px;
                    float: left;
                    position: relative;
                  }
                  .challan-no span{
                    word-wrap: break-word;
                  }
    
                </style>
            </head>
            
            <body>
                <div class="page">
                    <div class="invoice">
                            <div class="watermark" ></div>
                            <div class="invoice-header">
                            ${isLogoApplied && image ? `<img src="${image}" alt="logo" class="my-1" style="width: 10%; height: 45px; object-fit: contain;"/>` : ""}
                            <h2 class="mb-0 text-center" style=${isLogoApplied && image ? "width:90%" : "width:100%"}>${firmDetails.firmName}</h2>            

                            </div>
                        <div class="invoice-details px-2" style="font-size: 14px;">
                            <div class="d-flex-common">
                                <div>
                                    <p style="max-width: 320px;">
                                        ${firmDetails.address
                ? firmDetails.address
                : ""
            } </p>
                                    </p>
                                </div>
                                <div>
                                  ${firmDetails.mobileNo ? `  <p><b>Mobile No :-</b> ${firmDetails.mobileNo
                ? firmDetails.mobileNo
                : ""
                }</p>` : ``}
                <p><b>GST No &nbsp;&nbsp;&nbsp;:-</b>${firmDetails.GSTNo ? firmDetails.GSTNo : ""}</p>
                                    </div>
            
                            </div>
                        </div>
                        <div style="border-top: 1px solid; border-bottom: 1px solid;">
                            <h6 class="text-center mb-0 py-1" style="background-color: #f2f2f2;"><b>${isGSTBill ? "TAX INVOICE" : "JOB CHALLAN"
            }</b></h6>
                        </div>
                        <div class="d-flex w-100">
                            <div class="w-50" style="border-right: 1px solid;">
                                <div class="px-2">
                                    <span class="mt-3"><strong>Billed To - </strong> ${partyDetails.partyName
                ? partyDetails.partyName
                : ""
            }</span>
                                    <span style="height:72px;"> <b>Address :-</b>
                                    ${partyDetails.address
                ? partyDetails.address
                : ""
            }</span>
            ${partyDetails.mobileNo ? `<span><b>Mobile No :-</b> ${partyDetails.mobileNo}</span>` : ""}
                                    ${isGSTBill
                ? ` <span class="mb-2"><b>GSTIN - </b> ${partyDetails.GSTNo
                    ? partyDetails.GSTNo
                    : ""
                }</span>  `
                : ""
            }
                                ${!partyDetails.brokerDetails?.brokerName
                ? `<span class="mb-2"><b>Broker - </b> DIRECT </span>`
                : `<span class="mb-2"><b>Broker - </b> ${partyDetails.brokerDetails?.brokerName
                    ? partyDetails.brokerDetails?.brokerName
                    : ""
                }</span>`
            }
                            </div>
                            </div>
                            <div class="w-50 mt-3 mx-2">
                                <div class="d-flex-common">
                                    <p class="m-0"><b>Bill No :</b> ${billNo ? billNo : ""
            }</p>
                                    <p class="m-0"><b>Bill Date :</b> ${moment(
                billDate
            ).format("DD/MM/YYYY")}</p>
                                </div>
                                ${!challanNo.includes("#NONE") ? `<p class="my-1 challan-no"><b>Challan No. :</b> ${challanNo} </p>` : (challanNo.replace("#NONE", "") !== "") ? `<p class="my-1"><b>Challan No. :</b> ${challanNo.replace("#NONE", "")}</p>` : ""}        
                                <!-- toggle display due days and due date on displayDueDetailsInInvoice ===  true -->
                                <p class="m-0"><b>Due Days :</b> ${dueDays ? dueDays : ''}</p>
                                <p class="m-0"><b>Due Date :</b> ${dueDate ? moment(dueDate).format('DD/MM/YYYY') : ''}</p>    
                            </div>
                        </div>
                        <div class>
                            <div class="w-100">
                               
                                <div class="row p-0 m-0" style="border-top: 1px solid;">
                                    <div class="srno">
                                      <div class="headline" style="padding: 6px; border-bottom: 1px solid;background-color: #f2f2f2; text-align: center;"  >Sr. No</div>
                                      <div class="input">${challanItemsDetails.srNo
            }</div>
                                      </div>
                            
                                    <div class="itemname">
                                      <div class="headline" style="padding: 6px;border-bottom: 1px solid; text-align: center; background-color: #f2f2f2;text-align: center;">Item Name</div>
                                      <!-- loop start from challanItems -->
                                      <div class="input" style="text-align: left">
                                            ${challanItemsDetails.productName}
                                            <span style="position: absolute; bottom: 0; left: 5px"
                                              >Total in Words<br /><b
                                                ><i>${amountInWords.toUpperCase()}</i></b
                                              ></span
                                            >
                                          </div>
                                        </div>
                                
                                        <div class="hsn">
                                          <div class="headline" style="padding: 6px;border-bottom: 1px solid; text-align: center;background-color: #f2f2f2">HSN</div>
                                          <div class="input">${challanItemsDetails.hsn
            }</div>
                                        </div>
                                
                                        <div class="quantiy">
                                          <div class="headline" style="padding: 6px;border-bottom: 1px solid; text-align: center;background-color: #f2f2f2">Qty</div>
                                          <div class="input">${challanItemsDetails.qty
            }</div>
                                        </div>
                                
                                        <div class="rate">
                                          <div class="headline" style="padding: 6px;border-bottom: 1px solid; text-align: center;background-color: #f2f2f2">Rate</div>
                                          <div class="input">${challanItemsDetails.rate
            }</div>
                                        </div>
                                
                                        <div class="amount">
                                          <div class="headline" style="padding: 6px;border-bottom: 1px solid; text-align: center;background-color: #f2f2f2;">Amount</div>
                                          <div class="input">${challanItemsDetails.totalAmount
            }</div>
                                        </div>
                                      </div>
                                      
                                      
            
                                  <div class="d-flex align-items-center">
                                    <div
                                      class="headline"
                                      style="
                                        padding: 4px;
                                        width: 468px;
                                        text-align: right;
                                        float: left;
                                        border-right: 1px solid;
                                        background-color: #f2f2f2;
                                      "
                                    >
                                      Total
                                    </div>
                                    <div
                                      class="headline"
                                      style="
                                        padding: 4px;
                                        width: 95px;
                                        text-align: right;
                                        float: left;
                                        border-right: 1px solid;
                                        background-color: #f2f2f2;
                                      "
                                    >
                                    ${totalQty ? totalQty : 0}
                                    </div>
                                    <div
                                      class="headline"
                                      style="
                                        padding: 4px;
                                        width: 95px;
                                        text-align: right;
                                        float: left;
                                        border-right: 1px solid;
                                        background-color: #f2f2f2;
                                      "
                                    >
                                      &emsp;
                                    </div>
                                    <div
                                      class="headline"
                                      style="padding: 4px; width: 102px; text-align: right; float: left;background-color: #f2f2f2;"
                                      
                                    >
                                    ${totalAmount ? totalAmount : 0}
                                    </div>
                                  </div>
                            </div>
            
                            <div style="border-top: 1px solid;">
                                <div class="d-flex m-0">
                                    <div class=" p-0" style="border-right: 1px solid; width: 64%; display: grid; align-content: space-between;">
                                        <div class="px-2 remarks">
                                            <span><b>Remarks :</b> ${remarks ? `${remarks}` : ""
            }</span>
                                        </div>
                                        ${isGSTBill
                ? `<div class="px-2 signature" style=" border-top: 1px solid;">
                                            <span><b>Signature :</b> </span>
                                            <!-- Add signatre image here -->
                                            ${firmDetails.signatureImage ? `<img src="${firmDetails.signatureImage}" alt="signature" style="width: 100px; height: 50px; object-fit: contain;"/>` : ''}    
                                        </div>`
                : ""
            }
                                        <div class="bank-details">
                                            <span class=" text-center"
                                                style="border-bottom: 1px solid; border-top: 1px solid; background-color: #f2f2f2;margin: 1px; padding: 6px 0;"><b>Bank
                                                    Details</b></span>
                                            <div class="d-flex-common px-2">
                                                <div style="border-right: 1px solid;" class="w-50">
                                                    <span><b>Bank Name </b>-${bankAccountDetails?.bankName
                ? bankAccountDetails?.bankName
                : ""
            }</span>
                                                </span>
                                                    <span><b>A/c Number</b>- ${bankAccountDetails?.accountNo
                ? bankAccountDetails?.accountNo
                : ""
            }</span>
                                                </div>
                                                <div class="px-1 w-50">
                                                    <span><b>A/c Type</b>- ${bankAccountDetails?.accountType
                ? bankAccountDetails?.accountType
                : ""
            }</span>
                                                    <span><b>IFSC Code</b>- ${bankAccountDetails?.IFSC
                ? bankAccountDetails?.IFSC
                : ""
            }</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div class="" style="width: 40%;">
                                        <div class="total-amount-invoice">
                                            <span>Discount (${discountPer}%)</span>
                                            <span>${discountAmt}</span>
                                        </div>
                                        ${isGSTBill
                ? ` <div class="total-amount-invoice">
                                                                <span>Taxable Amount </span>
                                                                <span>${taxableAmount}</span>
                                            </div>`
                : ""
            }   
                ${isGSTBill
                ? `${!isSameState
                    ? `<div class="total-amount-invoice">
                                            <span>IGST (${IGSTPer}%)</span>
                                            <span>${IGSTAmount}</span>
                                        </div>`
                    : `<div class="total-amount-invoice">
                                        <span>CGST (${CGSTPer}%)</span>
                                        <span>${CGSTAmount}</span>
                                    </div>
                                    <div class="total-amount-invoice">
                                        <span>SGST (${SGSTPer}%)</span>
                                        <span>${SGSTAmount}</span>
                                    </div>`
                }`
                : ``
            }
                    ${isGSTBill
                ? `<div class="total-amount-invoice">
                                            <span>Tax Amount</span>
                                            <span>${totalTaxAmount ? totalTaxAmount : 0
                }</span>
                                        </div>`
                : ""
            }
                                        <div class="total-amount-invoice">
                                            <span>Net Amount</span>
                                            <span>${finalTotalAmount
                ? finalTotalAmount
                : 0
            }</span>
                                        </div>
                                        <div class="total-amount-invoice" style="font-weight: bold;">
                                            <span>Round Amount</span>
                                            <span>${roundAmount ? roundAmount : 0
            }</span>
                                        </div>
                                        ${!isGSTBill
                ? `<div class='without-gst-signature' >
                                                  <span><b>Signature :</b></span>
                                                  <!-- Add signatre image here -->
                                                  ${firmDetails.signatureImage ? `<img src="${firmDetails.signatureImage}" alt="signature" style="width: 100px; height: 50px; object-fit: contain;"/>` : ''}          
                                              </div>`
                : ""
            }
                                    </div>
                                </div>

                            </div>
                        </div>
                    </div>
            
                </div>
                </div>
            
    
            </body>
            
            </html>`;
    },
}