/*
  Warnings:

  - You are about to drop the column `userId` on the `appointments` table. All the data in the column will be lost.
  - Added the required column `establishmentId` to the `appointments` table without a default value. This is not possible if the table is not empty.
  - Added the required column `tutorId` to the `appointments` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "appointments" DROP CONSTRAINT "appointments_userId_fkey";

-- AlterTable
ALTER TABLE "appointments" DROP COLUMN "userId",
ADD COLUMN     "establishmentId" TEXT NOT NULL,
ADD COLUMN     "tutorId" TEXT NOT NULL;

-- AddForeignKey
ALTER TABLE "appointments" ADD CONSTRAINT "appointments_tutorId_fkey" FOREIGN KEY ("tutorId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "appointments" ADD CONSTRAINT "appointments_establishmentId_fkey" FOREIGN KEY ("establishmentId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
