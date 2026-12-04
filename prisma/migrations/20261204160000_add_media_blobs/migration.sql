-- CreateTable
CREATE TABLE "media_blobs" (
    "mediaId" TEXT NOT NULL,
    "data" BYTEA NOT NULL,

    CONSTRAINT "media_blobs_pkey" PRIMARY KEY ("mediaId")
);

-- AddForeignKey
ALTER TABLE "media_blobs" ADD CONSTRAINT "media_blobs_mediaId_fkey" FOREIGN KEY ("mediaId") REFERENCES "media"("id") ON DELETE CASCADE ON UPDATE CASCADE;
