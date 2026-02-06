-- AlterTable
ALTER TABLE "Task" ADD COLUMN     "locationLabel" TEXT,
ADD COLUMN     "latitude" DOUBLE PRECISION,
ADD COLUMN     "longitude" DOUBLE PRECISION,
ADD COLUMN     "notifyWhenNearby" BOOLEAN;
