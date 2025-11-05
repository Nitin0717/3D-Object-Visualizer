import { type NextRequest, NextResponse } from "next/server"
import { cookies } from "next/headers"
import { connectToDatabase } from "@/lib/db"
import { verifyToken } from "@/lib/auth"
import { ObjectId } from "mongodb"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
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

    const object = await db.collection("objects").findOne({
      _id: new ObjectId(params.id),
      userId: new ObjectId(decoded.userId),
    })

    if (!object) {
      return NextResponse.json({ message: "Object not found" }, { status: 404 })
    }

    return NextResponse.json({
      _id: object._id.toString(),
      filename: object.filename,
      fileSize: object.fileSize,
      fileType: object.fileType,
      url: object.url,
      uploadedAt: object.uploadedAt,
    })
  } catch (error) {
    console.error("[v0] Get object error:", error)
    return NextResponse.json({ message: "Internal error" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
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

    const result = await db.collection("objects").deleteOne({
      _id: new ObjectId(params.id),
      userId: new ObjectId(decoded.userId),
    })

    if (result.deletedCount === 0) {
      return NextResponse.json({ message: "Object not found" }, { status: 404 })
    }

    return NextResponse.json({ message: "Object deleted successfully" })
  } catch (error) {
    console.error("[v0] Delete object error:", error)
    return NextResponse.json({ message: "Internal error" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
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

    const { filename } = await request.json()

    const { db } = await connectToDatabase()

    const result = await db.collection("objects").updateOne(
      {
        _id: new ObjectId(params.id),
        userId: new ObjectId(decoded.userId),
      },
      {
        $set: {
          filename: filename || undefined,
          updatedAt: new Date(),
        },
      },
    )

    if (result.matchedCount === 0) {
      return NextResponse.json({ message: "Object not found" }, { status: 404 })
    }

    return NextResponse.json({ message: "Object updated successfully" })
  } catch (error) {
    console.error("[v0] Update object error:", error)
    return NextResponse.json({ message: "Internal error" }, { status: 500 })
  }
}
