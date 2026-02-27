// Load configuration from config.gs (not committed to GitHub)
const config = getConfig();

const inputExcelDestination = DriveApp.getFolderById(config.folders.inputExcel);
var detailsFolder = DriveApp.getFolderById(config.folders.details);
var analysedFolder = DriveApp.getFolderById(config.folders.analysed);

const employeeDataGSheet = SpreadsheetApp.openById(config.sheets.employeeDataSheetId);

let activeSheet;
let allSheetData;
let employeeDataCache;

const INITIAL_ROWS = 1;
const HEADER_ROWS = 4;
const END_ROWS = 1;

function main() {
  const startTime = new Date().getTime();

  const { gSheetFileId, inputFileName, isGeneratePayslip } = getConvertedGSheet()
  
  // ⭐ PAYSLIP GENERATION OVERRIDE - Set to true to always generate payslips
  const FORCE_GENERATE_PAYSLIPS = true; // Change to false to use form response
  const isGeneratePayslipOverride = FORCE_GENERATE_PAYSLIPS ? true : isGeneratePayslip;
  
  console.log(`Form says generate payslips: ${isGeneratePayslip}`);
  console.log(`Override enabled: ${FORCE_GENERATE_PAYSLIPS}`);
  console.log(`Will generate payslips: ${isGeneratePayslipOverride}`);

  const payPeriod = getPayPeriod(inputFileName)

  let outFolder = detailsFolder.createFolder(`Payslips of ${payPeriod} Generated At ${new Date().toLocaleString()}`);

  const spreadSheet = SpreadsheetApp.openById(gSheetFileId)

  activeSheet = spreadSheet.getSheetByName('Employee Timecard');

  spreadSheet.insertSheet('Analysed')

  const analysisSheet = spreadSheet.getSheetByName('Analysed');

  const requiredColumns = 41;
  const currentColumns = analysisSheet.getMaxColumns();

  if (currentColumns < requiredColumns) {
    analysisSheet.insertColumnsAfter(currentColumns, requiredColumns - currentColumns);
  }

  function mergeAndAlign(range, horizontalAlign = "center", verticalAlign = "middle", isVertical = false, value = "") {
    let mergedRange = analysisSheet.getRange(range);
    
    if (isVertical) {
      mergedRange.mergeVertically();
    } else {
      mergedRange.merge();
    }
    
    mergedRange.setHorizontalAlignment(horizontalAlign);
    if (verticalAlign) mergedRange.setVerticalAlignment(verticalAlign);
    if (value) mergedRange.setValue(value);
    
    return mergedRange;
  }

  mergeAndAlign("A1:G1", "center", "middle", false, "Main Gross Salary");

  const ranges = {
    "A2:A3": "Employee No",
    "B2:B3": "Name",
    "C2:C3": "Position",
    "D2:D3": "TotalWorkHours(Finger)",
    "E2:E3": "BreakHours",
    "F2:F3": "LunchIncentiveHours",
    "G2:G3": "TotalWorkingHours",
    "H2:H3": "RegularWorkHours",
    "I2:I3": "OT Hours",
    "J2:J3": "Attendance",
    "K2:K3": "HourlyRate",
    "L2:L3": "Basic Salary",
    "M2:M3": "Lunch Incentive",
    "N2:N3": "Performance Allowances",
    "O2:O3": "Transport Allowances",
    "P2:P3": "Annual Bonus1",
    "Q2:Q3": "Annual Bonus2",
    "R2:R3": "Other Bonus",
    "S2:S3": "PoyaBonus",
    "T2:T3": "Target",
    "U2:U3": "AttendanceIncentives",
    "V2:X2": "Over Time",
    "V3:X3": [["Hour", "Hourly Rate", "Amount"]],
    "Y2:Y3": "Gross Salary",
    "Z1:Z1": "Deduction",
    "Z2:Z3": "Salary Advance",
    "AA2:AA3": "EPF",
    "AB2:AB3": "Loan",
    "AC2:AC3": "Total Deduction",
    "AD1:AD3": "Net Salary",
    "AE1:AG2": "Employer Contribution",
    "AE3:AF3": [["EPF 8%", "EPF 12%"]],
    "AG3": "ETF 3%"
  };

  for (const range in ranges) {
    if (typeof ranges[range] === 'string')
      analysisSheet.getRange(range).merge().setValue(ranges[range]).setHorizontalAlignment('center').setVerticalAlignment('middle');
    else
      analysisSheet.getRange(range).setValues(ranges[range])
  }

  const totalRows = activeSheet.getLastRow()

  console.log("Reading all sheet data...");
  allSheetData = activeSheet.getRange(1, 1, totalRows, 6).getValues();
  
  console.log("Caching employee data...");
  employeeDataCache = cacheEmployeeData();

  let currentRow = INITIAL_ROWS + 1
  const employeeDataToWrite = [];
  const payslipQueue = [];

  console.log("Processing employees...");
  
  while (currentRow <= totalRows) {
    const startRow = currentRow;

    let dayVal = allSheetData[currentRow - 1][0];

    while (dayVal !== 'Total Hours' && currentRow <= totalRows) {
      currentRow++;
      if (currentRow <= totalRows) {
        dayVal = allSheetData[currentRow - 1][0];
      }
    }

    const endRow = currentRow;

    let {employeeId, employeeName, workDays, total_wroking_hours, totalWorkHours, halfDays, regularTimeHours, lunchIncentiveHours, leastOverTimeHours, breakHours, isLunchhourDeduction, hourlyRate, baseSalary, travelAllowance, travelAllowanceFixed, incentiveAllowance, etfID, position, shiftRecords, eidFestival, hajFestival, poyaSalary, target, attendance} = getEmployeeSummaryOptimized(startRow, endRow)

    currentRow += 1

    let fullTimeWorkDays = workDays - halfDays;


    let baseAmount;
    let netSalary;
    let restAllowances;
    let otherAllowance;
    let totalTravelAllowances;
    let leastOverTimeSalary;
    let regularTimeSalary;
    let lunchIncentive;
    let leastOverTimeHourlyRate;
    let epf;
    let epf12;
    let epf3;
    let constSalary;

    console.log(`\n=== Employee: ${employeeName} ===`);

    console.log(`\n=== Employee: ${employeeName} ===`);
    console.log("Raw bonus data from employee sheet:");
    console.log("  eidFestival:", eidFestival, typeof eidFestival);
    console.log("  hajFestival:", hajFestival, typeof hajFestival);
    console.log("  poyaSalary:", poyaSalary, typeof poyaSalary);
    console.log("  target:", target, typeof target);
    console.log("  attendance (bonus):", attendance, typeof attendance);
    console.log("  incentiveAllowance:", incentiveAllowance, typeof incentiveAllowance);

    // ⭐ STEP 1: Calculate all individual components
    leastOverTimeHourlyRate = (hourlyRate * 1.5);
    leastOverTimeSalary = (hourlyRate * leastOverTimeHours * 1.5);
    regularTimeSalary = (hourlyRate * regularTimeHours);
    lunchIncentive = (hourlyRate * lunchIncentiveHours);

    console.log("hourlyRate:", hourlyRate);
    console.log("regularTimeHours:", regularTimeHours);
    console.log("regularTimeSalary:", regularTimeSalary);
    console.log("lunchIncentiveHours:", lunchIncentiveHours);
    console.log("lunchIncentive:", lunchIncentive);

    // ⭐ STEP 2: Calculate travel allowances
    totalTravelAllowances = travelAllowance * workDays;
    
    if (travelAllowanceFixed !== "" && travelAllowanceFixed !== null) {
      totalTravelAllowances += Number(travelAllowanceFixed);
    }

    console.log("totalTravelAllowances:", totalTravelAllowances);

    // ⭐ STEP 3: Calculate EPF
    epf = baseSalary * 0.08;
    epf12 = baseSalary * 0.12;
    epf3 = baseSalary * 0.03;

    console.log("baseSalary:", baseSalary);
    console.log("EPF (8%):", epf);

    // ⭐ STEP 4: Calculate performance allowances (based on regularTimeSalary ONLY vs baseSalary)
    let lowAttent = isLowAttent(regularTimeSalary, baseSalary);
    baseAmount = lowAttent ? 0 : baseSalary;
    restAllowances = calculateRestAllowances(lowAttent, regularTimeSalary, baseSalary);

    console.log("regularTimeSalary (for performance calc):", regularTimeSalary);
    console.log("lowAttent:", lowAttent);
    console.log("baseAmount:", baseAmount);
    console.log("restAllowances (performance):", restAllowances);

    otherAllowance = null;

    // ⭐ Save constSalary (regular + lunch only)
    constSalary = regularTimeSalary + lunchIncentive;

    // ⭐ STEP 5: Build totalSalaryWithOvertime from scratch
    let totalSalaryWithOvertime = 0;

    // Add base salary
    totalSalaryWithOvertime += Number(baseSalary) || 0;
    console.log("1. After baseSalary:", totalSalaryWithOvertime);

    // Add lunch incentive
    totalSalaryWithOvertime += Number(lunchIncentive) || 0;
    console.log("2. After lunchIncentive:", totalSalaryWithOvertime);

    // Add performance allowances
    totalSalaryWithOvertime += Number(restAllowances) || 0;
    console.log("3. After restAllowances:", totalSalaryWithOvertime);

    // Add travel allowances
    if (totalTravelAllowances && totalTravelAllowances > 0) {
      totalSalaryWithOvertime += Number(totalTravelAllowances);
      console.log("4. After travelAllowances:", totalSalaryWithOvertime);
    }

    // Add incentive allowance
    if (incentiveAllowance !== "" && incentiveAllowance !== null && incentiveAllowance !== undefined) {
      const incentiveValue = Number(incentiveAllowance) || 0;
      if (incentiveValue > 0) {
        totalSalaryWithOvertime += incentiveValue;
        console.log(`5. After incentiveAllowance (${incentiveValue}):`, totalSalaryWithOvertime);
      }
    }

    // Add eid festival bonus
    if (eidFestival !== "" && eidFestival !== null && eidFestival !== undefined) {
      const eidValue = Number(eidFestival) || 0;
      if (eidValue > 0) {
        totalSalaryWithOvertime += eidValue;
        console.log(`6. After eidFestival (${eidValue}):`, totalSalaryWithOvertime);
      }
    }

    // Add haj festival bonus
    if (hajFestival !== "" && hajFestival !== null && hajFestival !== undefined) {
      const hajValue = Number(hajFestival) || 0;
      if (hajValue > 0) {
        totalSalaryWithOvertime += hajValue;
        console.log(`7. After hajFestival (${hajValue}):`, totalSalaryWithOvertime);
      }
    }

    // Add poya salary
    if (poyaSalary !== "" && poyaSalary !== null && poyaSalary !== undefined) {
      const poyaValue = Number(poyaSalary) || 0;
      if (poyaValue > 0) {
        totalSalaryWithOvertime += poyaValue;
        console.log(`8. After poyaSalary (${poyaValue}):`, totalSalaryWithOvertime);
      }
    }

    // Add target - FIXED
    console.log("Checking target:", target, "Type:", typeof target);
    if (target !== "" && target !== null && target !== undefined) {
      const targetValue = Number(target) || 0;
      console.log("Target converted to number:", targetValue);
      if (targetValue > 0) {
        totalSalaryWithOvertime += targetValue;
        console.log(`9. After target (${targetValue}):`, totalSalaryWithOvertime);
      } else {
        console.log("⚠️ Target is 0 or NaN");
      }
    } else {
      console.log("⚠️ Target is empty/null/undefined");
    }

    // Add attendance incentive - FIXED
    console.log("Checking attendance bonus:", attendance, "Type:", typeof attendance);
    if (attendance !== "" && attendance !== null && attendance !== undefined) {
      const attendanceValue = Number(attendance) || 0;
      console.log("Attendance bonus converted to number:", attendanceValue);
      if (attendanceValue > 0) {
        totalSalaryWithOvertime += attendanceValue;
        console.log(`10. After attendance (${attendanceValue}):`, totalSalaryWithOvertime);
      } else {
        console.log("⚠️ Attendance is 0 or NaN");
      }
    } else {
      console.log("⚠️ Attendance is empty/null/undefined");
    }

    // Add overtime
    const overtimeValue = Number(leastOverTimeSalary) || 0;
    totalSalaryWithOvertime += overtimeValue;
    console.log(`11. After overtime (${overtimeValue}):`, totalSalaryWithOvertime);

    console.log("\n✅ FINAL totalSalaryWithOvertime:", totalSalaryWithOvertime);

    // ⭐ STEP 6: Calculate net salary (deduct EPF)
    netSalary = totalSalaryWithOvertime - epf;
    netSalary = Math.round(netSalary * 100) / 100;

    console.log("EPF deduction:", epf);
    console.log("✅ FINAL netSalary:", netSalary);
    console.log("=========================\n");

    let data = {
      'employeeId': employeeId,
      'employeeName': employeeName,
      'position': position,
      'totalWorkHours': totalWorkHours,
      'breakHours': breakHours,
      'lunchIncentiveHours': lunchIncentiveHours,
      'total_working_hours': total_wroking_hours,
      'regularTimeHours': regularTimeHours,
      'leastOverTimeWorkHoursNew': leastOverTimeHours,
      'attendance': workDays,
      'hourlyRate': hourlyRate,
      'baseSalary': standardizeSalaryText(baseSalary),
      'lunchIncentive': standardizeSalaryText(lunchIncentive),  // ⭐ Now using the calculated value
      'performanceAlowance': standardizeSalaryText(restAllowances),
      'travelAllowance': standardizeSalaryText(totalTravelAllowances),
      'eidBonus': standardizeSalaryText(eidFestival),
      'hajBonus': standardizeSalaryText(hajFestival),
      'bonus': standardizeSalaryText(incentiveAllowance),
      'poyaSalary': standardizeSalaryText(poyaSalary),
      'target': standardizeSalaryText(target),
      'attendanceIncentives': standardizeSalaryText(attendance),
      'leastOverTimeWorkHours': leastOverTimeHours,
      'leastOverTimeHourlyRate': roundToDecimal(leastOverTimeHourlyRate),
      'leastOverTimeSalary': standardizeSalaryText(leastOverTimeSalary),
      'totalEarnings': standardizeSalaryText(totalSalaryWithOvertime),
      'advanceSalary': null,
      'epfEtf': standardizeSalaryText(epf),
      'loan': null,
      'totalDeduction': standardizeSalaryText(epf),
      'netSalary': standardizeSalaryText(netSalary),
      'epf': standardizeSalaryText(epf),
      'epf12': standardizeSalaryText(epf12),
      'epf3': standardizeSalaryText(epf3),
      'halfDays': halfDays,
      'regularWorkHours': regularTimeHours,
      'regualarNetWorkHours': isLunchhourDeduction ? regularTimeHours + leastOverTimeHours : totalWorkHours,
      'totalSalary': standardizeSalaryText(constSalary),  // ⭐ Re-added this field
      'otherAllowance': standardizeSalaryText(otherAllowance),
      'ETF_ID': etfID,
      'shiftRecords': shiftRecords,
      'baseAmount': baseAmount,
    }


    employeeDataToWrite.push(Object.values(data).slice(0, 33));
    
    // ⭐ Use override instead of original value
    if (isGeneratePayslipOverride) {
      payslipQueue.push(data);
    }
  }

  console.log("Writing analysis data...");
  if (employeeDataToWrite.length > 0) {
    analysisSheet.getRange(4, 1, employeeDataToWrite.length, 33).setValues(employeeDataToWrite);
  }

  // ⭐ Use override instead of original value
  if (isGeneratePayslipOverride && payslipQueue.length > 0) {
    console.log(`Generating ${payslipQueue.length} payslips...`);
    
    let successCount = 0;
    let errorCount = 0;
    
    for (let i = 0; i < payslipQueue.length; i++) {
      try {
        console.log(`Generating payslip ${i + 1}/${payslipQueue.length} for ${payslipQueue[i].employeeName}`);
        GeneratePaySliptAndSave(payslipQueue[i], outFolder, payPeriod);
        successCount++;
      } catch (error) {
        errorCount++;
        console.error(`Error generating payslip for ${payslipQueue[i].employeeName}: ${error.message}`);
      }
      
      // Log progress every 10 employees
      if ((i + 1) % 10 === 0) {
        console.log(`Progress: ${i + 1}/${payslipQueue.length} completed`);
      }
    }
    
    console.log(`\n✅ Payslip generation completed!`);
    console.log(`  Success: ${successCount}`);
    console.log(`  Errors: ${errorCount}`);
    console.log(`Folder: https://drive.google.com/drive/folders/${outFolder.getId()}`);
  } else {
    console.log("⚠️ Payslip generation skipped.");
  }

  let file = DriveApp.getFileById(gSheetFileId)
  file.moveTo(analysedFolder)

  let payslipFolderLink = `https://drive.google.com/drive/folders/${outFolder.getId()}`;

  const totalTime = (new Date().getTime() - startTime) / 1000;
  console.log(`Total execution time: ${totalTime} seconds`);
  
  sendEmail(payslipFolderLink, spreadSheet.getUrl())
}

function cacheEmployeeData() {
  const dataSheet = employeeDataGSheet.getSheetByName("Employee Data");
  const totalRows = dataSheet.getLastRow();
  
  if (totalRows < 2) return {};
  
  const allData = dataSheet.getRange(2, 1, totalRows - 1, 16).getValues();
  const cache = {};
  
  for (let row of allData) {
    const employeeID = row[0];
    cache[employeeID] = {
      hourlyRate: row[3],
      baseSalary: row[4],
      travelAllowance: row[5],
      travelAllowanceFixed: row[6],
      incentiveAllowance: row[7],
      isLunchhourDeduction: row[8],
      etfID: row[1],
      position: row[9],
      eidFestival: row[10],
      hajFestival: row[11],
      poyaSalary: row[12],
      target: row[13],
      attendance: row[14]
    };
  }
  
  return cache;
}

function isLowAttent(totalSalary, baseSalary) {
  if (totalSalary < baseSalary) {
    return true
  }
  else
    return false
}

function calculateRestAllowances(lowAttent, totalSalary, baseSalary) {
  if (lowAttent) {
    return 0
  }
  else {
    return totalSalary - baseSalary
  }
}

function calculateBasesalary(baseAmount, baseSalary, totalAmount) {
  let setBaseSalary
  let halfBasic = baseAmount / 2
  if (totalAmount < baseAmount) {
    setBaseSalary = 0;
    baseSalary = 0;
  }
  else {
    setBaseSalary = baseAmount
  }

  return {
    finalBaseAmount: setBaseSalary,
    preBaseAmount: baseSalary
  }
}

function salaryDetails(employeeId) {
  if (employeeDataCache && employeeDataCache[employeeId]) {
    const data = employeeDataCache[employeeId];
    return [
      data.hourlyRate,
      data.baseSalary,
      data.travelAllowance,
      data.travelAllowanceFixed,
      data.incentiveAllowance,
      data.isLunchhourDeduction,
      data.etfID,
      data.position,
      data.eidFestival,
      data.hajFestival,
      data.poyaSalary,
      data.target,
      data.attendance
    ];
  }
  return [null, null, null, null, null, null, null, null, null, null, null, null, null];
}

function total_work_hours() {
  var hour = activeSheet.getRange("F6").getValue();
  var hourArr = hour.split(":");
  var totalHours = Number(hourArr[0]) + Number(hourArr[1] / 60);
  return totalHours;
}

function getEmployeeSummaryOptimized(startRow, endRow) {
  const dayLogStart = startRow + HEADER_ROWS
  const dayLogRows = endRow - dayLogStart
  
  let oneEmployeeDataRange = allSheetData.slice(dayLogStart - 1, dayLogStart - 1 + dayLogRows);

  let workDays = 0;
  let halfDays = 0;
  let maxOverTimeHours = 0;
  let leastOverTimeHours = 0;
  let regularTimeHours = 0;
  let lunchIncentiveHours = 0;
  let total_wroking_hours = 0;
  let breakHours = 0;
  
  let employeeDetailsCell = activeSheet.getRange(startRow + 2, 4).getValue();
  const {employeeId, employeeName} = getEmployeeIDandName(employeeDetailsCell)
  
  const [hourlyRate, baseSalary, travelAllowance, travelAllowanceFixed, incentiveAllowance, isLunchhourDeduction, etfID, position, eidFestival, hajFestival, poyaSalary, target, attendance] = salaryDetails(employeeId)
  const shiftRecords = [];

  for (let row of oneEmployeeDataRange) {
    let totalWorkTime = row[5];
    let date = row[1]
    let timeIn = row[2]
    let timeOut = row[3]

    if (date && date.toString() !== "") {
        lastDate = date;
    } else {
        date = lastDate;
    }

    shiftRecords.push({
      date: date,
      timeIn: timeIn,
      timeOut: timeOut,
      totalWorkDuration: totalWorkTime
    })
    
    if (totalWorkTime === '') {
      continue;
    }

    workDays += 1;

    let [workedHours, workedMins] = totalWorkTime.split(":").map(Number)
    let totalWorkDuration = (workedHours + (workedMins / 60));

    let isHalfDay = false;
    if (workedHours < 4 && workedHours > 0) {
      isHalfDay = true;
      halfDays += 1;
    }

    const rawHours = totalWorkDuration;
    const lunchDeduct = isLunchhourDeduction ? 1 : 0;
    breakHours += lunchDeduct;

    if (isLunchhourDeduction) {
      if (rawHours > 9) {
        leastOverTimeHours += (rawHours - 9);
        regularTimeHours += 8;
        total_wroking_hours += rawHours - lunchDeduct;
      } else {
        let afterLunch = (rawHours - lunchDeduct);
        regularTimeHours += afterLunch < 8 ? (afterLunch) : 8;
        total_wroking_hours += afterLunch;
      }
      lunchIncentiveHours += 0.5;
    } else {
      total_wroking_hours += rawHours;
      if (rawHours > 8) {
        leastOverTimeHours += (rawHours - 8);
        regularTimeHours += 8;
      } else {
        regularTimeHours += rawHours;
      }
    }
    
  }

  const totalHoursValue = allSheetData[endRow - 1][5];
  const [hours, minutes] = totalHoursValue.split(":").map(Number);
  let totalWorkHours = Number(hours + (minutes / 60)).toFixed(2)

  return {employeeId, employeeName, workDays, total_wroking_hours, totalWorkHours, halfDays, regularTimeHours, lunchIncentiveHours, leastOverTimeHours, breakHours, isLunchhourDeduction, hourlyRate, baseSalary, travelAllowance, travelAllowanceFixed, incentiveAllowance, etfID, position, shiftRecords, eidFestival, hajFestival, poyaSalary, target, attendance};
}

function getEmployeeIDandName(employeeDetails) {
  var employeeName = employeeDetails.split("(")[0].replace(/\n$/, '');
  const employeeId = Number(employeeDetails.toString().split("(")[1].split(")")[0]);
  return {employeeId, employeeName};
}

function findRowUsed(sheet) {
  let nullRowsCount = 0;
  let usedRows = 0;
  while (nullRowsCount < 10) {
    usedRows += 1;
    let rowValue = activeSheet.getRange(usedRows, 1).getValue();
    if (rowValue !== "") {
      nullRowsCount += 1;
    } else {
      nullRowsCount = 0;
    }
  }
  return usedRows - 10;
}
