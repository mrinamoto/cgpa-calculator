# CGPA Calculator — Project Guide

**Created by Ann Noor Muhammad Mrinmoy**

This guide explains the final project in simple but technically correct language for university demonstration, GitHub documentation, and viva preparation.

## 1. Project Overview

CGPA Calculator is a frontend-only academic performance application. Students enter courses, credits, and grades. The app calculates a weighted Semester GPA and, when previous academic information is supplied, a weighted Overall CGPA. It also saves semester history, displays charts, simulates grade changes, calculates future target requirements, and exports results.

## 2. Problem the Project Solves

A basic GPA calculator usually handles only one calculation and may not preserve anything after refresh. This project combines correct mathematics, browser persistence, semester history, visual analytics, future planning, export, and responsive design in one application.

## 3. Main Features

- Dynamic courses
- Decimal credit input
- Custom grading scale
- Weighted Semester GPA
- Weighted Overall CGPA
- First-semester mode
- Quality points
- Semester history
- History detail/load/duplicate/delete
- Analytics charts
- Target CGPA Planner
- What-If Analysis
- Light/dark theme
- CSV export
- Print / Save as PDF
- JSON backup/import
- Responsive layout

## 4. Technology Used

- **React:** component-based interactive UI
- **Vite:** development server and production build tool
- **JavaScript:** calculations, validation, browser APIs, state logic
- **CSS:** layout, themes, responsive behavior, print styling
- **Lucide React:** interface icons
- **Recharts:** line and bar charts
- **localStorage:** browser-side persistence

## 5. Why React Was Selected

The application contains many state-driven areas: course rows, previous records, results, history, settings, tabs, dialogs, simulations, and themes. React makes it practical to split these into reusable components while keeping the UI synchronized with state.

## 6. Why No Backend or Database Is Required

This version is designed for local single-user academic tracking. It does not need accounts, shared records, or a central server. All calculations happen in the browser and saved data is kept in localStorage. This keeps deployment simple and removes database/server configuration.

## 7. What localStorage Is

localStorage is a browser storage system that stores key/value strings for a website. Data survives a normal refresh and browser restart until the user clears the site data. The project serializes JavaScript values to JSON before saving them.

Persistent keys are:

```text
cgpaCalculator.history
cgpaCalculator.gradeScale
cgpaCalculator.theme
```

## 8. Project Folder Structure

```text
src/
  components/   UI components
  data/         default grading scale
  hooks/        reusable localStorage and modal-keyboard hooks
  styles/       global, app, and print CSS
  utils/        calculations, validation, storage, export helpers
  App.jsx       main application coordinator
  main.jsx      React entry point

tests/
  calculations.mjs
  audit.mjs
```

## 9. App.jsx Responsibility

`App.jsx` coordinates the main application state. It connects calculator inputs to calculation utilities, validates previous records, saves history, loads saved semesters, controls tabs/modals, performs backup/import actions, prepares print snapshots, and sends props to reusable components.

It does not duplicate the mathematical formulas; those remain in utility files.

## 10. Component Responsibilities

- `Header.jsx`: title, creator attribution, subtitle, theme button, Settings button.
- `NavigationTabs.jsx`: Calculator, History, Analytics, Goal Planner navigation.
- `CourseTable.jsx`: course rows, credit input, grade dropdown, grade point, quality points.
- `ResultSummary.jsx`: live GPA/CGPA cards, credits, quality points, comparison, progress, actions.
- `SemesterHistory.jsx`: saved semester cards and main actions.
- `HistoryDetails.jsx`: saved-semester detail modal and stable stored course values.
- `AnalyticsDashboard.jsx`: GPA, CGPA, and credit charts plus textual summaries.
- `TargetPlanner.jsx`: required future GPA calculation and result classification.
- `WhatIfSimulator.jsx`: independent projected grade scenario.
- `SettingsModal.jsx`: validated custom grading scale and data tools.
- `ConfirmDialog.jsx`: accessible confirmation for destructive/replacement actions.
- `Toast.jsx`: short non-blocking feedback.
- `useModalKeyboard.js`: shared Escape-key, focus-trap, top-modal, and focus-restoration behavior for dialogs.

## 11. Course Row Logic

A course object normally contains:

```text
id
name
credit
grade
```

When a saved historical semester is loaded, a temporary `gradePointOverride` can also be present. This preserves the saved historical grade point even when the current grading scale has changed. If the user changes the grade in that row, the override is removed and the active grading scale is used again.

## 12. Grade Dropdown Logic

The dropdown options come from the active custom grading scale. The selected label is matched to its numeric grade point in `gpaCalculations.js`.

If a loaded historical grade no longer exists in the active scale, the row can temporarily display that saved grade with its stored point so the loaded result does not immediately change.

## 13. Semester GPA Formula

```text
Semester GPA = Σ(Credit × Grade Point) / Σ(Credit)
```

Example:

```text
4 credits × 4.00 = 16.00
1 credit  × 2.00 =  2.00
Total quality points = 18.00
Total credits = 5
GPA = 18 / 5 = 3.60
```

## 14. Why GPA Must Be Weighted by Credit

A 4-credit course has four times the academic weight of a 1-credit course. Giving both courses equal weight with a simple average would produce a mathematically incorrect GPA whenever credits differ.

## 15. Overall CGPA Formula

```text
Previous Quality Points = Previous CGPA × Previous Credits
Current Quality Points = Semester GPA × Semester Credits

Overall CGPA =
(Previous Quality Points + Current Quality Points)
/ (Previous Credits + Semester Credits)
```

## 16. Why Previous Completed Credits Are Required

Previous CGPA is already an average. It does not tell us how much academic work created that average. Previous completed credits provide its weight. Multiplying previous CGPA by previous credits reconstructs the previous quality-point total.

In non-first-semester mode the final project requires previous completed credits to be greater than zero.

## 17. Quality Points

For each course:

```text
Quality Points = Course Credit × Grade Point
```

The result summary shows both semester quality points and total cumulative quality points when a valid previous record exists.

## 18. History System

A valid saved semester is converted into a snapshot and placed in the history array. The history array is persisted to localStorage by the custom hook.

Duplicate semester names are automatically given a safe numbered suffix such as `Fall 2026 (2)` instead of silently overwriting another result.

## 19. Historical Mathematics Safety

`dataValidation.js` sanitizes history before the UI uses it. It recalculates Semester GPA from saved course credits and saved grade points. It also recalculates Overall CGPA from the saved previous record and recalculated current semester values.

This protects the UI from stale or manually corrupted summary values in localStorage while keeping the original stored course grade points stable.

## 20. Graph System

`AnalyticsDashboard.jsx` transforms sanitized history into Recharts data with:

```text
semester
GPA
CGPA
Credits
```

Saved dates are used for chronological ordering. GPA/CGPA charts start at 0. Their upper Y-axis bound uses the active maximum GPA, but expands if an older historical result would otherwise be clipped.

## 21. Chart Accessibility

Charts are visual, so each chart card also contains a nearby text summary. This means important information such as latest GPA, highest semester, and cumulative direction is still available without interpreting the chart itself.

## 22. Custom Grading Scale

`SettingsModal.jsx` edits a local draft first. The application validates the draft before saving it to localStorage.

The scale rejects:

- blank labels
- duplicate labels
- negative points
- points above 10
- an all-zero scale

Grade labels are normalized to uppercase. The highest configured point becomes the active maximum GPA.

## 23. What-If Simulator

What-If Analysis creates a separate copy of current courses in its own component state. Changing a grade there only changes the projected result.

It shows:

- Actual Semester GPA
- What-If Semester GPA
- What-If Overall CGPA
- Difference vs Target Semester GPA

The main course table and saved history are not modified.

## 24. Target CGPA Calculation

```text
Required Future GPA =
[Target CGPA × (Current Credits + Future Credits)
 - (Current CGPA × Current Credits)]
/ Future Credits
```

This is the normal cumulative formula rearranged to solve for the unknown future GPA.

## 25. Target Impossibility Detection

The planner compares the calculated required GPA with the maximum GPA from the active grading scale.

If required GPA is greater than the maximum, the app displays **Not achievable** for that credit plan. If the target is already mathematically protected even with the minimum 0.00 future GPA, it displays a secured state instead of showing a confusing negative raw requirement.

## 26. Multi-Semester Target Planning

The planner supports 1, 2, or 3 future semesters. The user enters planned credits per semester. The application multiplies that by the selected number of semesters and calculates the average GPA required across all planned future credits.

It assumes the same planned credit amount each selected semester.

## 27. Print System

`App.jsx` creates a print-only snapshot and `print.css` formats it for A4 portrait printing.

The sheet contains title, creator attribution, semester information, course table, quality points, GPA/CGPA, previous/current/total credits, and generated time.

Normal navigation, modals, toast messages, and editing controls are hidden by `@media print`.

## 28. PDF / Save as PDF Workflow

The project does not add a heavy PDF library. It uses the browser's print engine, which is reliable and works without a backend.

Workflow:

1. Click **Print / PDF**.
2. Browser print dialog opens.
3. Choose **Save as PDF**.
4. Save the file.

## 29. CSV Export

`exportUtils.js` builds CSV content in memory. Every field is quoted and internal quote characters are doubled.

Example:

```text
Compiler "Design", Lab
```

is safely represented inside a CSV cell without breaking the columns. A UTF-8 BOM is included in downloaded CSV files for better Unicode/spreadsheet compatibility.

## 30. JSON Backup

Export Data creates a JSON file containing:

- backup version
- exported date
- history
- grading scale
- theme

## 31. Import Process

The application parses the selected JSON inside `try/catch`. `validateBackupPayload()` confirms the required arrays and validates the grading scale/history.

Only after successful validation does the application show a replacement confirmation dialog. Invalid JSON never reaches the main state and therefore does not crash the app.

## 32. Light and Dark Theme

The theme is stored in localStorage. `App.jsx` applies `data-theme="light"` or `data-theme="dark"` to the root HTML element. CSS variables in `globals.css` provide separate surface, text, border, accent, success, warning, danger, and chart-grid values.

The browser `color-scheme` value is also updated so native form controls better match the selected theme.

## 33. Responsive Design

- Desktop: two-column calculator/result dashboard.
- Under 900px: single-column dashboard and single-column planner/analytics.
- Under 680px: course table headings disappear and rows become labeled cards.
- Under 430px: main navigation becomes a 2×2 grid and What-If/history details stack further.
- Around 375px: spacing and card padding are reduced while touch targets remain usable.

## 34. Validation

Important validation includes:

- course credit greater than 0 and no more than 10
- course grade must resolve to a valid point
- Previous CGPA inside the active scale maximum
- previous completed credits greater than 0 for non-first-semester mode
- paired previous CGPA/credit entry
- valid target-planner values
- valid target semester GPA
- valid grading scale
- valid backup JSON structure

Invalid output is displayed as a dash (`—`) or a clear error state instead of `NaN` or `Infinity`.

## 35. Important React Hooks

- `useState`: stores changing UI state.
- `useMemo`: calculates derived values only when relevant dependencies change.
- `useEffect`: applies theme, manages print cleanup, handles dialog keyboard behavior, and persists localStorage through the custom hook.
- `useRef`: stores toast timers and dialog DOM references.
- `useLocalStorage`: connects React state with safe browser persistence.
- `useModalKeyboard`: centralizes keyboard behavior for accessible dialogs so nested confirmations do not close the wrong modal.

## 36. How Calculations Are Separated from UI

`src/utils/gpaCalculations.js` contains the mathematical functions:

- `calculateQualityPoints()`
- `calculateSemesterGPA()`
- `calculateOverallCGPA()`
- `calculateRequiredFutureGPA()`
- `getMaxGpa()`
- `resolveCourseGradePoint()`

Components call these functions instead of repeating formulas.

## 37. Data Validation Utility

`src/utils/dataValidation.js` contains grading-scale normalization, history sanitization, historical recomputation, legacy snapshot fallback, and backup validation. This keeps defensive data logic out of visual components.

## 38. localStorage Safety

`storage.js` catches JSON parsing errors and browser storage exceptions. Missing/malformed values fall back safely.

`useLocalStorage.js` initializes React state with the safe loader and writes state updates back using the safe storage helper.

`useModalKeyboard.js` traps Tab focus inside the top-most open dialog, supports Escape, and restores focus after a dialog closes.

## 39. How to Run the Project

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

## 40. How to Test and Build

Run the audit tests:

```bash
npm test
```

Build production files:

```bash
npm run build
```

Preview the built version:

```bash
npm run preview
```

## 41. How to Modify the Default Grade Scale

Edit:

```text
src/data/defaultGradeScale.js
```

Each grade entry has:

```text
id
label
point
```

For normal use, students should change the scale from the Settings UI instead of editing source code.

## 42. How to Change Design or Colors

Main theme variables are in:

```text
src/styles/globals.css
```

Layout/component styling is in:

```text
src/styles/app.css
```

A4 output is controlled by:

```text
src/styles/print.css
```

## 43. Automated Audit Tests

`tests/calculations.mjs` verifies mathematical behavior such as:

- weighted GPA with equal credits
- weighted GPA with different credits
- decimal credits
- F = 0 quality points
- weighted Overall CGPA
- first-semester behavior
- invalid missing previous credits
- target equal to current CGPA
- easy target
- impossible 4.00 target
- custom 5.00 maximum
- saved grade-point override

`tests/audit.mjs` verifies:

- duplicate grading labels
- negative grading values
- invalid all-zero scale
- custom scale normalization
- historical GPA/CGPA recomputation
- invalid history rejection
- strict backup validation, including rejection of partially invalid history
- malformed JSON fallback
- CSV comma/quote escaping

## 44. Common Errors and Solutions

### `npm` is not recognized
Install Node.js, then close and reopen VS Code/terminal.

### PowerShell blocks `npm.ps1`
Use `npm.cmd install` and `npm.cmd run dev`, or adjust PowerShell execution policy if your environment permits it.

### Port is already in use
Use the URL Vite prints. If required, stop the process already using the port.

### Charts are empty
Save at least one valid semester. Analytics intentionally shows an empty-state card before history exists.

### CGPA looks wrong
Verify both Previous CGPA and Previous Completed Credits. CGPA cannot be weighted accurately from the previous CGPA alone.

### Imported backup is rejected
Use a JSON backup exported by this app and avoid manually changing its required arrays/grade data.

### Saved data disappeared
localStorage may have been cleared, the site origin may have changed, or another browser/profile may be open. Restore an exported JSON backup if available.

## 45. Future Improvements

Possible extensions include variable future credits per semester, reusable course templates, PWA installation, optional pass/fail rules, richer analytics filters, browser end-to-end test automation, and optional cloud sync if a backend is intentionally introduced.

# Viva Questions and Short Answers

### 1. What is GPA?
GPA is the credit-weighted average of grade points for one semester or academic period.

### 2. What is CGPA?
CGPA is the cumulative credit-weighted average across completed academic credits.

### 3. Why do course credits matter?
Credits define the weight of a course. A higher-credit course contributes more quality points and has more effect on GPA.

### 4. What are quality points?
Quality points are calculated as `course credit × grade point`.

### 5. Why not simply average grade points?
Because courses may have different credits. A simple average incorrectly gives every course the same weight.

### 6. Why are previous completed credits required for CGPA?
Previous CGPA is only an average. Previous credits are required to reconstruct its weight and previous quality-point total.

### 7. What formula does the project use for Overall CGPA?
It adds previous quality points and current quality points, then divides by total previous plus current credits.

### 8. Why did you use React?
The interface has many interactive states and reusable sections. React makes component reuse and state-driven updates easier.

### 9. What is a React component?
A component is a reusable function that receives data through props and returns part of the user interface.

### 10. What is `useState`?
`useState` stores a value that can change and trigger a React re-render.

### 11. What is `useMemo`?
`useMemo` caches a derived value until its dependencies change. The project uses it for calculations and sanitized data.

### 12. What is `useEffect`?
`useEffect` runs side effects after rendering, such as applying the theme or adding/removing dialog keyboard listeners.

### 13. Why use localStorage?
The project needs local persistence after refresh but does not need accounts or a server. localStorage is enough for this use case.

### 14. Why is there no backend?
All features are single-user browser features. Calculations and persistence can be handled locally, so a backend would add unnecessary complexity.

### 15. How does semester history work?
A valid semester is saved as a JSON snapshot inside an array stored in localStorage.

### 16. Why store grade points inside every historical course?
Because the active grading scale may change later. Storing the original grade point prevents historical results from being rewritten.

### 17. What happens if a stored historical GPA is wrong or corrupted?
The history sanitizer recalculates GPA from stored course credits and grade points instead of blindly trusting the stored summary value.

### 18. How are charts generated?
History is transformed into semester/GPA/CGPA/credit objects and passed to Recharts line/bar components.

### 19. Why do GPA charts start at zero?
A zero baseline prevents visual exaggeration and makes the scale easier to interpret academically.

### 20. How does the Target CGPA Planner work?
It rearranges the cumulative weighted-average formula to solve for the future GPA required to reach a selected target.

### 21. How does the app detect an impossible target?
It compares the required future GPA with the maximum grade point in the current grading scale.

### 22. What is What-If Analysis?
It is a temporary grade simulation used to preview projected Semester GPA and Overall CGPA without modifying actual calculator inputs or saved history.

### 23. What is the difference between What-If and History Load?
What-If is temporary simulation only. History Load copies a saved semester into the calculator for editing while initially preserving its saved grade points.

### 24. How is the grading scale validated?
The app rejects blank/duplicate labels, negative points, points above 10, and an all-zero scale before saving.

### 25. How is malformed localStorage handled?
JSON parsing and storage access are wrapped in safe helper functions that return fallback values instead of crashing.

### 26. How is CSV created without a server?
JavaScript creates CSV text, places it in a Blob, creates a temporary object URL, and triggers a browser download.

### 27. How are commas and quotation marks handled in CSV?
Every cell is quoted, and quotation marks inside a value are doubled according to common CSV escaping rules.

### 28. How does PDF export work?
The app creates an A4 print layout and uses the browser's Print → Save as PDF feature.

### 29. How is dark mode implemented?
A theme value in localStorage controls a root `data-theme` attribute. CSS variables provide separate light and dark palettes.

### 30. Why separate mathematical utilities from UI components?
It avoids duplicated formulas, improves maintainability, makes automated testing easier, and keeps visual components focused on presentation.
