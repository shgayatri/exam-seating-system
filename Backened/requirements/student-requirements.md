 Module 2: Student Management Requirements

## 1. Module Name
Student Management (`student-requirements.md`)

## 2. Purpose
The Student Management module manages all student records, course/branch associations, academic years/sections, and enrollment statuses needed to accurately allocate students during examination seating generation.

## 3. Actors Involved
* **Exam Coordinator / Admin:** Uploads, updates, views, validates, and manages student records.

## 4. Functional Requirements
* **Bulk Data Import:** Upload student data via CSV/Excel spreadsheets.
* **Single Student Entry:** Add, edit, or remove individual student records manually.
* **Student Repository & Search:** Filter and search students by Roll Number, Registration Number, Course, Branch, Year, and Section.
* **Duplicate Detection:** Automatic pre-upload check to detect duplicate roll numbers, registration IDs, or conflicting entries.
* **Status Tracking:** Maintain active/eligible vs. ineligible status for students (e.g., detained, absent, suspended).

## 5. Admin Actions
* Import student list files (.csv, .xlsx).
* Validate uploaded student data before committing to database.
* Edit student information (Name, Roll No, Course, Branch, Section, Eligibility).
* Delete individual student records or clear batch data.

## 6. Data / Information Required
* Student Personal Info: First Name, Last Name, Gender.
* Academic Identifiers: Roll Number, Registration / Enrollment ID.
* Academic Grouping: Department / Course (e.g., B.Tech, B.Sc), Branch / Specialization (e.g., CSE, ECE), Academic Year / Semester, Section (e.g., A, B).
* Exam Eligibility Status: Eligible / Detained / Suspended.

## 7. Validations
* Roll Number and Registration Number must be strictly unique within the system.
* Required fields (Roll Number, Course, Branch, Year) cannot be left null or empty.
* Imported CSV/Excel files must strictly match the designated schema header layout.
* Course and Branch values must exist in the system's predefined reference catalog.

## 8. Important Business Rules
* Only students marked as "Eligible" will be processed by the automatic seating arrangement algorithm.
* Students belong to a specific combination of (Course + Branch + Year + Section), which forms the core criteria for anti-cheating separation algorithms.
* Updating a student's roll number or course after a seating plan is finalized will mark the affected seating plan as "Stale / Out of Date".

## 9. Edge Cases
* Student roll numbers containing non-standard alphanumeric formats or special characters.
* Re-importing a CSV file with updated details for existing roll numbers (Merge vs. Overwrite behavior).
* Students enrolled in multiple elective courses across different exam sessions (To Be Decided: Elective mapping model).

## 10. Dependencies on Other Modules
* **Exam Management Module:** Students are assigned to specific exams based on their Course, Branch, and Semester.
* **Seating Arrangement Module:** Core consumer of student lists for seat mapping.

## 11. Expected Inputs and Outputs
* **Inputs:** Bulk Excel/CSV files, manual student forms, search filters.
* **Outputs:** Validated student list, import error logs, duplicate collision reports, clean student master database.