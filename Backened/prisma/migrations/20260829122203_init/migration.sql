/*
  Warnings:

  - You are about to drop the `Invigilation` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the column `academicYear` on the `Exam` table. All the data in the column will be lost.
  - You are about to drop the column `column` on the `Seat` table. All the data in the column will be lost.
  - You are about to drop the column `row` on the `Seat` table. All the data in the column will be lost.
  - You are about to drop the column `name` on the `SeatingRule` table. All the data in the column will be lost.
  - You are about to drop the column `occupancyRatio` on the `SeatingRule` table. All the data in the column will be lost.
  - You are about to drop the column `resourceId` on the `AuditLog` table. All the data in the column will be lost.
  - You are about to drop the column `timestamp` on the `AuditLog` table. All the data in the column will be lost.
  - You are about to drop the column `capacity` on the `Classroom` table. All the data in the column will be lost.
  - You are about to drop the column `examId` on the `SeatingAllocation` table. All the data in the column will be lost.
  - You are about to drop the column `isLocked` on the `SeatingAllocation` table. All the data in the column will be lost.
  - You are about to drop the column `branch` on the `Student` table. All the data in the column will be lost.
  - You are about to drop the column `course` on the `Student` table. All the data in the column will be lost.
  - Added the required column `createdById` to the `Exam` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `Exam` table without a default value. This is not possible if the table is not empty.
  - Added the required column `columnNumber` to the `Seat` table without a default value. This is not possible if the table is not empty.
  - Added the required column `rowNumber` to the `Seat` table without a default value. This is not possible if the table is not empty.
  - Added the required column `examId` to the `SeatingRule` table without a default value. This is not possible if the table is not empty.
  - Added the required column `ruleName` to the `SeatingRule` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `SeatingRule` table without a default value. This is not possible if the table is not empty.
  - Added the required column `entityType` to the `AuditLog` table without a default value. This is not possible if the table is not empty.
  - Added the required column `examCapacity` to the `Classroom` table without a default value. This is not possible if the table is not empty.
  - Added the required column `totalCapacity` to the `Classroom` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `Classroom` table without a default value. This is not possible if the table is not empty.
  - Added the required column `planId` to the `SeatingAllocation` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `SeatingAllocation` table without a default value. This is not possible if the table is not empty.
  - Added the required column `courseId` to the `Student` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `Student` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "Invigilation_examId_classroomId_invigilatorId_key";

-- DropTable
PRAGMA foreign_keys=off;
DROP TABLE "Invigilation";
PRAGMA foreign_keys=on;

-- CreateTable
CREATE TABLE "Course" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "courseName" TEXT NOT NULL,
    "courseCode" TEXT NOT NULL,
    "branch" TEXT,
    "semester" INTEGER,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "ExamCourse" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "examId" TEXT NOT NULL,
    "courseId" TEXT NOT NULL,
    "subjectCode" TEXT,
    "subjectName" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ExamCourse_examId_fkey" FOREIGN KEY ("examId") REFERENCES "Exam" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ExamCourse_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "Course" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ExamClassroom" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "examId" TEXT NOT NULL,
    "classroomId" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'SELECTED',
    CONSTRAINT "ExamClassroom_examId_fkey" FOREIGN KEY ("examId") REFERENCES "Exam" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ExamClassroom_classroomId_fkey" FOREIGN KEY ("classroomId") REFERENCES "Classroom" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "SeatingPlan" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "examId" TEXT NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,
    "status" TEXT NOT NULL DEFAULT 'DRAFT',
    "generatedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "finalizedAt" DATETIME,
    "createdById" TEXT NOT NULL,
    CONSTRAINT "SeatingPlan_examId_fkey" FOREIGN KEY ("examId") REFERENCES "Exam" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "SeatingPlan_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "InvigilatorAssignment" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "examId" TEXT NOT NULL,
    "classroomId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "assignedDate" DATETIME NOT NULL,
    "dutyRole" TEXT NOT NULL DEFAULT 'PRIMARY',
    "status" TEXT NOT NULL DEFAULT 'ASSIGNED',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "InvigilatorAssignment_examId_fkey" FOREIGN KEY ("examId") REFERENCES "Exam" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "InvigilatorAssignment_classroomId_fkey" FOREIGN KEY ("classroomId") REFERENCES "Classroom" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "InvigilatorAssignment_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- RedefineTables
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Exam" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "examName" TEXT NOT NULL,
    "academicTerm" TEXT,
    "examType" TEXT NOT NULL,
    "subjectCode" TEXT,
    "subjectName" TEXT,
    "examDate" DATETIME NOT NULL,
    "startTime" DATETIME NOT NULL,
    "endTime" DATETIME NOT NULL,
    "sessionName" TEXT,
    "status" TEXT NOT NULL DEFAULT 'DRAFT',
    "createdById" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Exam_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_Exam" ("endTime", "examDate", "examName", "examType", "id", "startTime", "status", "subjectCode", "subjectName") SELECT "endTime", "examDate", "examName", "examType", "id", "startTime", "status", "subjectCode", "subjectName" FROM "Exam";
DROP TABLE "Exam";
ALTER TABLE "new_Exam" RENAME TO "Exam";
CREATE TABLE "new_Seat" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "classroomId" TEXT NOT NULL,
    "rowNumber" INTEGER NOT NULL,
    "columnNumber" INTEGER NOT NULL,
    "seatNumber" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    CONSTRAINT "Seat_classroomId_fkey" FOREIGN KEY ("classroomId") REFERENCES "Classroom" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_Seat" ("classroomId", "id", "seatNumber", "status") SELECT "classroomId", "id", "seatNumber", "status" FROM "Seat";
DROP TABLE "Seat";
ALTER TABLE "new_Seat" RENAME TO "Seat";
CREATE UNIQUE INDEX "Seat_classroomId_rowNumber_columnNumber_key" ON "Seat"("classroomId", "rowNumber", "columnNumber");
CREATE UNIQUE INDEX "Seat_classroomId_seatNumber_key" ON "Seat"("classroomId", "seatNumber");
CREATE TABLE "new_SeatingRule" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "examId" TEXT NOT NULL,
    "ruleName" TEXT NOT NULL,
    "patternType" TEXT NOT NULL,
    "horizontalSeparation" BOOLEAN NOT NULL DEFAULT false,
    "verticalSeparation" BOOLEAN NOT NULL DEFAULT false,
    "diagonalSeparation" BOOLEAN NOT NULL DEFAULT false,
    "alternateSeat" BOOLEAN NOT NULL DEFAULT false,
    "rollNumberOrder" BOOLEAN NOT NULL DEFAULT false,
    "densityPercentage" INTEGER NOT NULL DEFAULT 100,
    "priority" TEXT NOT NULL DEFAULT 'SOFT',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "SeatingRule_examId_fkey" FOREIGN KEY ("examId") REFERENCES "Exam" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_SeatingRule" ("diagonalSeparation", "horizontalSeparation", "id", "patternType", "priority", "verticalSeparation") SELECT "diagonalSeparation", "horizontalSeparation", "id", "patternType", "priority", "verticalSeparation" FROM "SeatingRule";
DROP TABLE "SeatingRule";
ALTER TABLE "new_SeatingRule" RENAME TO "SeatingRule";
CREATE TABLE "new_AuditLog" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "entityType" TEXT NOT NULL,
    "entityId" TEXT,
    "details" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "AuditLog_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_AuditLog" ("action", "id", "userId") SELECT "action", "id", "userId" FROM "AuditLog";
DROP TABLE "AuditLog";
ALTER TABLE "new_AuditLog" RENAME TO "AuditLog";
CREATE TABLE "new_Classroom" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "roomNumber" TEXT NOT NULL,
    "roomName" TEXT,
    "building" TEXT,
    "block" TEXT,
    "floor" INTEGER,
    "rows" INTEGER NOT NULL,
    "columns" INTEGER NOT NULL,
    "seatsPerDesk" INTEGER NOT NULL DEFAULT 1,
    "totalCapacity" INTEGER NOT NULL,
    "examCapacity" INTEGER NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_Classroom" ("building", "columns", "floor", "id", "roomNumber", "rows", "seatsPerDesk", "status") SELECT "building", "columns", "floor", "id", "roomNumber", "rows", coalesce("seatsPerDesk", 1) AS "seatsPerDesk", "status" FROM "Classroom";
DROP TABLE "Classroom";
ALTER TABLE "new_Classroom" RENAME TO "Classroom";
CREATE UNIQUE INDEX "Classroom_building_roomNumber_key" ON "Classroom"("building", "roomNumber");
CREATE TABLE "new_SeatingAllocation" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "planId" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "classroomId" TEXT NOT NULL,
    "seatId" TEXT NOT NULL,
    "allocationMode" TEXT NOT NULL DEFAULT 'AUTO',
    "isManuallyModified" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "SeatingAllocation_planId_fkey" FOREIGN KEY ("planId") REFERENCES "SeatingPlan" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "SeatingAllocation_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "Student" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "SeatingAllocation_classroomId_fkey" FOREIGN KEY ("classroomId") REFERENCES "Classroom" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "SeatingAllocation_seatId_fkey" FOREIGN KEY ("seatId") REFERENCES "Seat" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_SeatingAllocation" ("allocationMode", "classroomId", "createdAt", "id", "isManuallyModified", "seatId", "studentId") SELECT "allocationMode", "classroomId", "createdAt", "id", "isManuallyModified", "seatId", "studentId" FROM "SeatingAllocation";
DROP TABLE "SeatingAllocation";
ALTER TABLE "new_SeatingAllocation" RENAME TO "SeatingAllocation";
CREATE UNIQUE INDEX "SeatingAllocation_planId_studentId_key" ON "SeatingAllocation"("planId", "studentId");
CREATE UNIQUE INDEX "SeatingAllocation_planId_seatId_key" ON "SeatingAllocation"("planId", "seatId");
CREATE TABLE "new_User" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "fullName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "phone" TEXT,
    "staffId" TEXT,
    "role" TEXT NOT NULL DEFAULT 'ADMIN',
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "lastLogin" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_User" ("createdAt", "email", "fullName", "id", "lastLogin", "password", "phone", "role", "staffId", "status", "updatedAt", "username") SELECT "createdAt", "email", "fullName", "id", "lastLogin", "password", "phone", "role", "staffId", "status", "updatedAt", "username" FROM "User";
DROP TABLE "User";
ALTER TABLE "new_User" RENAME TO "User";
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
CREATE UNIQUE INDEX "User_username_key" ON "User"("username");
CREATE UNIQUE INDEX "User_staffId_key" ON "User"("staffId");
CREATE TABLE "new_Student" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "rollNo" TEXT NOT NULL,
    "registrationNo" TEXT NOT NULL,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT,
    "gender" TEXT,
    "year" INTEGER,
    "semester" INTEGER,
    "section" TEXT,
    "eligibilityStatus" TEXT NOT NULL DEFAULT 'ELIGIBLE',
    "courseId" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Student_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "Course" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_Student" ("eligibilityStatus", "firstName", "gender", "id", "lastName", "registrationNo", "rollNo", "section", "semester", "year") SELECT "eligibilityStatus", "firstName", "gender", "id", "lastName", "registrationNo", "rollNo", "section", "semester", "year" FROM "Student";
DROP TABLE "Student";
ALTER TABLE "new_Student" RENAME TO "Student";
CREATE UNIQUE INDEX "Student_rollNo_key" ON "Student"("rollNo");
CREATE UNIQUE INDEX "Student_registrationNo_key" ON "Student"("registrationNo");
PRAGMA foreign_key_check;
PRAGMA foreign_keys=ON;

-- CreateIndex
CREATE UNIQUE INDEX "Course_courseCode_key" ON "Course"("courseCode");

-- CreateIndex
CREATE UNIQUE INDEX "ExamCourse_examId_courseId_key" ON "ExamCourse"("examId", "courseId");

-- CreateIndex
CREATE UNIQUE INDEX "ExamClassroom_examId_classroomId_key" ON "ExamClassroom"("examId", "classroomId");

-- CreateIndex
CREATE UNIQUE INDEX "SeatingPlan_examId_version_key" ON "SeatingPlan"("examId", "version");

-- CreateIndex
CREATE UNIQUE INDEX "InvigilatorAssignment_examId_classroomId_userId_key" ON "InvigilatorAssignment"("examId", "classroomId", "userId");
