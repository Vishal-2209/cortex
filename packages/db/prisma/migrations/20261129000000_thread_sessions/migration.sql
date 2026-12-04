-- AlterTable
ALTER TABLE "threads" ADD COLUMN "sessionStartSeq" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "threads" ADD COLUMN "sessions" JSONB NOT NULL DEFAULT '[]';
