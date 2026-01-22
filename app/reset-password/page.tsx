"use client"

import { useState, Suspense } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowLeft, Lock, ShieldCheck } from "lucide-react"
import Link from "next/link"
import { useToast } from "@/components/ui/use-toast"
import { useRouter, useSearchParams } from "next/navigation"

function ResetPasswordForm() {
    const [newPassword, setNewPassword] = useState("")
    const [confirmPassword, setConfirmPassword] = useState("")
    const [loading, setLoading] = useState(false)
    const [success, setSuccess] = useState(false)
    const { toast } = useToast()
    const router = useRouter()
    const searchParams = useSearchParams()

    const token = searchParams.get("token")

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!token) {
            toast({ title: "Error", description: "Invalid or missing token." })
            return
        }

        if (newPassword !== confirmPassword) {
            toast({ title: "Error", description: "Passwords do not match." })
            return
        }

        if (newPassword.length < 6) {
            toast({ title: "Error", description: "Password must be at least 6 characters." })
            return
        }

        setLoading(true)

        try {
            const res = await fetch("/api/auth/reset-password", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ token, newPassword }),
            })

            const data = await res.json()

            if (res.ok) {
                setSuccess(true)
                toast({ title: "Success", description: "Password reset successfully." })
                setTimeout(() => {
                    router.push("/login")
                }, 3000)
            } else {
                toast({ title: "Error", description: data.error || "Failed to reset password" })
            }
        } catch {
            toast({ title: "Error", description: "An unexpected error occurred" })
        } finally {
            setLoading(false)
        }
    }

    if (success) {
        return (
            <div className="text-center py-6 space-y-4">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                    <ShieldCheck className="w-8 h-8 text-green-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900">Password Reset Complete!</h3>
                <p className="text-gray-600">
                    Your password has been successfully updated. You can now log in with your new password.
                </p>
                <Link href="/login">
                    <Button className="mt-4 w-full bg-blue-600 hover:bg-blue-700">Go to Login</Button>
                </Link>
            </div>
        )
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            {!token && (
                <div className="p-3 bg-red-50 text-red-600 rounded-md text-sm mb-4">
                    Error: Invalid password reset link. Please request a new one.
                </div>
            )}

            <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">New Password</label>
                <div className="relative">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <Input
                        type="password"
                        placeholder="Enter new password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="pl-10"
                        required
                    />
                </div>
            </div>

            <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Confirm Password</label>
                <div className="relative">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <Input
                        type="password"
                        placeholder="Confirm new password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="pl-10"
                        required
                    />
                </div>
            </div>

            <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700" disabled={loading || !token}>
                {loading ? "Resetting Password..." : "Reset Password"}
            </Button>
        </form>
    )
}

export default function ResetPasswordPage() {
    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
            <Card className="w-full max-w-md bg-white shadow-xl">
                <CardHeader>
                    <div className="flex items-center gap-2 mb-2">
                        <Link href="/login" className="text-gray-500 hover:text-gray-900 transition-colors">
                            <ArrowLeft className="w-5 h-5" />
                        </Link>
                        <CardTitle className="text-2xl text-gray-900">Reset Password</CardTitle>
                    </div>
                    <CardDescription>
                        Please enter your new password below.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Suspense fallback={<div className="flex justify-center p-4">Loading...</div>}>
                        <ResetPasswordForm />
                    </Suspense>
                </CardContent>
            </Card>
        </div>
    )
}
