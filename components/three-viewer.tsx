"use client"

import { useEffect, useRef, useState, useCallback } from "react"
import * as THREE from "three"
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader"
import { OBJLoader } from "three/examples/jsm/loaders/OBJLoader"
import { Card } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"

interface Model {
  _id: string
  filename: string
  url: string
}

export default function ThreeViewer({ model }: { model: Model }) {
  const containerRef = useRef<HTMLDivElement>(null)
  const sceneRef = useRef<THREE.Scene | null>(null)
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null)
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null)
  const meshRef = useRef<THREE.Object3D | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const setupMouseControls = useCallback((renderer: THREE.WebGLRenderer, mesh: THREE.Object3D) => {
    let isDragging = false
    let previousMousePosition = { x: 0, y: 0 }

    const onMouseDown = (e: MouseEvent) => {
      isDragging = true
      previousMousePosition = { x: e.clientX, y: e.clientY }
    }

    const onMouseMove = (e: MouseEvent) => {
      if (isDragging && mesh) {
        const deltaX = e.clientX - previousMousePosition.x
        const deltaY = e.clientY - previousMousePosition.y
        mesh.rotation.y += deltaX * 0.01
        mesh.rotation.x += deltaY * 0.01
      }
      previousMousePosition = { x: e.clientX, y: e.clientY }
    }

    const onMouseUp = () => {
      isDragging = false
    }

    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      const camera = cameraRef.current
      if (camera) {
        camera.position.z += e.deltaY * 0.01
        camera.position.z = Math.max(0.5, Math.min(20, camera.position.z))
      }
    }

    renderer.domElement.addEventListener("mousedown", onMouseDown)
    renderer.domElement.addEventListener("mousemove", onMouseMove)
    renderer.domElement.addEventListener("mouseup", onMouseUp)
    renderer.domElement.addEventListener("wheel", onWheel, { passive: false })

    return () => {
      renderer.domElement.removeEventListener("mousedown", onMouseDown)
      renderer.domElement.removeEventListener("mousemove", onMouseMove)
      renderer.domElement.removeEventListener("mouseup", onMouseUp)
      renderer.domElement.removeEventListener("wheel", onWheel)
    }
  }, [])

  useEffect(() => {
    if (!containerRef.current) return

    try {
      // Scene setup
      const scene = new THREE.Scene()
      scene.background = new THREE.Color(0x1e293b)
      sceneRef.current = scene

      // Camera
      const width = containerRef.current.clientWidth
      const height = containerRef.current.clientHeight
      const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000)
      camera.position.z = 5
      cameraRef.current = camera

      // Renderer
      const renderer = new THREE.WebGLRenderer({ antialias: true })
      renderer.setSize(width, height)
      renderer.setPixelRatio(window.devicePixelRatio)
      containerRef.current.appendChild(renderer.domElement)
      rendererRef.current = renderer

      // Lighting
      const ambientLight = new THREE.AmbientLight(0xffffff, 1)
      scene.add(ambientLight)

      const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8)
      directionalLight.position.set(5, 10, 7)
      scene.add(directionalLight)

      const loader = model.filename.toLowerCase().endsWith(".obj") ? new OBJLoader() : new GLTFLoader()

      loader.load(
        model.url,
        (object: any) => {
          try {
            // Remove old model
            if (meshRef.current) {
              scene.remove(meshRef.current)
            }

            const mesh = model.filename.toLowerCase().endsWith(".obj") ? object : object.scene
            meshRef.current = mesh

            // Center and scale
            const box = new THREE.Box3().setFromObject(mesh)
            const center = box.getCenter(new THREE.Vector3())
            const size = box.getSize(new THREE.Vector3())
            const maxDim = Math.max(size.x, size.y, size.z)
            const scale = 4 / maxDim
            mesh.scale.multiplyScalar(scale)
            mesh.position.sub(center.multiplyScalar(scale))

            scene.add(mesh)
            setupMouseControls(renderer, mesh)
            setLoading(false)
          } catch (err) {
            setError("Failed to load model")
            console.error("[v0] Model loading error:", err)
          }
        },
        undefined,
        (err) => {
          setError("Failed to load model")
          console.error("[v0] Model load error:", err)
        },
      )

      // Animation loop
      const animate = () => {
        requestAnimationFrame(animate)
        renderer.render(scene, camera)
      }
      animate()

      const handleResize = () => {
        const newWidth = containerRef.current?.clientWidth || width
        const newHeight = containerRef.current?.clientHeight || height
        camera.aspect = newWidth / newHeight
        camera.updateProjectionMatrix()
        renderer.setSize(newWidth, newHeight)
      }

      window.addEventListener("resize", handleResize)

      return () => {
        window.removeEventListener("resize", handleResize)
        if (containerRef.current && renderer.domElement.parentElement === containerRef.current) {
          containerRef.current.removeChild(renderer.domElement)
        }
      }
    } catch (err) {
      setError("Failed to initialize viewer")
      console.error("[v0] Viewer initialization error:", err)
    }
  }, [model, setupMouseControls])

  return (
    <Card className="bg-slate-800 border-slate-700 overflow-hidden h-96 relative">
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-900/80 z-10">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-400 mx-auto mb-2"></div>
            <p className="text-sm text-slate-300">Loading model...</p>
          </div>
        </div>
      )}
      {error && (
        <Alert variant="destructive" className="absolute inset-0 m-4">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      <div ref={containerRef} className="w-full h-full" />
    </Card>
  )
}
