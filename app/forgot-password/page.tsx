
"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowLeft, Mail, Shield } from "lucide-react"
import Link from "next/link"
import { useToast } from "@/components/ui/use-toast"

export default function ForgotPasswordPage() {
    const [username, setUsername] = useState("")
    const [newPassword, setNewPassword] = useState("")
    const [loading, setLoading] = useState(false)
    const [sent, setSent] = useState(false)
    const { toast } = useToast()

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)

        try {
            const res = await fetch("/api/auth/request-reset", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ username, newPassword }),
            })

            const data = await res.json()

            if (res.ok) {
                setSent(true)
                toast({ title: "Request Sent", description: "Your password reset request has been sent to the admin for approval." })
            } else {
                toast({ title: "Error", description: data.error || "Something went wrong" })
            }
        } catch {
            toast({ title: "Error", description: "Failed to send request" })
        } finally {
            setLoading(false)
        }
    }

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
                        Enter your username and the new password you want to set. Admin will review your request.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {!sent ? (
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-700">Username</label>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                                    <Input
                                        placeholder="Enter your university ID / username"
                                        value={username}
                                        onChange={(e) => setUsername(e.target.value)}
                                        className="pl-10"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-700">New Password</label>
                                <div className="relative">
                                    <Shield className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                                    <Input
                                        type="password"
                                        placeholder="Enter your new password"
                                        value={newPassword}
                                        onChange={(e) => setNewPassword(e.target.value)}
                                        className="pl-10"
                                        required
                                    />
                                </div>
                            </div>

                            <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700" disabled={loading}>
                                {loading ? "Sending Request..." : "Request Password Reset"}
                            </Button>
                        </form>
                    ) : (
                        <div className="text-center py-6 space-y-4">
                            <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto">
                                <Shield className="w-8 h-8 text-orange-600" />
                            </div>
                            <h3 className="text-xl font-semibold text-gray-900">Request Sent!</h3>
                            <p className="text-gray-600">
                                Your request to reset the password for <strong>{username}</strong> has been submitted.
                                <br /><br />
                                Please wait for the administrator to approve your request. You will be able to login with your new password once approved.
                            </p>
                            <Link href="/login">
                                <Button variant="outline" className="mt-4 w-full">Return to Login</Button>
                            </Link>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div >
    )
}
