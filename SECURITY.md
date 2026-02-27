# Security Guide

## 🔒 Handling Sensitive Information

This project uses a configuration file approach to keep sensitive IDs out of version control.

## Setup Instructions

### For New Installation:

1. **Copy the template:**
   ```bash
   cp config.template.gs config.gs
   ```

2. **Edit config.gs** with your actual IDs:
   ```javascript
   const CONFIG = {
     folders: {
       inputExcel: "YOUR_ACTUAL_FOLDER_ID",
       details: "YOUR_ACTUAL_FOLDER_ID",
       analysed: "YOUR_ACTUAL_FOLDER_ID"
     },
     // ... etc
   };
   ```

3. **Verify .gitignore** includes `config.gs` (already configured)

4. **Never commit config.gs** - it's in .gitignore for your protection

## What Gets Committed to GitHub

✅ **Safe to commit:**
- `config.template.gs` - Template with placeholders
- All `.gs` files (they now reference config)
- Documentation files
- `.gitignore` (protects your config.gs)

❌ **NEVER commit:**
- `config.gs` - Contains your real IDs
- `.clasp.json` - Contains script ID

## Configuration File Structure

### config.gs (Your private file - NOT in GitHub)
```javascript
const CONFIG = {
  folders: {
    inputExcel: "1fsJrQ1pl...",  // Your real IDs
    details: "189ccMKJ...",
    analysed: "1nxI9big..."
  },
  // ... your actual configuration
};
```

### config.template.gs (Public template - IN GitHub)
```javascript
const CONFIG = {
  folders: {
    inputExcel: "YOUR_INPUT_FOLDER_ID_HERE",  // Placeholders
    details: "YOUR_DETAILS_FOLDER_ID_HERE",
    analysed: "YOUR_ANALYSED_FOLDER_ID_HERE"
  },
  // ... template configuration
};
```

## How Code References Configuration

All your `.gs` files now use:
```javascript
const config = getConfig();
const folder = DriveApp.getFolderById(config.folders.inputExcel);
```

Instead of hardcoded IDs.

## Checking Before Commit

Before pushing to GitHub, always verify:

```bash
# Check what will be committed
git status

# Verify config.gs is NOT listed
# If it appears, it means .gitignore isn't working

# Search for any remaining hardcoded IDs
grep -r "1fsJrQ1pl\|189ccMKJ\|1nxI9big" *.gs
# Should only find them in config.gs (which won't be committed)
```

## If You Accidentally Commit Secrets

If you accidentally commit `config.gs` with real IDs:

1. **Immediately change all IDs** in Google Drive/Sheets/Forms
2. **Remove from Git history:**
   ```bash
   git filter-branch --force --index-filter \
     "git rm --cached --ignore-unmatch config.gs" \
     --prune-empty --tag-name-filter cat -- --all
   ```
3. **Force push:**
   ```bash
   git push origin --force --all
   ```

## Best Practices

1. ✅ Always use `config.template.gs` as reference
2. ✅ Keep your `config.gs` file locally only
3. ✅ Share setup instructions, not actual IDs
4. ✅ Use different IDs for development/production
5. ✅ Review changes before committing: `git diff`
6. ❌ Never screenshot your config.gs
7. ❌ Never share your config.gs file
8. ❌ Never disable .gitignore rules for config.gs

## Deployment to Apps Script

When deploying to Google Apps Script:

1. Copy all `.gs` files from GitHub
2. Create `config.gs` manually in Apps Script editor
3. Paste your actual configuration
4. `config.gs` stays in Apps Script only, never goes back to GitHub

## Team Collaboration

When working with a team:

1. Each team member creates their own `config.gs` from template
2. Team members use their own test IDs for development
3. Production IDs are shared securely (password manager, not GitHub)
4. Document which IDs are for test vs production

## Questions?

If you're unsure whether something contains sensitive data:
- When in doubt, don't commit it
- Ask team lead before pushing
- Review CONFIGURATION.md for guidance
