/*
  Warnings:

  - You are about to drop the `Notification` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "Notification" DROP CONSTRAINT "Notification_recipientId_fkey";

-- DropForeignKey
ALTER TABLE "Notification" DROP CONSTRAINT "Notification_senderId_fkey";

-- AlterTable
ALTER TABLE "Conversation" ADD COLUMN     "gerbangId" TEXT,
ADD COLUMN     "ruasId" TEXT;

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "gerbangId" TEXT,
ADD COLUMN     "regionalId" TEXT,
ADD COLUMN     "ruasId" TEXT;

-- DropTable
DROP TABLE "Notification";

-- CreateTable
CREATE TABLE "Regional" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Regional_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Ruas" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "regionalId" TEXT NOT NULL,

    CONSTRAINT "Ruas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Gerbang" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "ruasId" TEXT NOT NULL,

    CONSTRAINT "Gerbang_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Regional_name_key" ON "Regional"("name");

-- CreateIndex
CREATE UNIQUE INDEX "Ruas_name_key" ON "Ruas"("name");

-- CreateIndex
CREATE UNIQUE INDEX "Gerbang_name_key" ON "Gerbang"("name");

-- AddForeignKey
ALTER TABLE "Ruas" ADD CONSTRAINT "Ruas_regionalId_fkey" FOREIGN KEY ("regionalId") REFERENCES "Regional"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Gerbang" ADD CONSTRAINT "Gerbang_ruasId_fkey" FOREIGN KEY ("ruasId") REFERENCES "Ruas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_regionalId_fkey" FOREIGN KEY ("regionalId") REFERENCES "Regional"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_ruasId_fkey" FOREIGN KEY ("ruasId") REFERENCES "Ruas"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_gerbangId_fkey" FOREIGN KEY ("gerbangId") REFERENCES "Gerbang"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Conversation" ADD CONSTRAINT "Conversation_ruasId_fkey" FOREIGN KEY ("ruasId") REFERENCES "Ruas"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Conversation" ADD CONSTRAINT "Conversation_gerbangId_fkey" FOREIGN KEY ("gerbangId") REFERENCES "Gerbang"("id") ON DELETE SET NULL ON UPDATE CASCADE;
