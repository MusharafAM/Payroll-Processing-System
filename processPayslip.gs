// Load configuration from config.gs (not committed to GitHub)
const config = getConfig();

var salaryDetailsFolder = DriveApp.getFolderById(config.folders.details);
var paySlipTemplate = DriveApp.getFileById(config.templates.payslipTemplateId);

function GeneratePaySliptAndSave(data, payslipFolder, formattedDate) {

  const {employeeId, ETF_ID, employeeName, attendance, netWorkHours, baseSalary, lunchIncentive, epfEtf, travelAllowance, bonus, eidBonus, hajBonus, otherAllowance, performanceAlowance, poyaSalary, target, attendanceIncentives, overtimeSalary, netSalary, totalEarnings, hourlyRate, regularTimeHours, regularTimeHoursToShow, leastOverTimeWorkHours, leastOverTimeHourlyRate, leastOverTimeSalary, shiftRecords, epf12, epf3, baseAmount} = data;

  const regularTimeHoursNew = Math.round(regularTimeHours);
  const leastOverTimeWorkHoursNew = Math.round(leastOverTimeWorkHours);

  var rawSalFile = paySlipTemplate.makeCopy(salaryDetailsFolder);
  var rawFile = DocumentApp.openById(rawSalFile.getId());
  var rawFileContent = rawFile.getBody();

  function safeStr(input) {
    if (input === null || input === undefined) {
      return "0";
    }
    return String(input).replace(/\$/g, "\\$");
  }

const logPlaceholder = rawFileContent.findText("log");

if (logPlaceholder) {
  const element = logPlaceholder.getElement();
  const parentParagraph = element.getParent();
  const parentContainer = parentParagraph.getParent();
  const index = parentContainer.getChildIndex(parentParagraph);

  let tableData = [
    ["Date", "Time In", "Time Out", "Total Hours"]
  ];

  if (shiftRecords && Array.isArray(shiftRecords) && shiftRecords.length > 0) {
    shiftRecords.forEach(shift => {
      // ⭐ Handle Date (could be Date object or string)
      let dateStr;
      if (shift.date instanceof Date) {
        dateStr = Utilities.formatDate(shift.date, Session.getScriptTimeZone(), "MM-dd-yyyy");
      } else if (shift.date) {
        dateStr = String(shift.date);
      } else {
        dateStr = "-";  // Show dash if no date
      }
      
      // ⭐ Handle Time In (could be Date object or string)
      let timeInStr;
      if (shift.timeIn instanceof Date) {
        timeInStr = Utilities.formatDate(shift.timeIn, Session.getScriptTimeZone(), "HH:mm");
      } else if (shift.timeIn && shift.timeIn !== "") {
        timeInStr = String(shift.timeIn);
      } else {
        timeInStr = "-";  // Show dash if empty
      }
      
      // ⭐ Handle Time Out (could be Date object or string)
      let timeOutStr;
      if (shift.timeOut instanceof Date) {
        timeOutStr = Utilities.formatDate(shift.timeOut, Session.getScriptTimeZone(), "HH:mm");
      } else if (shift.timeOut && shift.timeOut !== "") {
        timeOutStr = String(shift.timeOut);
      } else {
        timeOutStr = "-";  // Show dash if empty
      }
      
      // ⭐ Handle Total Hours (show whatever is there, even if empty)
      let totalHours;
      if (shift.totalWorkDuration && shift.totalWorkDuration !== "") {
        totalHours = String(shift.totalWorkDuration);
      } else {
        totalHours = "0:00";  // Show 0:00 if empty
      }
      
      // ✅ Add row to table (even if some fields are empty)
      tableData.push([dateStr, timeInStr, timeOutStr, totalHours]);
    });
  } else {
    // Only show this if there are literally NO records at all
    tableData.push(["No shift details", "-", "-", "-"]);
  }

  // Create the table
  const table = rawFileContent.insertTable(index + 1, tableData);

  // Style the header
  const headerRow = table.getRow(0);
  headerRow.editAsText().setBold(true);
  for (let c = 0; c < 4; c++) {
    headerRow.getCell(c).setBackgroundColor("#F3F3F3");
  }

  // Set column widths
  table.setColumnWidth(0, 100);
  table.setColumnWidth(1, 80);
  table.setColumnWidth(2, 80);
  table.setColumnWidth(3, 80);

  // Center align time columns
  for (let r = 1; r < table.getNumRows(); r++) {
    table.getRow(r).getCell(1).getChild(0).asParagraph().setAlignment(DocumentApp.HorizontalAlignment.CENTER);
    table.getRow(r).getCell(2).getChild(0).asParagraph().setAlignment(DocumentApp.HorizontalAlignment.CENTER);
    table.getRow(r).getCell(3).getChild(0).asParagraph().setAlignment(DocumentApp.HorizontalAlignment.CENTER);
  }
  
  // Set border color
  table.setBorderColor("#999999");
  
  // Remove the original "log" placeholder
  parentParagraph.removeFromParent();
}


  rawFileContent.replaceText("IDxxx", safeStr(ETF_ID));
  rawFileContent.replaceText("Namexxx", safeStr(employeeName));
  rawFileContent.replaceText("Daysxxx", safeStr(attendance));
  rawFileContent.replaceText("travelAllowance", safeStr(travelAllowance));
  rawFileContent.replaceText("totalSalary", safeStr(totalEarnings));
  rawFileContent.replaceText("totalsaraly-deductio", safeStr(netSalary));
  rawFileContent.replaceText("otherBonus", safeStr(bonus));
  rawFileContent.replaceText("annual1", safeStr(eidBonus));
  rawFileContent.replaceText("annual2", safeStr(hajBonus));
  rawFileContent.replaceText("poyaAmount", safeStr(poyaSalary));
  rawFileContent.replaceText("target", safeStr(target));
  rawFileContent.replaceText("atdncAll", safeStr(attendanceIncentives));
  rawFileContent.replaceText("epf", safeStr(epfEtf));
  rawFileContent.replaceText("Datexxx", safeStr(formattedDate));
  rawFileContent.replaceText("baseSalary", safeStr(baseAmount));
  rawFileContent.replaceText("lunchIncentive", safeStr(lunchIncentive));
  rawFileContent.replaceText("otherAllowance", safeStr(bonus));
  rawFileContent.replaceText("budget", safeStr(performanceAlowance));
  rawFileContent.replaceText("overTimeSalary", safeStr(leastOverTimeSalary));
  rawFileContent.replaceText("regularHours", safeStr(regularTimeHours));
  rawFileContent.replaceText("leastOverTime", safeStr(leastOverTimeWorkHours));
  rawFileContent.replaceText("hourlyRate", safeStr(hourlyRate));
  rawFileContent.replaceText("hrFirst", safeStr(leastOverTimeHourlyRate));
  rawFileContent.replaceText("epf12", safeStr(epf12));
  rawFileContent.replaceText("etf3", safeStr(epf3));

  rawFile.saveAndClose();
  
  Utilities.sleep(200);
  
  var salSlip = rawFile.getAs(MimeType.PDF)
  salPDF = payslipFolder.createFile(salSlip).setName(employeeName + "-" + formattedDate);
  
  rawSalFile.setTrashed(true);
}
