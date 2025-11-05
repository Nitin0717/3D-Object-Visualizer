"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"

export default function Home() {
  const [isAuth, setIsAuth] = useState<boolean | null>(null)
  const router = useRouter()

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await fetch("/api/auth/me")
        setIsAuth(res.ok)
        if (res.ok) {
          router.push("/dashboard")
        }
      } catch {
        setIsAuth(false)
      }
    }
    checkAuth()
  }, [router])

  if (isAuth === null) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
      <div className="max-w-6xl mx-auto px-4 py-20">
        <div className="text-center mb-20">
          <h1 className="text-6xl md:text-7xl font-bold mb-6 bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-cyan-400">
            3D Object Visualizer
          </h1>
          <p className="text-xl text-slate-300 mb-8 max-w-2xl mx-auto">
            Professional-grade 3D visualization platform. Upload, manipulate, and save your 3D models with advanced
            controls. Built with MERN stack and deployed on AWS.
          </p>

          <div className="flex gap-4 justify-center flex-wrap">
            <Link href="/auth/login">
              <Button size="lg" className="bg-blue-600 hover:bg-blue-700 text-white">
                Sign In
              </Button>
            </Link>
            <Link href="/auth/signup">
              <Button
                size="lg"
                variant="outline"
                className="text-white border-white hover:bg-white hover:text-black bg-transparent"
              >
                Create Account
              </Button>
            </Link>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mt-20">
          <div className="bg-slate-800 p-8 rounded-lg border border-slate-700 hover:border-blue-500 transition">
            <h3 className="text-2xl font-bold mb-4">📤 Upload Models</h3>
            <p className="text-slate-300">
              Support for .glb, .gltf, and .obj formats. Secure cloud storage with automatic backups.
            </p>
          </div>
          <div className="bg-slate-800 p-8 rounded-lg border border-slate-700 hover:border-cyan-500 transition">
            <h3 className="text-2xl font-bold mb-4">🎛️ Interactive Controls</h3>
            <p className="text-slate-300">
              Rotate, zoom, pan, and manipulate models. Save camera states and interaction history.
            </p>
          </div>
          <div className="bg-slate-800 p-8 rounded-lg border border-slate-700 hover:border-blue-500 transition">
            <h3 className="text-2xl font-bold mb-4">☁️ AWS-Powered</h3>
            <p className="text-slate-300">
              Auto-scaling infrastructure. High availability. HTTPS encryption. Production-ready deployment.
            </p>
          </div>
        </div>

        <div className="mt-20 bg-slate-800 rounded-lg p-8 border border-slate-700">
          <h2 className="text-3xl font-bold mb-4">Enterprise Features</h2>
          <ul className="grid md:grid-cols-2 gap-4 text-slate-300">
            <li className="flex items-center gap-2">✓ JWT-based authentication with secure sessions</li>
            <li className="flex items-center gap-2">✓ MongoDB persistence on AWS</li>
            <li className="flex items-center gap-2">✓ Real-time state synchronization</li>
            <li className="flex items-center gap-2">✓ Load balancing and auto-scaling</li>
            <li className="flex items-center gap-2">✓ CDN optimization with CloudFront</li>
            <li className="flex items-center gap-2">✓ Advanced security measures</li>
          </ul>
        </div>
      </div>
    </main>
  )
}
