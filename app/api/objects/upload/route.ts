import { type NextRequest, NextResponse } from "next/server"
import { cookies } from "next/headers"
import { connectToDatabase } from "@/lib/db"
import { verifyToken } from "@/lib/auth"
import { ObjectId } from "mongodb"

const MAX_FILE_SIZE = 50 * 1024 * 1024 // 50MB

export async function POST(request: NextRequest) {
  try {
    const cookieStore = await cookies()
    const token = cookieStore.get("token")?.value

    if (!token) {
      return NextResponse.json({ message: "Not authenticated" }, { status: 401 })
    }

    const decoded = verifyToken(token)
    if (!decoded) {
      return NextResponse.json({ message: "Invalid token" }, { status: 401 })
    }

    const formData = await request.formData()
    const file = formData.get("file") as File

    if (!file) {
      return NextResponse.json({ message: "No file provided" }, { status: 400 })
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({ message: "File too large. Max 50MB." }, { status: 400 })
    }

    const validTypes = ["model/gltf+json", "model/gltf-binary", "application/octet-stream", "text/plain"]
    if (!validTypes.includes(file.type) && !file.name.match(/\.(glb|gltf|obj)$/i)) {
      return NextResponse.json({ message: "Invalid file type. Support .glb, .gltf, .obj" }, { status: 400 })
    }

    const arrayBuffer = await file.arrayBuffer()
    const blob = new Blob([arrayBuffer], { type: file.type })
    const url = URL.createObjectURL(blob)

    const { db } = await connectToDatabase()

    const result = await db.collection("objects").insertOne({
      userId: new ObjectId(decoded.userId),
      filename: file.name,
      fileSize: file.size,
      fileType: file.type,
      url,
      uploadedAt: new Date(),
      updatedAt: new Date(),
    })

    return NextResponse.json(
      {
        _id: result.insertedId.toString(),
        filename: file.name,
        fileSize: file.size,
        fileType: file.type,
        url,
        uploadedAt: new Date().toISOString(),
      },
      { status: 201 },
    )
  } catch (error) {
    console.error("[v0] Upload error:", error)
    return NextResponse.json({ message: "Internal error" }, { status: 500 })
  }
}
