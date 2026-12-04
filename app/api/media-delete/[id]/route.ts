import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireRole } from '@/lib/admin-access'

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const access = await requireRole('ADMIN')
  if (!access.ok) return access.response

  const { id } = await params

  const media = await prisma.media.findUnique({ where: { id }, select: { id: true } })
  if (!media) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  // Removes the image bytes too (media_blobs cascades). For older images that
  // were uploaded to Cloudinary, only the library entry is removed here.
  await prisma.media.delete({ where: { id } })

  return NextResponse.json({ success: true })
}
