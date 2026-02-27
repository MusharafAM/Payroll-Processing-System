# Payroll Processing System

A Google Apps Script application that automates payroll processing from fingerprint attendance data.

## 🔒 Security Notice

**This project uses a configuration file to protect sensitive IDs.**

Before using:
1. Copy `config.template.gs` to `config.gs`
2. Add your actual folder/form/sheet IDs to `config.gs`
3. Never commit `config.gs` (already in .gitignore)

See [SECURITY.md](SECURITY.md) for detailed instructions.

## Overview

This system processes employee timecard data from Excel files, calculates salaries with overtime, bonuses, and deductions, then generates individual payslips as PDFs.

## Features

- **Automated Excel to Google Sheets conversion**
- **Salary calculation** including:
  - Regular hours and overtime (1.5x rate)
  - Lunch incentives
  - Travel allowances
  - Performance bonuses
  - Festival bonuses (Eid, Haj, Poya)
  - Target and attendance incentives
- **EPF/ETF deductions** (8%, 12%, 3%)
- **PDF payslip generation** with detailed shift records
- **Email notifications** with links to generated documents

## Project Structure

```
├── config.template.gs   # Configuration template (commit this)
├── config.gs           # Your actual config (DO NOT commit)
├── main.gs             # Main processing logic
├── processPayslip.gs   # Payslip generation
├── formHandler.gs      # Form response processing
├── utils.gs            # Utility functions
├── email.gs            # Email notifications
├── appsscript.json     # Project configuration
├── README.md           # This file
├── CONFIGURATION.md    # Detailed setup guide
├── SECURITY.md         # Security best practices
└── GITHUB_SETUP.md     # Git workflow guide
```

## Quick Setup

### 1. Configuration

```bash
# Copy template to create your config
cp config.template.gs config.gs

# Edit config.gs with your actual IDs
# (Use your text editor)
```

### 2. Update config.gs

Replace placeholders with your actual Google IDs:

```javascript
const CONFIG = {
  folders: {
    inputExcel: "YOUR_FOLDER_ID",
    details: "YOUR_FOLDER_ID",
    analysed: "YOUR_FOLDER_ID"
  },
  form: {
    inputFormId: "YOUR_FORM_ID"
  },
  sheets: {
    employeeDataSheetId: "YOUR_SHEET_ID"
  },
  templates: {
    payslipTemplateId: "YOUR_DOC_ID"
  },
  email: {
    recipients: ["email@example.com"]
  }
};
```

### 3. Deploy to Apps Script

1. Create new Google Apps Script project
2. Copy all `.gs` files (including your `config.gs`)
3. Enable Google Drive API in Services
4. Run `main()` function

See [CONFIGURATION.md](CONFIGURATION.md) for detailed setup instructions.

## Usage

1. **Upload timecard Excel file** via Google Form
2. **Select payslip generation option** (Yes/No)
3. **Run `main()` function** or set up a trigger
4. **Check email** for links to generated payslips and analysis

### Input File Format

Excel filename format: `Title-YYYYMMDD-YYYYMMDD.xlsx`

Example: `Timecard-20240101-20240131.xlsx`

## Output

### Analysis Sheet

Creates a comprehensive analysis with:
- Employee details
- Work hours breakdown
- Salary components
- Deductions
- Net salary
- Employer contributions

### Payslips

PDF documents containing:
- Employee information
- Detailed shift records table
- Earnings breakdown
- Deductions
- Net salary
- EPF/ETF contributions

## Key Functions

- `main()` - Main execution function
- `getConvertedGSheet()` - Processes form response and converts Excel to Sheets
- `getEmployeeSummaryOptimized()` - Calculates employee work hours and salary
- `GeneratePaySliptAndSave()` - Creates PDF payslips
- `sendEmail()` - Sends notification emails

## Salary Calculation Logic

1. **Regular Hours**: First 8 hours per day
2. **Overtime**: Hours beyond 8 hours at 1.5x rate
3. **Lunch Incentive**: 0.5 hours per day (if lunch deduction enabled)
4. **Performance Allowance**: Based on attendance vs base salary
5. **EPF Deduction**: 8% of base salary
6. **Net Salary**: Total earnings - EPF

## Security

- ✅ Configuration file approach keeps IDs out of Git
- ✅ `.gitignore` protects sensitive files
- ✅ Template file for easy setup
- ❌ Never commit `config.gs` with real IDs

See [SECURITY.md](SECURITY.md) for best practices.

## Contributing

1. Fork the repository
2. Create feature branch
3. Never commit sensitive data
4. Test thoroughly
5. Submit pull request

## Documentation

- [CONFIGURATION.md](CONFIGURATION.md) - Detailed setup guide
- [SECURITY.md](SECURITY.md) - Security best practices
- [GITHUB_SETUP.md](GITHUB_SETUP.md) - Git workflow

## License

MIT License - See [LICENSE](LICENSE) file.

## Support

For issues or questions:
1. Check documentation
2. Review code comments
3. Create GitHub issue
4. Contact maintainers
