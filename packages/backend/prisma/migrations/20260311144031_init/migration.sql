-- CreateTable
CREATE TABLE "Pronunciation" (
    "id" SERIAL NOT NULL,
    "term" TEXT NOT NULL,
    "ipa" TEXT NOT NULL,
    "zhApprox" TEXT NOT NULL,
    "breakdown" JSONB NOT NULL,
    "notes" TEXT,
    "audioUrl" TEXT,
    "aliases" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Pronunciation_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Pronunciation_term_key" ON "Pronunciation"("term");

-- CreateIndex
CREATE INDEX "Pronunciation_term_idx" ON "Pronunciation"("term");
