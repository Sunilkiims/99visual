import { NextRequest, NextResponse } from 'next/server'
import { randomUUID } from 'crypto'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/auth'
import { getImageSize } from '@/lib/image-size'
import { BASE } from '@/lib/schema'

// Images are stored in PostgreSQL (table media_blobs) and served by
// app/api/media/[id]/route.ts. The stored URL is absolute so it works as-is
// in og:image, JSON-LD and anywhere the admin pastes it.

const ALLOWED_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/gif',
  'image/webp',
  'image/avif',
])
const MAX_BYTES = 8 * 1024 * 1024 // 8 MB

export async function POST(request: NextRequest) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const formData = await request.formData()
    const file = formData.get('file')
    if (!(file instanceof File)) return NextResponse.json({ error: 'No file provided' }, { status: 400 })

    if (!ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json({ error: 'Only PNG, JPEG, GIF, WebP or AVIF images are allowed' }, { status: 400 })
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json({ error: 'Image is larger than 8 MB' }, { status: 413 })
    }

    const buffer = Buffer.from(await file.arrayBuffer())
    const size = getImageSize(buffer)
    const id = randomUUID()

    const media = await prisma.media.create({
      data: {
        id,
        url: `${BASE}/api/media/${id}`,
        publicId: `db/${id}`,
        filename: file.name,
        size: file.size,
        width: size?.width ?? null,
        height: size?.height ?? null,
        mimeType: file.type,
        blob: { create: { data: buffer } },
      },
    })

    return NextResponse.json({ success: true, media }, { status: 201 })
  } catch (error) {
    console.error('Upload error:', error)
    return NextResponse.json(
      { error: 'Upload failed', details: error instanceof Error ? error.message : JSON.stringify(error) },
      { status: 500 }
    )
  }
}
