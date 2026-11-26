Module 4: Classroom & Hall Management Requirements

## 1. Module Name
Classroom & Hall Management (`classroom-requirements.md`)

## 2. Purpose
The Classroom & Hall Management module models physical examination spaces, room capacities, row/column grid dimensions, block locations, and operational availability for seating generation.

## 3. Actors Involved
* **Exam Coordinator / Admin:** Configures hall layout grids, manages room statuses, and assigns available halls to exam sessions.

## 4. Functional Requirements
* **Classroom Directory:** Maintain a registry of all physical rooms, halls, auditoriums, and labs.
* **Grid Matrix Configuration:** Define room layout geometry in terms of Rows ($R$) and Columns ($C$), with bench/desk capacities.
* **Capacity & Seating Calculation:** Automatically calculate maximum capacity ($R 	imes C$) and effective exam capacity based on seating patterns (e.g., single seat vs. double seat per bench).
* **Availability & Maintenance Toggles:** Enable/disable rooms or individual damaged seats for specific dates or sessions.
* **Location & Block Grouping:** Group rooms by Building Name, Floor, or Block for easy physical navigation.

## 5. Admin Actions
* Add, edit, archive, or delete classroom profiles.
* Configure grid layout dimensions (Rows, Columns, Seats per Bench).
* Mark individual rooms or specific seats as "Inactive / Under Maintenance".
* View interactive structural previews of classroom grid layouts.

## 6. Data / Information Required
* Room Meta: Room Number / Name, Building / Block Name, Floor Level.
* Dimensional Layout: Total Rows, Total Columns, Desks per Row, Seats per Desk.
* Capacity Metrics: Total Physical Seats, Maximum Exam Capacity.
* Operational Status: Active, Inactive, Out of Order, Reserved.

## 7. Validations
* Room Name / Number must be unique within a Building/Block.
* Rows and Columns must be positive integers greater than zero.
* Effective Exam Capacity cannot exceed Total Physical Capacity.

## 8. Important Business Rules
* Rooms marked as "Inactive" or "Maintenance" must be excluded from automatic seating allocation engines.
* The total effective capacity of all selected active halls for an exam session must be greater than or equal to the total number of registered students for that session.

## 9. Edge Cases
* Irregular classroom physical layouts (L-shaped, auditorium tiered seating, non-standard row sizes) (To Be Decided: Custom grid masking).
* Last-minute physical hall unavailability (e.g., power failure, roof leak) requiring dynamic relocation of candidates.
* Rooms shared across partial exam sessions.

## 10. Dependencies on Other Modules
* **Seating Arrangement Module:** Provides physical seat coordinates (Building, Room, Row, Column, Seat No) to place students.
* **Invigilator Management Module:** Rooms serve as the physical location assigned to invigilators.

## 11. Expected Inputs and Outputs
* **Inputs:** Physical room dimensions, row/column configurations, room activation toggles.
* **Outputs:** Classroom Master Catalog, Available Capacity Summaries, Visual Grid Templates.