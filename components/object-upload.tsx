"use client"

import type React from "react"
import { useRef, useState, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"

interface Model {
  _id: string
  filename: string
  url: string
  uploadedAt: string
}

export default function ObjectUpload({ onUploaded }: { onUploaded: (model: Model) => void }) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [dragActive, setDragActive] = useState(false)

  const validateFile = useCallback((file: File): string | null => {
    const MAX_SIZE = 50 * 1024 * 1024 // 50MB
    const validExtensions = [".glb", ".gltf", ".obj"]

    if (file.size > MAX_SIZE) {
      return "File is too large. Maximum size is 50MB."
    }

    const isValidExtension = validExtensions.some((ext) => file.name.toLowerCase().endsWith(ext))
    if (!isValidExtension) {
      return "Invalid file type. Supported formats: .glb, .gltf, .obj"
    }

    return null
  }, [])

  const handleUpload = useCallback(
    async (file: File) => {
      const validationError = validateFile(file)
      if (validationError) {
        setError(validationError)
        return
      }

      setLoading(true)
      setError("")

      try {
        const formData = new FormData()
        formData.append("file", file)

        const res = await fetch("/api/objects/upload", {
          method: "POST",
          body: formData,
        })

        if (!res.ok) {
          const data = await res.json()
          throw new Error(data.message || "Upload failed")
        }

        const data = await res.json()
        onUploaded(data)

        // Reset input
        if (fileInputRef.current) {
          fileInputRef.current.value = ""
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Upload failed")
        console.error("[v0] Upload error:", err)
      } finally {
        setLoading(false)
      }
    },
    [validateFile, onUploaded],
  )

  const handleDrag = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }, [])

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault()
      e.stopPropagation()
      setDragActive(false)

      const file = e.dataTransfer.files?.[0]
      if (file) {
        handleUpload(file)
      }
    },
    [handleUpload],
  )

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (file) {
        handleUpload(file)
      }
    },
    [handleUpload],
  )

  return (
    <div className="bg-slate-800 p-4 rounded-lg border border-slate-700">
      <h2 className="text-lg font-bold mb-3">Upload Model</h2>

      {error && (
        <Alert variant="destructive" className="mb-3">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div
        className={`border-2 border-dashed rounded-lg p-6 text-center transition ${
          dragActive ? "border-blue-500 bg-blue-500/10" : "border-slate-600 hover:border-slate-500"
        }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".glb,.gltf,.obj"
          onChange={handleFileChange}
          disabled={loading}
          className="hidden"
          id="file-input"
        />
        <label htmlFor="file-input" className="cursor-pointer block">
          <p className="text-sm text-slate-300">{loading ? "Uploading..." : "Click to upload or drag and drop"}</p>
          <p className="text-xs text-slate-500 mt-1">.glb, .gltf, .obj (Max 50MB)</p>
        </label>
      </div>

      <Button onClick={() => fileInputRef.current?.click()} className="w-full mt-3" disabled={loading}>
        {loading ? "Uploading..." : "Select File"}
      </Button>
    </div>
  )
}
