import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// Public: serves an uploaded image stored in PostgreSQL. An image's bytes
// never change for a given id, so it is cached for a year.

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params

  const media = await prisma.media.findUnique({
    where: { id },
    select: { mimeType: true, blob: { select: { data: true } } },
  })
  if (!media?.blob) return new NextResponse('Not found', { status: 404 })

  const headers = {
    'Content-Type': media.mimeType,
    'Content-Length': String(media.blob.data.length),
    'Cache-Control': 'public, max-age=31536000, immutable',
    'X-Content-Type-Options': 'nosniff',
  }

  return new NextResponse(new Uint8Array(media.blob.data), { headers })
}
