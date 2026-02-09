# 🎮 Habit Section Menu - User Guide

## Visual Flow Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                    HABIT CARD (List or Grid View)              │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │  [🎯 Icon] Habit Title          [✓] [✏️]              │ │
│  │             🔥 5 day streak                             │ │
│  │  ═══════════════════════════════════════════════       │ │
│  │  Habit Grid (completion dots)                          │ │
│  └────────────────────────────────────────────────────────┘ │
│                        ↓                                       │
│                    Tap ✏️ Icon                                 │
│                        ↓                                       │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │  📋 MENU                                                   │ │
│  │  ┌──────────────────────────────────────────────────────┐ │
│  │  │ ✏️ Edit Habit                                       │ │
│  │  ├──────────────────────────────────────────────────────┤ │
│  │  │ 🗑️ Delete Habit (Red)                             │ │
│  │  └──────────────────────────────────────────────────────┘ │
│  └────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
```

---

## 📋 Detailed Features

### 1️⃣ Main Habit Card View
```
┌─────────────────────────────────────────────────────┐
│ [COLOR] Habit Name    🔥 Streak │ [✓] [✏️]│
└─────────────────────────────────────────────────────┘
  [🎯] = Habit icon with habit color background
  [✓]  = Today's completion button
  [✏️] = Pen icon (tap for menu)
```

### 2️⃣ Menu Modal Options
```
When you tap the pen icon (✏️), a menu appears:

┌──────────────────────┐
│ Dialog/Menu Box      │
├──────────────────────┤
│ ✏️ Edit Habit       │  ← Tap to edit
├──────────────────────┤
│ 🗑️ Delete Habit    │  ← Tap to delete (red)
└──────────────────────┘
```

### 3️⃣ Edit Habit Modal
```
┌────────────────────────────────────────────┐
│  ✕  Edit Habit                             │
├────────────────────────────────────────────┤
│                                            │
│  💬 Habit name                             │
│  [________________________] (pre-filled)   │
│                                            │
│  🎨 Select Color                           │
│  [🔵][🟢][🔴][🟡][🟣][🌸]...             │
│                                            │
│  🎯 Select Symbol                          │
│  [🏃][📚][💪][🎵][⭐]...                  │
│                                            │
│  [SAVE CHANGES] button                     │
│                                            │
└────────────────────────────────────────────┘
```

### 4️⃣ Delete Confirmation
```
┌──────────────────────────────────────────┐
│  ⚠️  Delete Habit                        │
├──────────────────────────────────────────┤
│  Are you sure you want to delete          │
│  "Running"? This action cannot be undone  │
├──────────────────────────────────────────┤
│  [Cancel]           [Delete (Red)]       │
└──────────────────────────────────────────┘
```

---

## 🎯 Step-by-Step Usage

### Editing a Habit

**Step 1: Open Menu**
```
Look at your habit card and spot the pen icon (✏️) on the right side
Tap it to open the menu
```

**Step 2: Choose Edit**
```
Tap "✏️ Edit Habit" from the menu
The Edit modal opens with your current habit details
```

**Step 3: Modify**
```
- Change the title in the text field
- Select a new color from the color palette
- Choose a new icon from the icon selector
```

**Step 4: Save**
```
Tap "SAVE CHANGES" button
Modal closes and your habit updates instantly
```

---

### Deleting a Habit

**Step 1: Open Menu**
```
Tap the pen icon (✏️) on your habit card
```

**Step 2: Choose Delete**
```
Tap "🗑️ Delete Habit" (shown in red)
A confirmation dialog appears
```

**Step 3: Confirm**
```
Read the warning message
Tap "Delete" button to permanently delete
Or tap "Cancel" to keep the habit
```

**Step 4: Done**
```
If confirmed, the habit and all its history are removed
The habit disappears from your list immediately
```

---

## ⚙️ Technical Info

### Data Being Updated

**When you EDIT:**
- ✅ Habit title
- ✅ Habit color
- ✅ Habit icon
- ✅ Keeps: Streak, completed count, logs

**When you DELETE:**
- 🗑️ Removes: Habit from list
- 🗑️ Removes: All completion logs
- 🗑️ Removes: Habit streak
- ⚠️ **Cannot be undone!**

---

## 🎨 Visual Styling

### Menu Button (Pen Icon)
- **List View**: 32×32 px, right-aligned
- **Card View**: 24×24 px, top-right corner
- **Color**: Secondary text color
- **Background**: Semi-transparent white

### Menu Modal
- **Background**: App secondary background
- **Border**: App border color
- **Rounded**: 12px radius
- **Shadow**: Subtle drop shadow

### Delete Button
- **Color**: Red (#FF6B6B)
- **Style**: Destructive
- **Icon**: Material delete icon

---

## 💾 Data Persistence

All changes are automatically saved to your device:
- ✅ Edit changes persist immediately
- ✅ Deleted habits are gone permanently
- ✅ Completion logs preserved for edited habits
- ✅ Works offline - no internet required

---

## ❓ FAQ

**Q: Can I undo a deleted habit?**
A: No, deletion is permanent. Make sure you want to delete before confirming.

**Q: What happens to my habit's completion history when I edit?**
A: Your streak and all completion logs are preserved. Only the visible details change.

**Q: Can I edit habit streaks?**
A: No, streaks are calculated automatically based on your completion logs.

**Q: Does the pen icon appear on all habit cards?**
A: Yes, both in List view and Card view modes.

**Q: What if I accidentally tap the pen icon?**
A: Just tap outside the menu to close it. The menu will disappear.

---

## 🚀 Pro Tips

1. **Quick Edit**: If you just need to change the color or icon, use the pen menu instead of tapping the full habit card

2. **Habit Management**: Use delete to remove habits you no longer track, keeping your list focused

3. **Color Coding**: Assign different colors to build visual organization (blue for exercise, green for health, etc.)

4. **Icon Selection**: Choose icons that visually represent your habit for quick recognition

5. **Backup First**: If you're deleting an important habit, consider taking a screenshot of its stats first

---

## 🐛 Troubleshooting

**Menu not appearing?**
- Make sure you're tapping the pen icon (not the habit card itself)
- The icon should be on the right side of the habit card

**Edit modal not saving?**
- Make sure you've entered a habit name
- Make sure you've selected an icon
- Try again - check for any error messages

**Habit not deleted?**
- Make sure you confirmed the deletion dialog
- Tap "Delete" on the red confirmation button

**Changes not saving?**
- Check your device storage isn't full
- Try closing and reopening the app
- Report the issue if it persists

---

## 📞 Support

If you encounter any issues:
1. Check the troubleshooting section above
2. Verify you're on the latest version
3. Report the issue with:
   - Device type
   - Operating system
   - What you were trying to do
   - What went wrong
