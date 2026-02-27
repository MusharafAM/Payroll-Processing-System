/**
 * Configuration Template
 * 
 * SETUP INSTRUCTIONS:
 * 1. Copy this file and rename it to: config.gs
 * 2. Replace all placeholder values with your actual IDs
 * 3. Add config.gs to .gitignore (already done)
 * 4. Never commit config.gs to GitHub
 */

// Google Drive Folder IDs
const CONFIG = {
  folders: {
    inputExcel: "YOUR_INPUT_FOLDER_ID_HERE",
    details: "YOUR_DETAILS_FOLDER_ID_HERE",
    analysed: "YOUR_ANALYSED_FOLDER_ID_HERE"
  },
  
  // Google Form ID
  form: {
    inputFormId: "YOUR_FORM_ID_HERE"
  },
  
  // Google Sheets ID
  sheets: {
    employeeDataSheetId: "YOUR_EMPLOYEE_DATA_SPREADSHEET_ID_HERE"
  },
  
  // Google Docs Template ID
  templates: {
    payslipTemplateId: "YOUR_PAYSLIP_TEMPLATE_DOC_ID_HERE"
  },
  
  // Email Recipients
  email: {
    recipients: [
      "recipient1@example.com",
      "recipient2@example.com",
      "recipient3@example.com"
    ]
  }
};

// Export configuration
function getConfig() {
  return CONFIG;
}
