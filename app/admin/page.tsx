"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { LogOut, Download, Search, Eye, Calendar, Users, Database, Trash2, Pencil, Shield } from "lucide-react"
import * as XLSX from "xlsx"
import { useToast } from "@/components/ui/use-toast"

interface User {
  id: string
  username: string
  name: string
  role: string
  createdAt: string
}

interface User {
  id: string
  username: string
  name: string
  role: string
  createdAt: string
}

interface Submission {
  id: string
  username: string
  submittedBy: string
  sdgGoal: string
  facultyCoordinator: string
  activityTitle: string
  venue: string
  date: string
  beneficiaries: string
  resourcePerson: string | null
  photosLink: string
  reportFile: File | null
  reportLink: string
  submittedAt: string
}

export default function AdminDashboard() {
  const [user, setUser] = useState<any>(null)
  const [submissions, setSubmissions] = useState<Submission[]>([])
  const [filteredSubmissions, setFilteredSubmissions] = useState<Submission[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [filterSDG, setFilterSDG] = useState("All SDGs")
  const [fromDate, setFromDate] = useState("")
  const [toDate, setToDate] = useState("")
  const [usersList, setUsersList] = useState<User[]>([])
  const [newUser, setNewUser] = useState({ name: "", username: "", password: "", email: "", role: "faculty" })
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [editPassword, setEditPassword] = useState("")
  const [requests, setRequests] = useState<any[]>([])
  const router = useRouter()
  const { toast } = useToast()

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await fetch("/api/auth/me")
        if (!res.ok) {
          throw new Error("Not authenticated");
        }
        const data = await res.json()

        if (data.user.role !== "admin") {
          // Not an admin
          router.push("/login")
          return
        }

        setUser(data.user)
        loadSubmissions()
        loadUsers()
        loadRequests()
      } catch (e) {
        // Redirect to login if auth check fails
        router.push("/login")
      }
    }

    checkAuth()
  }, [router])

  const loadSubmissions = async () => {
    try {
      const res = await fetch("/api/event")
      const data = await res.json()
      setSubmissions(data.events || [])
      setFilteredSubmissions(data.events || [])
    } catch {
      toast({ title: "Error", description: "Failed to load events." })
    }
  }

  useEffect(() => {
    let filtered = submissions.filter((submission) => {
      const matchesSearch =
        submission.activityTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
        submission.submittedBy.toLowerCase().includes(searchTerm.toLowerCase()) ||
        submission.venue.toLowerCase().includes(searchTerm.toLowerCase())
      const matchesSDG = filterSDG === "All SDGs" || submission.sdgGoal === filterSDG
      // Date range filter
      const eventDate = new Date(submission.date)
      const from = fromDate ? new Date(fromDate) : null
      const to = toDate ? new Date(toDate) : null
      const matchesFrom = from ? eventDate >= from : true
      const matchesTo = to ? eventDate <= to : true
      return matchesSearch && matchesSDG && matchesFrom && matchesTo
    })
    // Remove sort
    setFilteredSubmissions(filtered)
  }, [submissions, searchTerm, filterSDG, fromDate, toDate])

  const getEventDayLabel = (eventDateString: string) => {
    const eventDate = new Date(eventDateString)
    const today = new Date()
    eventDate.setHours(0, 0, 0, 0)
    today.setHours(0, 0, 0, 0)
    const diffTime = eventDate.getTime() - today.getTime()
    const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24))
    if (diffDays === 0) return "Today"
    if (diffDays > 0) return `in ${diffDays} days`
    return `${Math.abs(diffDays)} days ago`
  }

  const loadUsers = async () => {
    try {
      const res = await fetch("/api/admin/users")
      const data = await res.json()
      setUsersList(data.users || [])
    } catch (e) {
      toast({ title: "Error", description: "Failed to load users" })
    }
  }

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newUser)
      })
      const data = await res.json()
      if (res.ok) {
        toast({ title: "Success", description: "User added successfully" })
        setNewUser({ name: "", username: "", password: "", email: "", role: "faculty" })
        loadUsers()
      } else {
        toast({ title: "Error", description: data.error })
      }
    } catch (e) {
      toast({ title: "Error", description: "Failed to add user" })
    }
  }

  const handleDeleteUser = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return
    try {
      const res = await fetch(`/api/admin/users?id=${id}`, { method: "DELETE" })
      if (res.ok) {
        toast({ title: "Success", description: "User deleted" })
        loadUsers()
      } else {
        toast({ title: "Error", description: "Failed to delete user" })
      }
    } catch (e) {
      toast({ title: "Error", description: "Failed to delete user" })
    }
  }

  const handleUpdateUser = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingUser) return

    try {
      const res = await fetch("/api/admin/users", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingUser.id,
          name: editingUser.name,
          password: editPassword || undefined // Only send if changed
        })
      })

      if (res.ok) {
        toast({ title: "Success", description: "User updated successfully" })
        setEditingUser(null)
        setEditPassword("")
        loadUsers()
      } else {
        toast({ title: "Error", description: "Failed to update user" })
      }
    } catch {
      toast({ title: "Error", description: "Failed to update user" })
    }
  }

  const loadRequests = async () => {
    try {
      const res = await fetch("/api/admin/requests")
      const data = await res.json()
      setRequests(data.requests || [])
    } catch {
      // Silent fail or toast
    }
  }

  const handleRequestAction = async (requestId: string, action: 'approve' | 'reject') => {
    try {
      const res = await fetch("/api/admin/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requestId, action })
      })
      if (res.ok) {
        toast({ title: "Success", description: `Request ${action}d` })
        loadRequests()
        loadUsers() // Reload users in case password changed
      } else {
        toast({ title: "Error", description: "Failed to process request" })
      }
    } catch {
      toast({ title: "Error", description: "Failed to process request" })
    }
  }


  const exportToExcel = () => {
    try {
      const exportData = filteredSubmissions.map((submission) => ({
        "Submission ID": submission.id,
        Username: submission.username,
        "Submitted By": submission.submittedBy,
        "SDG Goal": submission.sdgGoal,
        "Faculty Coordinator": submission.facultyCoordinator,
        "Activity Title": submission.activityTitle,
        Venue: submission.venue,
        Date: submission.date,
        Beneficiaries: submission.beneficiaries,
        "Resource Person": submission.resourcePerson || "N/A",
        "Days": getEventDayLabel(submission.date),
        "Submitted At": new Date(submission.submittedAt).toLocaleDateString(),
      }))
      const worksheet = XLSX.utils.json_to_sheet(exportData)
      const workbook = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(workbook, worksheet, "SDG Activities")
      const fileName = `SDG_Activities_${new Date().toISOString().split("T")[0]}.xlsx`
      XLSX.writeFile(workbook, fileName)
      toast({ title: "Exported", description: "Excel file downloaded." })
    } catch {
      toast({ title: "Error", description: "Failed to export Excel." })
    }
  }

  const handleBackup = () => {
    try {
      // Backup ALL submissions (not just filtered ones) with ALL fields
      const backupData = submissions.map((submission) => ({
        "Submission ID": submission.id,
        "Username": submission.username,
        "Submitted By": submission.submittedBy,
        "SDG Goal": submission.sdgGoal,
        "Faculty Coordinator": submission.facultyCoordinator,
        "Activity Title": submission.activityTitle,
        "Venue": submission.venue,
        "Date": submission.date,
        "Beneficiaries": submission.beneficiaries,
        "Resource Person": submission.resourcePerson || "",
        "Photos Link": submission.photosLink || "",
        "Report Link": submission.reportLink || "",
        "Submitted At": submission.submittedAt,
        "Status": "Pending" // Default for re-import
      }))

      const worksheet = XLSX.utils.json_to_sheet(backupData)
      const workbook = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(workbook, worksheet, "Full Database Backup")

      // Generate Excel file buffer
      const excelBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" })

      // Create Blob
      const data = new Blob([excelBuffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8" })

      // Generate filename with date
      const date = new Date().toISOString().split("T")[0]
      const fileName = `SDG_Backup_ALL_${date}.xlsx`

      // Manually trigger download
      const url = window.URL.createObjectURL(data)
      const link = document.createElement("a")
      link.href = url
      link.setAttribute("download", fileName)
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)

      toast({ title: "Backup Complete", description: "Full database backup downloaded as Excel." })
    } catch (error) {
      console.error("Backup error:", error)
      toast({ title: "Error", description: "Failed to generate backup." })
    }
  }

  const handleReset = async () => {
    if (!window.confirm("ARE YOU SURE? This will DELETE ALL DATA forever. This action cannot be undone.")) {
      return
    }

    const confirm2 = window.prompt("Type 'DELETE' to confirm database reset:")
    if (confirm2 !== "DELETE") {
      return
    }

    try {
      const res = await fetch("/api/admin/reset", { method: "DELETE" })
      if (!res.ok) throw new Error("Reset failed")
      toast({ title: "Success", description: "Database has been reset." })
      setSubmissions([])
      setFilteredSubmissions([])
    } catch {
      toast({ title: "Error", description: "Failed to reset database." })
    }
  }

  const handleLogout = () => {
    localStorage.removeItem("user")
    router.push("/")
  }

  const eventsThisMonth = submissions.filter((s) => {
    const eventDate = new Date(s.date)
    const now = new Date()
    return eventDate.getMonth() === now.getMonth() && eventDate.getFullYear() === now.getFullYear()
  }).length

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">Loading...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
            <p className="text-gray-600 mt-1">SDG Activities Management</p>
          </div>
          <Button
            onClick={handleLogout}
            variant="outline"
            className="flex items-center gap-2 border-gray-300 hover:bg-gray-50 bg-transparent"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </Button>

        </div>

        {/* Database Management */}
        <Card className="mb-6 bg-white shadow-lg border-l-4 border-l-purple-500">
          <CardHeader>
            <CardTitle className="text-xl text-gray-900 flex items-center gap-2">
              <Database className="w-5 h-5 text-purple-600" />
              Database Management
            </CardTitle>
            <CardDescription>
              Download all data as an Excel file. Use this for safe-keeping or transferring data.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex gap-4">
            <Button onClick={handleBackup} variant="outline" className="border-gray-300 hover:bg-gray-50 text-gray-700">
              <Download className="w-4 h-4 mr-2" />
              Backup to Excel
            </Button>
            <Button onClick={handleReset} variant="destructive" className="bg-red-600 hover:bg-red-700">
              <Trash2 className="w-4 h-4 mr-2" />
              Reset Database (Delete All)
            </Button>
          </CardContent>
        </Card>



        {/* Password Reset Requests */}
        {requests.length > 0 && (
          <Card className="mb-6 bg-white shadow-lg border-l-4 border-l-orange-500">
            <CardHeader>
              <CardTitle className="text-xl text-gray-900 flex items-center gap-2">
                <Shield className="w-5 h-5 text-orange-600" />
                Pending Password Requests
              </CardTitle>
              <CardDescription>Review and approve password change requests.</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Username</TableHead>
                    <TableHead>Requested Password</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {requests.map((req: any) => (
                    <TableRow key={req.id}>
                      <TableCell className="font-medium">{req.username}</TableCell>
                      <TableCell className="font-mono bg-gray-50 p-1 rounded">{req.newPassword}</TableCell>
                      <TableCell>{new Date(req.createdAt).toLocaleDateString()}</TableCell>
                      <TableCell className="flex gap-2">
                        <Button size="sm" className="bg-green-600 hover:bg-green-700" onClick={() => handleRequestAction(req.id, 'approve')}>
                          Approve
                        </Button>
                        <Button size="sm" variant="destructive" onClick={() => handleRequestAction(req.id, 'reject')}>
                          Reject
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}

        {/* User Management Section */}
        <Card className="mb-6 bg-white shadow-lg border-l-4 border-l-blue-500">
          <CardHeader>
            <CardTitle className="text-xl text-gray-900 flex items-center gap-2">
              <Users className="w-5 h-5 text-blue-600" />
              User Management
            </CardTitle>
            <CardDescription>Manage faculty access.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Add User Form */}
              <div className="md:col-span-1 bg-gray-50 p-4 rounded-lg">
                <h3 className="font-semibold mb-3">Add New User</h3>
                <form onSubmit={handleAddUser} className="space-y-3">
                  <Input placeholder="Full Name" value={newUser.name} onChange={e => setNewUser({ ...newUser, name: e.target.value })} required />
                  <Input placeholder="Email Address" type="email" value={newUser.email} onChange={e => setNewUser({ ...newUser, email: e.target.value })} required />
                  <Input placeholder="Username" value={newUser.username} onChange={e => setNewUser({ ...newUser, username: e.target.value })} required />
                  <Input placeholder="Password" value={newUser.password} onChange={e => setNewUser({ ...newUser, password: e.target.value })} required />
                  <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700">Add User</Button>
                </form>
              </div>

              {/* User List */}
              <div className="md:col-span-2">
                <h3 className="font-semibold mb-3">Existing Users ({usersList.length})</h3>
                <div className="max-h-60 overflow-y-auto border rounded-lg">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Username</TableHead>
                        <TableHead>Role</TableHead>
                        <TableHead>Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {usersList.map(u => (
                        <TableRow key={u.id}>
                          <TableCell>{u.name}</TableCell>
                          <TableCell>{u.username}</TableCell>
                          <TableCell><Badge variant="outline">{u.role}</Badge></TableCell>
                          <TableCell>
                            {u.role !== 'admin' && (
                              <div className="flex gap-2">
                                <Button size="sm" variant="ghost" className="text-blue-500 hover:text-blue-700 hover:bg-blue-50"
                                  onClick={() => { setEditingUser(u); setEditPassword(""); }}>
                                  <Pencil className="w-4 h-4" />
                                </Button>
                                <Button size="sm" variant="ghost" className="text-red-500 hover:text-red-700 hover:bg-red-50" onClick={() => handleDeleteUser(u.id)}>
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </div>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* User Management Section */}


        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="bg-white shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Submissions</p>
                  <p className="text-3xl font-bold text-gray-900">{submissions.length}</p>
                </div>
                <Eye className="w-8 h-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">This Month</p>
                  <p className="text-3xl font-bold text-green-600">{eventsThisMonth}</p>
                </div>
                <Calendar className="w-8 h-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Beneficiaries</p>
                  <p className="text-3xl font-bold text-purple-600">
                    {submissions.reduce((sum, s) => sum + Number.parseInt(s.beneficiaries || "0"), 0)}
                  </p>
                </div>
                <Users className="w-8 h-8 text-purple-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters and Export */}
        <Card className="mb-6 bg-white shadow-lg">
          <CardHeader>
            <CardTitle className="text-xl text-gray-900">Filters & Export</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Search</label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    placeholder="Search activities..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 border-gray-300 focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">SDG Goal</label>
                <Select value={filterSDG} onValueChange={setFilterSDG}>
                  <SelectTrigger className="border-gray-300 focus:border-blue-500">
                    <SelectValue placeholder="All SDGs" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="All SDGs">All SDGs</SelectItem>
                    <SelectItem value="SDG-3">SDG-3</SelectItem>
                    <SelectItem value="SDG-4">SDG-4</SelectItem>
                    <SelectItem value="SDG-5">SDG-5</SelectItem>
                    <SelectItem value="SDG-6">SDG-6</SelectItem>
                    <SelectItem value="SDG-7">SDG-7</SelectItem>
                    <SelectItem value="SDG-9">SDG-9</SelectItem>
                    <SelectItem value="SDG-11">SDG-11</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">From Date</label>
                <Input
                  type="date"
                  value={fromDate}
                  onChange={e => setFromDate(e.target.value)}
                  className="border-gray-300 focus:border-blue-500"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">To Date</label>
                <Input
                  type="date"
                  value={toDate}
                  onChange={e => setToDate(e.target.value)}
                  className="border-gray-300 focus:border-blue-500"
                />
              </div>

              <Button onClick={exportToExcel} className="bg-green-600 hover:bg-green-700 text-white">
                <Download className="w-4 h-4 mr-2" />
                Export Excel
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Submissions Table */}
        <Card className="bg-white shadow-lg">
          <CardHeader>
            <CardTitle className="text-xl text-gray-900">Activity Submissions</CardTitle>
            <CardDescription>
              {filteredSubmissions.length} of {submissions.length} submissions
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Username</TableHead>
                    <TableHead>SDG Goal</TableHead>
                    <TableHead>Faculty Name</TableHead>
                    <TableHead>Activity Title</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Venue</TableHead>
                    <TableHead>Beneficiaries</TableHead>
                    <TableHead>Resource Person</TableHead>
                    <TableHead>Days</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredSubmissions.map((submission) => (
                    <TableRow key={submission.id}>
                      <TableCell className="font-medium">{submission.username}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                          {submission.sdgGoal}
                        </Badge>
                      </TableCell>
                      <TableCell className="max-w-[200px] truncate" title={submission.submittedBy}>
                        {submission.submittedBy}
                      </TableCell>
                      <TableCell className="max-w-[250px] truncate" title={submission.activityTitle}>
                        {submission.activityTitle}
                      </TableCell>
                      <TableCell>{new Date(submission.date).toLocaleDateString()}</TableCell>
                      <TableCell className="max-w-[150px] truncate" title={submission.venue}>
                        {submission.venue}
                      </TableCell>
                      <TableCell className="text-center">{submission.beneficiaries}</TableCell>
                      <TableCell className="max-w-[150px] truncate" title={submission.resourcePerson || "N/A"}>
                        {submission.resourcePerson || "N/A"}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="secondary"
                          className={
                            getEventDayLabel(submission.date) === "Today"
                              ? "bg-blue-100 text-blue-800"
                              : getEventDayLabel(submission.date).includes("ago")
                                ? "bg-gray-100 text-gray-800"
                                : "bg-green-100 text-green-800"
                          }
                        >
                          {getEventDayLabel(submission.date)}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              {filteredSubmissions.length === 0 && (
                <div className="text-center py-8 text-gray-500">No submissions found matching your criteria.</div>
              )}
            </div>
          </CardContent>
        </Card>

        <Dialog open={!!editingUser} onOpenChange={(open) => !open && setEditingUser(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit User: {editingUser?.username}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleUpdateUser} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Full Name</label>
                <Input
                  value={editingUser?.name || ""}
                  onChange={e => setEditingUser(prev => prev ? { ...prev, name: e.target.value } : null)}
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">New Password</label>
                <Input
                  placeholder="Leave blank to keep current"
                  value={editPassword}
                  onChange={e => setEditPassword(e.target.value)}
                />
                <p className="text-xs text-gray-500">Only enter if you want to change it.</p>
              </div>
              <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700">Save Changes</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </div >
  )
}
