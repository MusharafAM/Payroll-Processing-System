// Load configuration from config.gs (not committed to GitHub)
const config = getConfig();

const inputForm = FormApp.openById(config.form.inputFormId);
const destinationFolder = DriveApp.getFolderById(config.folders.analysed);

function getConvertedGSheet() {
  var formResponses = inputForm.getResponses();

  let lastFormResponse = formResponses[formResponses.length - 1]

  var fileId = lastFormResponse.getItemResponses()[0]
  const filePath = fileId.getResponse()[0]

  var isGeneratePayslipResponse = lastFormResponse.getItemResponses()[1]
  
  var isGeneratePayslip = isGeneratePayslipResponse.getResponse()

  isGeneratePayslip = isGeneratePayslip === "Yes" ? true : false

  const uploadedFile = DriveApp.getFileById(filePath)
  console.log(uploadedFile.getName())

  const convertedGSheetFileId = convertExcelToSheetsAndSaveFile(uploadedFile)

  return {
    gSheetFileId: convertedGSheetFileId,
    inputFileName: uploadedFile.getName(),
    isGeneratePayslip: isGeneratePayslip
  }
}

function convertExcelToSheetsAndSaveFile(excelFile) {
  const config = getConfig();
  let folder = DriveApp.getFolderById(config.folders.analysed);

  let blob = excelFile.getBlob();

  let resource = {
    title: "[Google Sheets] " + excelFile.getName(),
    mimeType: MimeType.GOOGLE_SHEETS,
    parents: [{id: folder.getId()}]
  };

  let spreadsheet = Drive.Files.insert(resource, blob);

  return spreadsheet.id;
}

function getPayPeriod(rawFileName) {

  const [title, start, end] = rawFileName.split("-")

  const startDate = parseDate(start)
  const endDate = parseDate(end)

  let month = startDate.toLocaleString('en-US', { month: 'long'})

  return `${startDate.getFullYear()} ${month}`
}

function parseDate(date) {
  const year = date.slice(0, 4)
  const month = date.slice(4, 6)
  const day = date.slice(6, 8)

  return new Date(year, parseInt(month) - 1, day)
}
