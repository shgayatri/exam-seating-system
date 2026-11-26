Module 6: Seating Arrangement Requirements

## 1. Module Name
Seating Arrangement (`seating-requirements.md`)

## 2. Purpose
The Seating Arrangement module executes core student allocation logic, places students into physical classroom seats according to seating rules, provides interactive review/modification capabilities, and handles dynamic plan regeneration.

## 3. Actors Involved
* **Exam Coordinator / Admin:** Triggers automated seating generation, reviews interactive arrangements, performs manual drag-and-drop swaps, and finalizes seating plans.

## 4. Functional Requirements
* **Automated Seating Allocation Engine:** Execute seating placement logic for selected exam sessions using available halls and eligible students.
* **Strict Unique Assignment:** Ensure zero duplicate seat allocations (1 student = 1 seat, 1 seat = max 1 student).
* **Visual Seating Canvas:** Interactive UI rendering real-time grid views of classrooms (Row x Column) with student badges (Roll No, Course, Color Codes).
* **Manual Override & Swap:** Allow admins to drag-and-drop or select two students to swap seats, or manually move a student to an unassigned seat.
* **Conflict & Warning Flags:** Real-time visual highlights for rule violations resulting from manual swaps (e.g., adjacent students of same branch).
* **Plan Locking & Regeneration:** Support full plan regeneration, room-specific regeneration, or locking finalized plans to freeze changes.

## 5. Admin Actions
* Initiate auto-allocation process for an exam session.
* Select participating classrooms and student cohorts for allocation.
* Interactively move, swap, or reassign students on the visual seating map.
* Undo/Redo seating placement edits.
* Confirm, lock, and publish final seating arrangements.

## 6. Data / Information Required
* Execution Context: Exam Session ID, Selected Room IDs, Selected Course/Branch Filters.
* Allocation Record: Mapping ID, Exam Session ID, Student ID, Room ID, Row Index, Column Index, Seat Label/Number, Allocation Mode (Auto / Manual), Lock Status.

## 7. Validations
* Total active room capacity must equal or exceed candidate count before allocation begins.
* Manual seat assignment cannot place a student into an inactive or damaged seat.
* Manual drag-and-drop cannot assign two students to the exact same physical seat position.

## 8. Important Business Rules
* Once an allocation plan is marked as "Finalized/Locked", further automatic regeneration is prevented unless explicitly unlocked by an authorized admin.
* Any manual override performed by an admin must be flagged with an "Is_Manually_Modified" attribute for audit trail purposes.
* Unallocated students (if total capacity was insufficient) must be clearly flagged in an "Unassigned Candidates" queue for emergency allocation.

## 9. Edge Cases
* Mid-generation system failure or timeout handling for multi-thousand student datasets.
* Dynamic room removal (e.g., Room 201 rendered unusable 10 minutes before exam) requiring partial redistribution of candidates.
* Left-over single student from a branch placed at the end of allocation.

## 10. Dependencies on Other Modules
* **Student Management Module:** Supplies candidate source list.
* **Exam Management Module:** Defines session timeframe and target subjects.
* **Classroom / Hall Management Module:** Supplies physical grid targets (rooms, rows, cols).
* **Seating Rules / Constraints Module:** Provides rules (alternate seating, branch separation logic).

## 11. Expected Inputs and Outputs
* **Inputs:** Target Exam Session ID, Selected Rooms, Applied Rule Configuration.
* **Outputs:** Complete Seat Assignment Table, Interactive Visual Grid Layouts, Unallocated Student Notifications.