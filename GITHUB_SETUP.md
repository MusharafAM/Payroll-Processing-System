# GitHub Setup Guide

## Quick Start

### Initialize Git Repository

```bash
cd payroll-processor
git init
git add .
git commit -m "Initial commit: Payroll Processing System"
```

### Create GitHub Repository

1. Go to [GitHub](https://github.com)
2. Click "New repository"
3. Name: `payroll-processor` (or your preferred name)
4. Description: "Google Apps Script payroll processing from fingerprint data"
5. Choose visibility (Public or Private)
6. **Do NOT initialize with README** (we already have one)
7. Click "Create repository"

### Push to GitHub

```bash
# Add remote repository (replace YOUR_USERNAME with your GitHub username)
git remote add origin https://github.com/YOUR_USERNAME/payroll-processor.git

# Push code
git branch -M main
git push -u origin main
```

## Project Structure

```
payroll-processor/
├── README.md              # Main documentation
├── CONFIGURATION.md       # Setup instructions
├── LICENSE               # MIT License
├── .gitignore            # Git ignore rules
├── appsscript.json       # Apps Script config
├── main.gs               # Core processing logic
├── processPayslip.gs     # PDF generation
├── formHandler.gs        # Form processing
├── utils.gs              # Utility functions
└── email.gs              # Email notifications
```

## Using with clasp (Optional)

[clasp](https://github.com/google/clasp) is the official CLI for Google Apps Script.

### Install clasp

```bash
npm install -g @google/clasp
```

### Login to Google

```bash
clasp login
```

### Link to Existing Project

If you already have an Apps Script project:

```bash
clasp clone YOUR_SCRIPT_ID
```

Find your Script ID: Script Editor → Project Settings → Script ID

### Deploy from GitHub

```bash
# Pull latest changes
git pull origin main

# Push to Apps Script
clasp push
```

### Create New Project from Code

```bash
clasp create --title "Payroll Processor" --type standalone
clasp push
```

## Maintaining the Repository

### Making Changes

```bash
# Make your changes to .gs files
git add .
git commit -m "Description of changes"
git push origin main
```

### Syncing with Apps Script

If using clasp:

```bash
# Pull from Apps Script
clasp pull

# Push to Apps Script
clasp push
```

### Version Tags

Tag important versions:

```bash
git tag -a v1.0.0 -m "Initial release"
git push origin v1.0.0
```

## Security Best Practices

### Never Commit Sensitive Data

The `.gitignore` file excludes:
- `.clasp.json` (contains Script ID)
- `.env` files

### Recommended: Use GitHub Secrets

For sensitive configuration:
1. Create environment-specific configs
2. Store in GitHub repository secrets
3. Reference in documentation only

### Before Pushing

Check for sensitive data:

```bash
# Search for IDs
grep -r "1[A-Za-z0-9_-]*" *.gs

# Search for emails
grep -r "@gmail.com" *.gs
```

## Collaboration

### Branching Strategy

```bash
# Create feature branch
git checkout -b feature/new-bonus-calculation

# Make changes and commit
git add .
git commit -m "Add new bonus calculation logic"

# Push branch
git push origin feature/new-bonus-calculation
```

Create Pull Request on GitHub for review.

### Code Review Checklist

- [ ] Folder IDs are properly configured
- [ ] Email recipients are updated
- [ ] Employee data structure matches
- [ ] Template placeholders are correct
- [ ] No sensitive data in commits

## Deployment

### Manual Deployment

1. Copy code from GitHub
2. Paste into Apps Script editor
3. Configure folder IDs
4. Test with sample data
5. Enable Drive API
6. Set up triggers

### Automated Deployment (Advanced)

Using GitHub Actions:

1. Store Apps Script credentials in GitHub Secrets
2. Use `clasp` in CI/CD pipeline
3. Auto-deploy on merge to `main`

Example `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Apps Script
on:
  push:
    branches: [main]
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
      - run: npm install -g @google/clasp
      - run: echo "$CLASPRC" > ~/.clasprc.json
        env:
          CLASPRC: ${{ secrets.CLASPRC }}
      - run: clasp push
```

## Documentation

Keep documentation updated:
- Update README.md for feature changes
- Update CONFIGURATION.md for new settings
- Add inline comments for complex logic
- Document breaking changes in commits

## Support

For questions or issues:
1. Check CONFIGURATION.md
2. Review code comments
3. Create GitHub issue
4. Contact maintainers

## License

This project is licensed under the MIT License - see LICENSE file.
