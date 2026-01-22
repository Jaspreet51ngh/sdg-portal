"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import Link from "next/link"
import { GraduationCap, Shield, Eye, EyeOff } from "lucide-react"

// Predefined users with consistent password


export default function LoginPage() {
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error || "Invalid username or password")
        setLoading(false)
        return
      }

      // Store user session
      localStorage.setItem("user", JSON.stringify(data.user))

      // Redirect based on role
      if (data.user.role === "admin") {
        router.push("/admin")
      } else {
        router.push("/faculty")
      }
    } catch (err) {
      setError("An error occurred. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  // Determine role based on username (Placeholder for UI feedback, can be removed or kept if needed for UI before login, but simpler to remove)
  // const user = users[username.toLowerCase() as keyof typeof users]
  const role = null // No pre-login role detection anymore

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-lg bg-white">
        <CardHeader className="text-center space-y-4">
          <div className="mx-auto w-16 h-16 bg-blue-600 rounded-lg flex items-center justify-center">
            <GraduationCap className="w-8 h-8 text-white" />
          </div>
          <div>
            <CardTitle className="text-2xl font-bold text-gray-900">Activity Management Portal</CardTitle>
            <CardDescription className="text-gray-600 mt-2">
              SDG Activities Submission & Management System
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="username" className="text-gray-700 font-medium">
                Username
              </Label>
              <Input
                id="username"
                type="text"
                placeholder="Enter your username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                className="h-11 border-gray-300 focus:border-blue-500 focus:ring-blue-500"
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password" className="text-gray-700 font-medium">
                  Password
                </Label>
                <Link
                  href="/forgot-password"
                  className="text-sm text-blue-600 hover:text-blue-800 hover:underline"
                >
                  Forgot Password?
                </Link>
              </div>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="h-11 border-gray-300 focus:border-blue-500 focus:ring-blue-500 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <Alert className="border-red-200 bg-red-50">
                <AlertDescription className="text-red-700">{error}</AlertDescription>
              </Alert>
            )}

            <Button
              type="submit"
              className="w-full h-11 bg-blue-600 hover:bg-blue-700 text-white font-medium"
              disabled={loading}
            >
              {loading ? "Signing in..." : "Sign In"}
            </Button>
          </form>

          <div className="mt-6 pt-4 border-t border-gray-200">
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className={`flex items-center justify-center space-x-2 p-3 rounded-lg transition-colors duration-200 ${role === "faculty" ? "bg-blue-600" : "bg-blue-50"}`}>
                <GraduationCap className={`w-4 h-4 ${role === "faculty" ? "text-white" : "text-blue-600"}`} />
                <span className={`font-medium ${role === "faculty" ? "text-white" : "text-blue-700"}`}>Faculty</span>
              </div>
              <div className={`flex items-center justify-center space-x-2 p-3 rounded-lg transition-colors duration-200 ${role === "admin" ? "bg-gray-800" : "bg-gray-50"}`}>
                <Shield className={`w-4 h-4 ${role === "admin" ? "text-white" : "text-gray-600"}`} />
                <span className={`font-medium ${role === "admin" ? "text-white" : "text-gray-700"}`}>Admin</span>
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-3 text-center">Contact IT support for password assistance</p>
            <p className="text-xs text-red-500 mt-1 text-center font-semibold">This login is for SREC college members only. Outsiders are not permitted.</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
} 