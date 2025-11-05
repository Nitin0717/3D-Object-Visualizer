"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import ObjectUpload from "@/components/object-upload"
import ThreeViewer from "@/components/three-viewer"

interface Model {
  _id: string
  filename: string
  url: string
  uploadedAt: string
}

export default function DashboardPage() {
  const [models, setModels] = useState<Model[]>([])
  const [selectedModel, setSelectedModel] = useState<Model | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    fetchModels()
  }, [])

  const fetchModels = async () => {
    try {
      const res = await fetch("/api/objects")
      if (!res.ok) {
        if (res.status === 401) router.push("/auth/login")
        return
      }
      const data = await res.json()
      setModels(data)
      if (data.length > 0) setSelectedModel(data[0])
    } catch (err) {
      console.error("Failed to fetch models:", err)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" })
    router.push("/")
  }

  const handleModelUploaded = (newModel: Model) => {
    setModels([...models, newModel])
    setSelectedModel(newModel)
  }

  const handleDeleteModel = async (id: string) => {
    try {
      const res = await fetch(`/api/objects/${id}`, { method: "DELETE" })
      if (res.ok) {
        const updated = models.filter((m) => m._id !== id)
        setModels(updated)
        setSelectedModel(updated.length > 0 ? updated[0] : null)
      }
    } catch (err) {
      console.error("Failed to delete model:", err)
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>
  }

  return (
    <div className="min-h-screen bg-slate-900 text-white">
      <header className="bg-slate-800 border-b border-slate-700 px-6 py-4 flex justify-between items-center">
        <h1 className="text-2xl font-bold">3D Object Dashboard</h1>
        <Button onClick={handleLogout} variant="outline">
          Logout
        </Button>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 p-6">
        {/* Sidebar */}
        <div className="lg:col-span-1 space-y-4">
          <ObjectUpload onUploaded={handleModelUploaded} />

          <div>
            <h2 className="text-lg font-bold mb-3">Your Models</h2>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {models.length === 0 ? (
                <p className="text-slate-400">No models uploaded yet</p>
              ) : (
                models.map((model) => (
                  <Card
                    key={model._id}
                    className={`p-3 cursor-pointer transition ${
                      selectedModel?._id === model._id
                        ? "bg-blue-600 border-blue-500"
                        : "bg-slate-800 hover:bg-slate-700"
                    }`}
                    onClick={() => setSelectedModel(model)}
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <p className="font-medium truncate">{model.filename}</p>
                        <p className="text-xs text-slate-400">{new Date(model.uploadedAt).toLocaleDateString()}</p>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          handleDeleteModel(model._id)
                        }}
                        className="text-red-400 hover:text-red-300 text-sm"
                      >
                        ✕
                      </button>
                    </div>
                  </Card>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Viewer */}
        <div className="lg:col-span-2">
          {selectedModel ? (
            <ThreeViewer model={selectedModel} />
          ) : (
            <Card className="bg-slate-800 h-96 flex items-center justify-center text-slate-400">
              <p>Upload a model to view it here</p>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
