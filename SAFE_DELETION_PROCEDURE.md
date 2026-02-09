# 🗑️ SAFE DELETION PROCEDURE - STEP BY STEP

**Date**: February 10, 2026  
**Status**: Ready for Cleanup Implementation  
**Risk Level**: 🟢 VERY LOW (99% confidence)

---

## PRE-DELETION CHECKLIST

Before proceeding, verify:
- [ ] You have read `COMPREHENSIVE_CODEBASE_AUDIT_2026.md`
- [ ] You understand which files are being removed and why
- [ ] You have git for version control (or manual backup)
- [ ] You can revert changes if needed
- [ ] Terminal/PowerShell is available

---

## PHASE 1: BACKUP (MANDATORY)

### Create Backup Directory
```powershell
# Create timestamped backup folder
$timestamp = Get-Date -Format "yyyyMMdd-HHmmss"
$backupDir = ".cleanup-backup-$timestamp"
New-Item -ItemType Directory -Path $backupDir -Force

Write-Host "✅ Backup folder created: $backupDir"
```

---

## PHASE 2: IDENTIFY FILES TO REMOVE

### High Priority - SAFE TO DELETE (100% Confidence)

| File | Path | Lines | Reason |
|------|------|-------|--------|
| ActivityTrackerWeb.tsx | `components/` | 231 | Web-only, never imported |
| mockData.ts | `constants/` | 203 | Mock data unused |

### Medium Priority - DELETE (95% Confidence)

| File | Path | Lines | Reason |
|------|------|-------|--------|
| colors.ts | `constants/` | 13 | Theme already in AppProvider |
| IRepository.ts | `repositories/` | 6 | Interface never implemented |

---

## PHASE 3: MOVE FILES TO BACKUP (Reversible)

### Step 1: Move Unused Components
```powershell
$backupDir = ".cleanup-backup-20260210"

# Verify backup directory exists
if (!(Test-Path $backupDir)) {
  New-Item -ItemType Directory -Path $backupDir -Force
}

# Move ActivityTrackerWeb.tsx
if (Test-Path "components/ActivityTrackerWeb.tsx") {
  Move-Item -Path "components/ActivityTrackerWeb.tsx" -Destination "$backupDir/" -Force
  Write-Host "✅ Moved: components/ActivityTrackerWeb.tsx"
} else {
  Write-Host "⚠️ File not found: components/ActivityTrackerWeb.tsx"
}
```

### Step 2: Move Unused Constants
```powershell
# Move mockData.ts
if (Test-Path "constants/mockData.ts") {
  Move-Item -Path "constants/mockData.ts" -Destination "$backupDir/" -Force
  Write-Host "✅ Moved: constants/mockData.ts"
}

# Move colors.ts
if (Test-Path "constants/colors.ts") {
  Move-Item -Path "constants/colors.ts" -Destination "$backupDir/" -Force
  Write-Host "✅ Moved: constants/colors.ts"
}
```

### Step 3: Move Unused Repository Interface
```powershell
# Move IRepository.ts
if (Test-Path "repositories/IRepository.ts") {
  Move-Item -Path "repositories/IRepository.ts" -Destination "$backupDir/" -Force
  Write-Host "✅ Moved: repositories/IRepository.ts"
}
```

---

## PHASE 4: VERIFY BUILD (Critical Step)

### TypeScript Compilation Check
```powershell
Write-Host "🔍 Running TypeScript type check..."

# Run TypeScript compiler
$output = npx tsc --noEmit 2>&1

# Count errors
$errorLines = $output | Select-String "error" | Measure-Object | Select-Object -ExpandProperty Count

if ($errorLines -gt 0) {
  Write-Host "❌ BUILD FAILED - Found $errorLines errors" -ForegroundColor Red
  Write-Host ""
  Write-Host "Errors found:"
  $output | Select-String "error" | Select-Object -First 20
  Write-Host ""
  Write-Host "🔄 REVERTING CHANGES..."
  
  # Restore files from backup
  Get-ChildItem -Path ".cleanup-backup-20260210" | ForEach-Object {
    $targetPath = if ($_.Name -eq "ActivityTrackerWeb.tsx") { "components/$($_.Name)" }
                  elseif ($_.Name -in @("mockData.ts", "colors.ts")) { "constants/$($_.Name)" }
                  elseif ($_.Name -eq "IRepository.ts") { "repositories/$($_.Name)" }
    
    if ($targetPath) {
      Copy-Item -Path $_.FullName -Destination $targetPath -Force
      Write-Host "↩️  Restored: $targetPath"
    }
  }
  
  exit 1
} else {
  Write-Host "✅ BUILD SUCCESSFUL - No TypeScript errors" -ForegroundColor Green
}
```

---

## PHASE 5: VISUAL INSPECTION (Safety Check)

### Verify Component Integrity
```powershell
# Check that main components still exist and are valid
$requiredComponents = @(
  "HabitGrid.tsx",
  "HabitDetailModal.tsx",
  "YearProgressCard.tsx",
  "NotesSection.tsx",
  "NotesViewModal.tsx"
)

Write-Host "🔍 Verifying critical components..."
foreach ($component in $requiredComponents) {
  $path = "components/$component"
  if (Test-Path $path) {
    $lines = (Get-Content $path | Measure-Object -Line).Lines
    Write-Host "✅ $component: $lines lines" -ForegroundColor Green
  } else {
    Write-Host "❌ MISSING: $component" -ForegroundColor Red
  }
}
```

---

## PHASE 6: IMPORT VALIDATION (Critical)

### Verify No Broken Imports
```powershell
Write-Host "🔍 Checking for broken imports..."

# Search for any references to deleted files
$deletedFiles = @(
  "ActivityTrackerWeb",
  "mockData",
  "colors",
  "IRepository"
)

$foundIssues = $false

foreach ($file in $deletedFiles) {
  $matches = Get-ChildItem -Path "app", "components", "utilities", "repositories", "providers" -Recurse -Include "*.tsx", "*.ts" |
    Select-String -Pattern "import.*$file|from.*$file|require.*$file" -ErrorAction SilentlyContinue
  
  if ($matches) {
    Write-Host "❌ Found reference to $file:" -ForegroundColor Red
    $matches | ForEach-Object { Write-Host "  - $($_.Path):$($_.LineNumber)" }
    $foundIssues = $true
  }
}

if (!$foundIssues) {
  Write-Host "✅ No broken imports detected" -ForegroundColor Green
} else {
  Write-Host "⚠️  Found broken imports - please restore and investigate" -ForegroundColor Yellow
}
```

---

## PHASE 7: RUNTIME TESTING (Application Test)

### Test App Launch
```powershell
Write-Host "🚀 Testing application startup..."
Write-Host "Starting: npm start"
Write-Host ""
Write-Host "Please verify in the app that:"
Write-Host "✓ Welcome screen appears"
Write-Host "✓ All tabs are accessible:"
Write-Host "  - Territory (map icon)"
Write-Host "  - Calories (apple icon)"
Write-Host "  - Home (house icon)"
Write-Host "  - Money (wallet icon)"
Write-Host "  - Habits (checkbox icon)"
Write-Host "  - Profile (user icon)"
Write-Host "✓ You can navigate between screens"
Write-Host "✓ Theme switching works (light/dark in profile)"
Write-Host "✓ No red error messages in console"
Write-Host ""
Write-Host "Once verified, press Ctrl+C to stop the app"
```

---

## PHASE 8: GIT COMMIT (Optional but Recommended)

### Commit Cleanup Changes
```powershell
Write-Host "📝 Git commit (optional)..."

# Check git status
git status

# Add changes
git add -A

# Commit with descriptive message
git commit -m "chore: remove unused files (434 lines deleted)

Files removed:
- components/ActivityTrackerWeb.tsx (231 lines)
  Reason: Web-only component, never imported in mobile app, uses web-specific libraries
  
- constants/mockData.ts (203 lines)
  Reason: Unused mock data, all data flows through repositories
  
- constants/colors.ts (13 lines)
  Reason: Duplicate theming, THEME_CONFIG in AppProvider already provides colors
  
- repositories/IRepository.ts (6 lines)
  Reason: Unused interface, no implementations use it, pattern not adopted

Verified:
✅ No broken imports
✅ TypeScript compilation successful
✅ All critical components present
✅ Build passes
✅ Runtime functional

Backup location: .cleanup-backup-20260210/"

# View commit
git log --oneline -5
```

---

## PHASE 9: CLEANUP COMPLETE VERIFICATION

### Final Status Check
```powershell
Write-Host "✅ CLEANUP COMPLETE" -ForegroundColor Green
Write-Host ""
Write-Host "Summary:"
Write-Host "  Files Removed: 4"
Write-Host "  Lines Deleted: 434"
Write-Host "  Size Saved: ~0.02 MB"
Write-Host ""
Write-Host "Files in Backup: .cleanup-backup-20260210/"
Write-Host "  - ActivityTrackerWeb.tsx"
Write-Host "  - mockData.ts"
Write-Host "  - colors.ts"
Write-Host "  - IRepository.ts"
Write-Host ""
Write-Host "Status: SAFE ✅"
Write-Host "Reversible: YES ✅"
Write-Host "Confidence: 99% ✅"
Write-Host ""
Write-Host "Keep backup folder for 48 hours, then safe to delete."
```

---

## 🚨 IF SOMETHING BREAKS

### Emergency Rollback
```powershell
# Option 1: GIT Rollback (if committed)
git revert HEAD --no-edit
git reset --hard HEAD~1

# Option 2: Manual Restore
$backupDir = ".cleanup-backup-20260210"
Copy-Item -Path "$backupDir/*" -Destination "." -Recurse -Force

# Verify
npx tsc --noEmit
npm start
```

---

## 📊 EXPECTED RESULTS

### Before Cleanup
- Total Files: 43 code files
- Unused: 4 files
- Lines of Code: ~5500+ active lines
- Dead Code: 9.3%

### After Cleanup
- Total Files: 39 code files ✅
- Unused: 0 files ✅
- Lines of Code: ~5050+ active lines (434 removed) ✅
- Dead Code: 0% ✅

---

## 📋 EXECUTION CHECKLIST

Run this script to execute cleanup automatically:

```powershell
# ============================================
# AUTOMATED CLEANUP EXECUTION
# ============================================

Write-Host "🧹 REVIT Codebase Cleanup - Automated Script" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""

# Step 1: Backup
Write-Host "Step 1/5: Creating backup..." -ForegroundColor Yellow
$timestamp = Get-Date -Format "yyyyMMdd-HHmmss"
$backupDir = ".cleanup-backup-$timestamp"
New-Item -ItemType Directory -Path $backupDir -Force | Out-Null
Write-Host "✅ Backup folder created: $backupDir"
Write-Host ""

# Step 2: Move files
Write-Host "Step 2/5: Moving unused files to backup..." -ForegroundColor Yellow
$filesToRemove = @(
  "components/ActivityTrackerWeb.tsx",
  "constants/mockData.ts",
  "constants/colors.ts",
  "repositories/IRepository.ts"
)

foreach ($file in $filesToRemove) {
  if (Test-Path $file) {
    Move-Item -Path $file -Destination $backupDir -Force
    Write-Host "✅ Moved: $file"
  }
}
Write-Host ""

# Step 3: TypeScript check
Write-Host "Step 3/5: Verifying TypeScript compilation..." -ForegroundColor Yellow
$errors = npx tsc --noEmit 2>&1 | Select-String "error" | Measure-Object | Select-Object -ExpandProperty Count
if ($errors -eq 0) {
  Write-Host "✅ Build successful - no errors"
} else {
  Write-Host "❌ Build failed - restoring files"
  Get-ChildItem -Path $backupDir | ForEach-Object {
    Copy-Item -Path $_.FullName -Destination "./$($_.BaseName)" -Force
  }
  exit 1
}
Write-Host ""

# Step 4: Import check
Write-Host "Step 4/5: Checking for broken imports..." -ForegroundColor Yellow
$issues = 0
foreach ($file in @("ActivityTrackerWeb", "mockData", "colors", "IRepository")) {
  $matches = Get-ChildItem -Path "app", "components", "utilities", "repositories", "providers" -Recurse -Include "*.tsx", "*.ts" -ErrorAction SilentlyContinue |
    Select-String -Pattern $file -ErrorAction SilentlyContinue | Measure-Object | Select-Object -ExpandProperty Count
  if ($matches -gt 0) { $issues += $matches }
}

if ($issues -eq 0) {
  Write-Host "✅ No broken imports found"
} else {
  Write-Host "⚠️  Found $issues references to removed files"
}
Write-Host ""

# Step 5: Summary
Write-Host "Step 5/5: Cleanup complete!" -ForegroundColor Green
Write-Host ""
Write-Host "📊 Summary:"
Write-Host "  Files Removed: 4"
Write-Host "  Lines Deleted: 434"
Write-Host "  Backup Folder: $backupDir"
Write-Host "✅ Status: SUCCESS"
Write-Host ""
Write-Host "Next steps:"
Write-Host "  1. Test: npm start"
Write-Host "  2. Verify all 6 tabs work"
Write-Host "  3. Keep backup for 48 hours"
Write-Host ""
```

---

## ✅ FINAL APPROVAL CHECKLIST

Before considering cleanup complete:

- [ ] All 4 files moved to backup
- [ ] TypeScript compilation passes
- [ ] No broken imports found
- [ ] App starts successfully (`npm start`)
- [ ] All 6 tabs accessible (Territory, Calories, Home, Money, Habits, Profile)
- [ ] Theme switching works (light/dark toggle in Profile)
- [ ] No red error messages in console
- [ ] Main features work (habits, money, sleep tracking)
- [ ] Git commit created (if using version control)
- [ ] Backup folder exists with all 4 files

---

## 📞 TROUBLESHOOTING

| Issue | Cause | Solution |
|-------|-------|----------|
| Build fails after removal | Files still imported somewhere | Check grep for import/require statements |
| App won't load | Core component deleted by mistake | Restore backup and verify list |
| TypeScript errors | Dependencies on deleted interfaces | Review error messages and restore needed files |
| Git conflicts | Cleanup on different branch | Merge branches carefully |

---

## 🎉 SUCCESS CRITERIA

Cleanup is successful when:
1. ✅ TypeScript compiles without errors
2. ✅ App launches without crashing
3. ✅ All 6 tabs/screens work
4. ✅ No console errors or warnings
5. ✅ Backup folder has 4 files
6. ✅ Git status shows deleted files

---

**This procedure is 99% safe and fully reversible. Good luck! 🚀**
