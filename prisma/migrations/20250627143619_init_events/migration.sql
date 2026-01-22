-- CreateTable
CREATE TABLE "EventSubmission" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "username" TEXT NOT NULL,
    "submittedBy" TEXT NOT NULL,
    "sdgGoal" TEXT NOT NULL,
    "facultyCoordinator" TEXT NOT NULL,
    "activityTitle" TEXT NOT NULL,
    "venue" TEXT NOT NULL,
    "date" DATETIME NOT NULL,
    "beneficiaries" INTEGER NOT NULL,
    "photosLink" TEXT,
    "reportLink" TEXT,
    "submittedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "status" TEXT NOT NULL DEFAULT 'Pending'
);
