# Exam Seating System frontend

The application lives in `frontend/`. From this directory, run:

```powershell
npm run dev
```

The command starts the actual React app in `frontend/frontend`, not the unused
Vite starter that was previously in this directory. The nested app's `build`,
`lint`, and `preview` commands are also available through this package.

The API defaults to `http://localhost:5000/api`, matching the backend. To use a
different API address, set `VITE_API_BASE_URL` in the nested frontend's `.env`
file.

Start the backend separately from the repository root with `npm start`, or from
`Backened/` with `npm start`.

To load repeatable demo data (two courses, 16 students, two rooms, and a demo
exam), run `npm run seed` from `Backened/` after creating an active admin. Open
the printed exam ID in the app and click **Generate Seating**; the demo does not
pre-assign courses or rooms to the exam.

The generator includes all eligible students when no course filter is selected
and automatically uses active classrooms that are not booked by an overlapping
exam. If the real rooms do not have enough seats, Exam Detail asks an admin for
an actual room number and its rows/columns, creates and assigns that room, then
retries generation.

## Importing students

On the Students page, download the CSV template or upload a `.csv`, `.xlsx`, or
`.xls` file (maximum 5 MB, 5000 students). Required columns are `rollNo`,
`registrationNo`, `firstName`, and `courseCode`; `lastName`, `gender`, `year`,
`semester`, `section`, and `eligibilityStatus` are optional. `courseCode` must
match a course already added on the Courses page. The entire file is validated
before import, so duplicate identifiers or invalid rows reject the batch
without partially importing students.
