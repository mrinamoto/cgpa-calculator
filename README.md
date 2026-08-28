# CGPA Calculator

**Created by Ann Noor Muhammad Mrinmoy**

A polished, frontend-only academic performance dashboard for weighted GPA/CGPA calculation, semester history, analytics, target planning, What-If simulation, custom grading scales, printing, CSV export, and local data backup.

## Project Overview

CGPA Calculator is a React + Vite single-page application for students who need more than a basic classroom calculator. It calculates credit-weighted semester GPA and cumulative CGPA, keeps saved semester snapshots in the browser, visualizes progress, and helps plan future academic targets without any backend or external database.

The application title and creator attribution are visible in the main header and in printable results.

## Main Features

- Dynamic Add Course / Remove Course workflow
- Editable course names
- Decimal course-credit support
- Configurable grade dropdown
- Correct weighted Semester GPA
- Correct weighted Overall CGPA
- First-semester mode
- Live result updates
- Previous-credit validation
- Semester and total quality points
- Academic comparison and progress indicator
- Save semester history to localStorage
- View, Load, Duplicate, and Delete saved semesters
- Historical grade-point stability after grading-scale changes
- Light and dark themes
- Responsive desktop, tablet, and mobile layouts
- Toast feedback and accessible confirmation dialogs

## Advanced Features

- Semester GPA trend chart
- Overall CGPA progression chart
- Credits-per-semester bar chart
- Text summaries next to charts for accessibility
- Highest-semester analysis
- One-, two-, and three-semester Target CGPA Planner
- Impossible-target detection using the active maximum GPA
- What-If grade simulation that does not overwrite actual data
- Target Semester GPA comparison
- Custom grading scale editor with validation
- CSV export with UTF-8 support and proper escaping
- JSON backup/export and validated import
- A4 Print / Save as PDF workflow
- Copy Summary action
- Reduced-motion support

## Technology Stack

- React
- Vite
- JavaScript (ES modules)
- Modern CSS
- Lucide React icons
- Recharts
- Browser localStorage

No backend, authentication service, Firebase, database server, or external API is required.

## Semester GPA Formula

```text
Semester GPA = Σ(Course Credit × Grade Point) / Σ(Course Credit)
```

The calculation is weighted by credit. A higher-credit course has proportionally more influence than a lower-credit course.

Example:

```text
Course 1: 4 credits × 4.00 = 16.00 quality points
Course 2: 1 credit  × 2.00 =  2.00 quality points

Semester GPA = 18.00 / 5 = 3.60
```

A simple average `(4.00 + 2.00) / 2 = 3.00` would be incorrect because the credits are different.

## Overall CGPA Formula

```text
Previous Quality Points = Previous CGPA × Previous Credits
Current Quality Points  = Semester GPA × Semester Credits

Overall CGPA =
(Previous Quality Points + Current Quality Points)
/ (Previous Credits + Semester Credits)
```

The application does **not** calculate cumulative CGPA with `(previousCGPA + semesterGPA) / 2`.

For non-first-semester mode, previous completed credits must be greater than zero because the previous CGPA needs a mathematical weight.

## Target CGPA Formula

```text
Required Future GPA =
[Target CGPA × (Current Credits + Future Credits)
 - (Current CGPA × Current Credits)]
/ Future Credits
```

The planner validates current CGPA, current credits, future credits, and target CGPA. If the required GPA is higher than the active grading-scale maximum, the UI shows a clear **Not achievable** state instead of presenting the raw number as a valid goal.

The 2- and 3-semester modes use the same planned credits per semester and calculate the required average GPA across the combined planned future credits.

## Custom Grading Scale

Settings contains a draft-based grading-scale editor. Changes are validated before they are saved.

Validation prevents:

- empty grade labels
- duplicate grade labels, including case-insensitive duplicates
- negative grade points
- grade points above the application's safety limit of 10
- a scale where every grade point is zero

The maximum possible GPA used by progress indicators, validation, charts, and target planning is derived from the highest valid grade point in the active scale.

## History Safety

Every saved semester stores:

- unique ID
- semester name
- optional academic year
- saved date/time
- course names
- course credits
- grade labels
- grade points
- semester GPA
- previous CGPA and credits where applicable
- overall CGPA
- current and total credits
- semester and total quality points
- first-semester flag
- grading-scale snapshot

History sanitization recomputes saved GPA/CGPA from the stored course grade points and credits. This avoids trusting stale or malformed stored summary values.

Changing the active grading scale later does not rewrite saved historical course grade points. Loading an older semester into the calculator initially preserves those saved grade points; changing a loaded grade switches that row back to the active scale.

## Analytics

The Analytics tab contains three responsive charts:

1. Semester GPA Trend
2. Overall CGPA Progression
3. Credits per Semester

Saved semesters are displayed chronologically by saved date. GPA chart axes start at zero and use the active maximum GPA. If an older saved result is higher because it came from a previous grading scale, the axis extends enough to avoid clipping that historical result.

Each graph also has a nearby text summary so important academic information is not available only through visual chart elements.

## What-If Simulator

What-If Analysis creates a temporary simulation from the current calculator rows.

It shows:

- Actual Semester GPA
- What-If Semester GPA
- What-If Overall CGPA
- difference versus the optional Target Semester GPA

Simulation changes do not modify the current calculator rows and do not change saved semester history. A Reset Projection button restores the simulator to the current input values.

## Print / Save as PDF

Click **Print / PDF** to open the browser's print dialog. The project intentionally uses the browser print engine instead of a heavy PDF dependency.

The print sheet includes:

- CGPA Calculator
- Created by Ann Noor Muhammad Mrinmoy
- semester name
- optional academic year
- course table
- credits
- grades
- grade points
- quality points
- Semester GPA
- Previous CGPA
- Overall CGPA
- Previous Credits
- Semester Credits
- Total Credits
- generated date/time

`src/styles/print.css` uses `@media print` and A4 portrait styling. In Chrome or Edge, choose **Save as PDF** from the print destination when a PDF file is needed.

## CSV Export

CSV export is generated entirely in the browser.

It:

- wraps every value in quotes
- doubles embedded quote characters
- safely handles commas in course names
- uses CRLF rows
- adds a UTF-8 BOM to improve compatibility with spreadsheet applications and Bangla/Unicode text

## JSON Backup and Import

Settings → **Export Data** creates `cgpa-calculator-backup.json` containing history, grading scale, theme, export date, and backup version.

Import validates the backup before replacement. Invalid JSON or unsupported structures show an error toast instead of crashing the application. A confirmation dialog is required before current saved data is replaced.

## localStorage

The application persists data with these keys:

```text
cgpaCalculator.history
cgpaCalculator.gradeScale
cgpaCalculator.theme
```

`storage.js` safely handles missing keys, malformed JSON, browser storage exceptions, and cleared storage. Invalid stored history/scale values are normalized to safe data before the UI uses them.

Because localStorage belongs to the current browser/profile/site origin, clearing browser site data also removes saved application data unless it was exported as a backup first.

## Responsive Design

The interface is designed for approximately:

- 1440px desktop
- 1024px laptop/tablet landscape
- 768px tablet
- 430px mobile
- 375px mobile

Desktop uses a two-column calculator/result layout. Smaller screens become single-column. Course-table rows become labeled cards on phones. At narrow mobile widths the main navigation becomes a compact 2×2 grid instead of an unusable horizontal desktop bar.

## Accessibility

The project includes:

- semantic labels for inputs
- `aria-label` for icon-only controls
- keyboard focus indicators
- accessible dialog roles
- Escape-key dialog closing
- focus restoration after dialogs close
- accessible confirmation dialogs with Escape handling and keyboard focus trapping
- progress-bar semantics
- chart text summaries
- light/dark contrast-aware CSS variables
- `prefers-reduced-motion` support

## Project Structure

```text
src/
  components/
    AnalyticsDashboard.jsx
    ConfirmDialog.jsx
    CourseTable.jsx
    Header.jsx
    HistoryDetails.jsx
    NavigationTabs.jsx
    ResultSummary.jsx
    SemesterHistory.jsx
    SettingsModal.jsx
    TargetPlanner.jsx
    Toast.jsx
    WhatIfSimulator.jsx
  data/
    defaultGradeScale.js
  hooks/
    useLocalStorage.js
    useModalKeyboard.js
  styles/
    app.css
    globals.css
    print.css
  utils/
    dataValidation.js
    exportUtils.js
    gpaCalculations.js
    storage.js
  App.jsx
  main.jsx

tests/
  calculations.mjs
  audit.mjs
```

## Installation

Requirements: a current Node.js release supported by the included Vite version and npm.

```bash
npm install
npm run dev
```

Vite prints the local development URL in the terminal.

## Tests

Run the calculation and data-integrity audit tests:

```bash
npm test
```

Individual commands:

```bash
npm run test:math
npm run test:audit
```

The tests cover weighted GPA, cumulative CGPA, first-semester logic, required future GPA, decimal credits, F grades, custom maximum GPA, historical grade-point preservation, grading-scale validation, history normalization, malformed JSON fallback, strict backup validation, and CSV escaping.

## Production Build

```bash
npm run build
```

Preview the production output:

```bash
npm run preview
```

Vite generates the production files in `dist/`.

## Screenshots Placeholder

For a GitHub/portfolio page, add screenshots after running the project locally:

```text
screenshots/
  dashboard-light.png
  dashboard-dark.png
  history.png
  analytics.png
  planner.png
```

## Future Improvements

Possible future extensions include variable credit loads for each future planning semester, optional course templates, pass/fail course rules, PWA installation, richer analytics filters, automated browser end-to-end tests, and optional cloud synchronization if a backend is intentionally added later.
