# Configuration Guide

This document explains how to configure the Payroll Processing System for your environment.

## Required Google Resources

### 1. Google Form
Create a form to collect:
- Excel file upload (File upload question)
- Generate payslips? (Yes/No choice)

Get the Form ID from the URL: `https://docs.google.com/forms/d/FORM_ID/edit`

### 2. Google Drive Folders

You need three folders:
1. **Input Folder** - Where uploaded Excel files are temporarily stored
2. **Details Folder** - Where generated payslips are stored
3. **Analysed Folder** - Where analysed spreadsheets are moved

Get folder IDs from URLs: `https://drive.google.com/drive/folders/FOLDER_ID`

### 3. Employee Data Spreadsheet

Create a Google Sheet with "Employee Data" sheet containing:

| Column | Field Name | Description |
|--------|-----------|-------------|
| A | Employee ID | Numeric ID |
| B | ETF ID | Employee Trust Fund ID |
| C | Name | Full name |
| D | Hourly Rate | Rate per hour |
| E | Base Salary | Monthly base |
| F | Travel Allowance | Per day travel |
| G | Fixed Travel Allowance | Monthly fixed |
| H | Incentive Allowance | Additional incentive |
| I | Lunch Hour Deduction | TRUE/FALSE |
| J | Position | Job title |
| K | Eid Festival Bonus | Festival bonus |
| L | Haj Festival Bonus | Festival bonus |
| M | Poya Salary | Poya day bonus |
| N | Target | Performance target |
| O | Attendance Bonus | Attendance incentive |

### 4. Payslip Template

Create a Google Doc template with placeholders:
- `IDxxx` - Employee ETF ID
- `Namexxx` - Employee name
- `Daysxxx` - Work days
- `Datexxx` - Pay period
- `baseSalary` - Base salary
- `lunchIncentive` - Lunch incentive
- `travelAllowance` - Travel allowance
- `budget` - Performance allowance
- `otherBonus` - Other bonus
- `annual1` - Eid bonus
- `annual2` - Haj bonus
- `poyaAmount` - Poya salary
- `target` - Target amount
- `atdncAll` - Attendance incentive
- `regularHours` - Regular hours worked
- `leastOverTime` - Overtime hours
- `hourlyRate` - Hourly rate
- `hrFirst` - Overtime rate
- `overTimeSalary` - Overtime salary
- `totalSalary` - Total earnings
- `epf` - EPF deduction
- `epf12` - EPF 12%
- `etf3` - ETF 3%
- `totalsaraly-deductio` - Net salary
- `log` - Placeholder for shift records table

## Configuration Steps

### Step 1: Update formHandler.gs

```javascript
const inputForm = FormApp.openById("YOUR_FORM_ID")
const destinationFolder = DriveApp.getFolderById("YOUR_ANALYSED_FOLDER_ID")
```

In `convertExcelToSheetsAndSaveFile()`:
```javascript
let folder = DriveApp.getFolderById("YOUR_ANALYSED_FOLDER_ID")
```

### Step 2: Update main.gs

```javascript
const inputExcelDestination = DriveApp.getFolderById("YOUR_INPUT_FOLDER_ID")
var detailsFolder = DriveApp.getFolderById("YOUR_DETAILS_FOLDER_ID");
var analysedFolder = DriveApp.getFolderById("YOUR_ANALYSED_FOLDER_ID")

const employeeDataGSheet = SpreadsheetApp.openById("YOUR_EMPLOYEE_DATA_SPREADSHEET_ID")
```

### Step 3: Update processPayslip.gs

```javascript
var salaryDetailsFolder = DriveApp.getFolderById("YOUR_DETAILS_FOLDER_ID");
var paySlipTemplate = DriveApp.getFileById("YOUR_TEMPLATE_DOC_ID")
```

### Step 4: Update email.gs

```javascript
const recipients = [
  "recipient1@example.com",
  "recipient2@example.com",
  "recipient3@example.com"
]
```

## Enable Google Drive API

1. In Apps Script editor, click on "Services" (+)
2. Find "Drive API"
3. Select version "v2"
4. Click "Add"

## Optional Configuration

### Force Payslip Generation

In `main.gs`, set:
```javascript
const FORCE_GENERATE_PAYSLIPS = true; // Always generate
// or
const FORCE_GENERATE_PAYSLIPS = false; // Use form response
```

### Timezone

In `appsscript.json`:
```json
{
  "timeZone": "Asia/Colombo"
}
```

Change to your timezone from [IANA timezone list](https://en.wikipedia.org/wiki/List_of_tz_database_time_zones).

## Testing

1. Upload a test Excel file via the form
2. Run `main()` function from Apps Script editor
3. Check logs for any errors
4. Verify:
   - Analysis sheet is created
   - Payslips are generated (if enabled)
   - Email is sent
   - Files are moved to correct folders

## Automation (Optional)

Set up a trigger to run automatically:
1. Click on clock icon (Triggers) in Apps Script editor
2. Add trigger
3. Choose:
   - Function: `main`
   - Event source: From form submission
   - Form: Select your form

## Troubleshooting

### Permission Errors
Grant necessary permissions when prompted:
- Google Drive access
- Gmail sending
- Form access

### Folder Not Found
Double-check all folder IDs are correct and the script has access.

### Template Placeholders Not Replaced
Verify placeholder text matches exactly (case-sensitive).

### Email Not Sent
Check recipient email addresses and spam folders.
