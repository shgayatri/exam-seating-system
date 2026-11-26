Module 7: Seating Rules & Constraints Management Requirements

## 1. Module Name
Seating Rules & Constraints Management (`seating-rules-requirements.md`)

## 2. Purpose
The Seating Rules & Constraints Management module defines, stores, and enforces anti-cheating separation algorithms, seating patterns, branch interleaving logic, and room density rules used by the allocation engine.

## 3. Actors Involved
* **Exam Coordinator / Admin:** Configures default and session-specific seating rules, prioritizes constraints, and sets tolerance parameters.

## 4. Functional Requirements
* **Pattern Definition:** Support standard seating distribution patterns:
  * **Alternate Branch / Course:** Adjacent seats (horizontal/vertical) must be occupied by candidates from different branches/courses.
  * **Alternate Seat / Checkerboard:** Leave empty seats between candidates (e.g., Occupied - Empty - Occupied).
  * **Sequential Roll Number Allocation:** Fill seats strictly by roll number order within designated blocks.
* **Constraint Weighting & Priority:** Set constraints as "Hard Constraints" (must never be violated) or "Soft Constraints" (preferred, but relaxed if capacity is tight).
* **Capacity Density Slider:** Configure maximum seating fill percentage per room (e.g., 50% capacity for strict exams, 100% capacity for standard exams).
* **Distance / Neighborhood Matrix:** Define distance parameters for cheating prevention (e.g., No same subject paper candidates within 1-seat radius).

## 5. Admin Actions
* Select primary seating pattern for an exam session.
* Enable/disable specific separation rules (e.g., Horizontal Separation = ON, Vertical Separation = OFF).
* Set room density and seat skipping factors.
* Test rule configurations against historical or sample data sets.

## 6. Data / Information Required
* Rule Configuration Details: Rule ID, Rule Name, Pattern Type (Interleaved / Alternate Desk / Sequential), Same-Branch Neighbor Restriction (Horizontal, Vertical, Diagonal), Room Capacity Filling Ratio (e.g., 0.5 to 1.0), Priority Level (Hard / Soft).

## 7. Validations
* Room capacity filling ratio must be between 10% and 100%.
* Conflicting rules (e.g., enforce 100% room fill AND skip every alternate seat) must be caught during configuration validation.

## 8. Important Business Rules
* **Hard Constraint 1:** No physical seat may be assigned to more than one student at a time.
* **Hard Constraint 2:** Total allocated candidates per room must not exceed configured operational capacity.
* **Soft Constraint 1:** Avoid placing students from the same branch/course/section in adjacent horizontal seats.
* When candidate count approaches 100% hall capacity, strict separation rules automatically degrade gracefully with warning notices generated for the admin.

## 9. Edge Cases
* Session with only one single branch taking the exam (Interleaving physically impossible; system must fall back to alternate seat or sequential spacing).
* Extreme imbalance in student ratios (e.g., 900 CSE students and 50 ECE students).
* Multi-subject exams with varying paper lengths/durations in the same room.

## 10. Dependencies on Other Modules
* **Seating Arrangement Module:** Directly consumes rule parameters to guide allocation algorithms.
* **Exam Management Module:** Rules are bound to specific exam sessions or exam types.

## 11. Expected Inputs and Outputs
* **Inputs:** Selected rule presets, sconstraint toggle switches, max occupancy parameters.
* **Outputs:** Rule Evaluation Matrix, Algorithm Execution Parameters, Rule Conflict Warnings.