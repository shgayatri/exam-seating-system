Module 3: Exam Management Requirements

## 1. Module Name
Exam Management (`exam-requirements.md`)

## 2. Purpose
The Exam Management module defines, schedules, and organizes academic examinations, subjects, time slots, and exam sessions. It establishes the master schedules against which seating arrangements are generated.

## 3. Actors Involved
* **Exam Coordinator / Admin:** Creates exam series, defines exam dates and sessions, attaches eligible courses/branches, and locks exam schedules.

## 4. Functional Requirements
* **Exam Series Creation:** Group exams into mid-terms, finals, supply exams, or semester evaluations.
* **Subject & Paper Setup:** Define exam subjects, subject codes, target courses, branches, and semesters.
* **Schedule & Session Management:** Define exam date, start time, end time, and session slot (e.g., Morning Session [9:00 AM - 12:00 PM], Afternoon Session [2:00 PM - 5:00 PM]).
* **Multi-Course Mapping:** Link multiple courses/branches to a single exam session (e.g., B.Tech CSE 3rd Sem Math and B.Tech ECE 3rd Sem Math scheduled simultaneously).
* **Exam Session Locking:** Lock schedules to prevent modification once seating generation has commenced.

## 5. Admin Actions
* Create, edit, cancel, or reschedule an exam session.
* Associate courses, branches, and student batches with specific exam sessions.
* Set subject conflict flags for concurrent exams.
* View master exam timetables and daily schedules.

## 6. Data / Information Required
* Exam Meta: Exam Name/Title, Academic Term/Year, Exam Type (Internal/End-Sem).
* Subject Info: Subject Code, Subject Name, Course ID, Branch ID, Semester.
* Schedule Info: Exam Date, Session Name, Start Time, End Time.
* Session Status: Draft, Scheduled, Seating Allocated, In-Progress, Completed, Cancelled.

## 7. Validations
* An exam start time must be strictly before its end time.
* A course/branch/semester group cannot be scheduled for two conflicting exams in the exact same time slot.
* Exam dates must be valid calendar dates within the current academic term.

## 8. Important Business Rules
* A single seating arrangement plan is generated per **Exam Session** (Date + Time Slot), which may contain multiple subject papers across different courses.
* Once seating allocations are finalized and published, modifying exam dates or sessions requires explicitly unlocking or invalidating the generated seating plan.

## 9. Edge Cases
* Emergency rescheduling of a single subject within a multi-subject exam session.
* Overlapping exam sessions for students with backlogs or supplementary exams (To Be Decided).
* Elective subject exams where only a subset of a section takes the exam.

## 10. Dependencies on Other Modules
* **Student Management Module:** Maps eligible student lists to specific subject exams.
* **Classroom / Hall Management Module:** Requires available halls allocated specifically for each exam session.
* **Seating Arrangement Module:** Exam Session forms the target entity for seating generation.

## 11. Expected Inputs and Outputs
* **Inputs:** Timetable schedules, subject codes, course-branch mappings, session time slots.
* **Outputs:** Master Exam Timetable, Session-wise Subject Lists, Target Student Counts per Session.