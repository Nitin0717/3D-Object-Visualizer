import { type NextRequest, NextResponse } from "next/server"
import { cookies } from "next/headers"
import { connectToDatabase } from "@/lib/db"
import { verifyToken } from "@/lib/auth"
import { ObjectId } from "mongodb"

export async function GET(request: NextRequest) {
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

    const { db } = await connectToDatabase()

    const objects = await db
      .collection("objects")
      .find({ userId: new ObjectId(decoded.userId) })
      .toArray()

    return NextResponse.json(
      objects.map((obj) => ({
        _id: obj._id.toString(),
        filename: obj.filename,
        fileSize: obj.fileSize,
        fileType: obj.fileType,
        url: obj.url,
        uploadedAt: obj.uploadedAt,
      })),
    )
  } catch (error) {
    console.error("[v0] Get objects error:", error)
    return NextResponse.json({ message: "Internal error" }, { status: 500 })
  }
}
