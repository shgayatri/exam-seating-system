Module 5: Invigilator Management Requirements

## 1. Module Name
Invigilator Management (`invigilator-requirements.md`)

## 2. Purpose
The Invigilator Management module manages faculty/staff invigilation rosters, assigns invigilators to examination halls, enforces duty distribution rules, and tracks invigilation schedules.

## 3. Actors Involved
* **Exam Coordinator / Admin:** Assigns invigilators to halls, manages faculty availability, and balances invigilation workloads.
* **Invigilator / Faculty Member:** Views personal duty schedules and hall allocations.

## 4. Functional Requirements
* **Faculty / Invigilator Roster:** Maintain a database of eligible faculty members, teaching assistants, or invigilation staff.
* **Automated & Manual Duty Assignment:** Automatically or manually assign available invigilators to allocated exam halls for specific dates/sessions.
* **Invigilator-to-Hall Ratio Enforcement:** Assign invigilators based on room capacity guidelines (e.g., 1 invigilator per 30 students, 2 per large hall).
* **Duty Conflict Checking:** Prevent assigning an invigilator to multiple halls at the exact same session or during leave dates.
* **Schedule Viewing & Notices:** Provide individual duty slips and master invigilation duty charts.

## 5. Admin Actions
* Import/add invigilator records.
* Set invigilator availability status or record approved leaves.
* Execute auto-assignment of invigilators to scheduled exam halls.
* Override, swap, or reassign invigilator hall allocations manually.

## 6. Data / Information Required
* Faculty Info: Staff ID, Full Name, Department, Designation, Email, Mobile Number.
* Availability Details: Leave Status, Max Duty Hours Allowed, Special Exemptions.
* Duty Allocation Details: Allocation ID, Exam Session ID, Room ID, Assigned Date, Duty Role (Primary / Relief / Chief Superintendent).

## 7. Validations
* Staff ID and Email must be unique across all invigilators.
* An invigilator cannot be assigned to two separate halls during the same exam session time slot.
* Invigilators on marked leave cannot be auto-assigned to exam duties.

## 8. Important Business Rules
* A hall with allocated students must have at least one primary invigilator assigned prior to exam commencement.
* Subject teachers should ideally not be assigned as primary invigilators in halls where their own subject exam is being conducted (To Be Decided: Hard constraint vs Soft constraint).
* Duty distribution should be balanced evenly across available faculty members.

## 9. Edge Cases
* Emergency invigilator absence on exam day requiring instant substitution.
* Large auditoriums requiring 3+ invigilators vs small 15-seat rooms requiring 1 invigilator.
* Faculty member assigned to invigilate while having an exam evaluation conflict.

## 10. Dependencies on Other Modules
* **Admin / Authentication Module:** Faculty log in using credentials linked to their staff profile.
* **Exam Management Module:** Duty assignments are bound to specific exam dates and time sessions.
* **Classroom / Hall Management Module:** Invigilators are physically assigned to configured active halls.

## 11. Expected Inputs and Outputs
* **Inputs:** Staff profiles, leave records, duty ratio rules, room list per session.
* **Outputs:** Master Invigilation Chart, Individual Duty Orders, Room-wise Duty Sheets.