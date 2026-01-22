"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { CalendarIcon, LogOut, FileText, ImageIcon, Edit, Upload, Download, Eye } from "lucide-react"
import { useToast } from "@/components/ui/use-toast"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import * as XLSX from "xlsx"

const sdgGoals = [
  { value: "SDG-3", label: "🏥 SDG-3: Good Health and Well-Being" },
  { value: "SDG-4", label: "📚 SDG-4: Quality Education" },
  { value: "SDG-5", label: "⚖️ SDG-5: Gender Equality" },
  { value: "SDG-6", label: "💧 SDG-6: Clean Water and Sanitation" },
  { value: "SDG-7", label: "⚡ SDG-7: Affordable and Clean Energy" },
  { value: "SDG-9", label: "🏗️ SDG-9: Industry, Innovation & Infrastructure" },
  { value: "SDG-11", label: "🏙️ SDG-11: Sustainable Cities and Communities" },
]

const facultyCoordinators = [
  "Dr. M.R.M. Krishnappa (Asso. Prof./Physics)",
  "Dr. S. Nithyanandan (Physical Director)",
  "Dr. B. Nataraj (Asso. Prof./ECE)",
  "Dr. P. Mathiyalagan (Asso. Prof./CSE)",
  "Mrs.S.Jansi Rani, AP(Sl.Gr)/IT",
  "Dr. S. Krishnaprabha (Asso. Prof./MBA)",
  "Dr. S. Hema (Asso. Prof./Civil)",
  "Dr. A. Kishore Kumar (AP(Sl.G)/RA)",
  "Dr. P. Sebastian Vindro Jude (AP(Sl.G)/EEE)",
  "Mr. R. Mohankumar (AP(Sl.G)/EEE)",
  "Dr. N. Gunasekar (Asso. Prof./Mech)",
  "Dr. R. Raveen (AP(Sr.G)/Mech)",
  "Dr. V. Radhika (Asso. Prof./BME)",
  "Dr. J. Sreeja (AP(Sl.G)/Chemistry)",
]

interface PreviousEvent {
  id: string
  username: string
  submittedBy: string
  sdgGoal: string
  facultyCoordinator: string
  activityTitle: string
  venue: string
  date: string
  beneficiaries: number
  resourcePerson: string | null
  photosLink: string | null
  reportLink: string | null
  submittedAt: string
  status: string
}

export default function FacultyDashboard() {
  const [user, setUser] = useState<any>(null)
  const [selectedDate, setSelectedDate] = useState("")
  const [formData, setFormData] = useState({
    sdgGoal: "",
    facultyCoordinator: [] as string[],
    activityTitle: "",
    venue: "",
    beneficiaries: "",
    resourcePerson: "",
    reportFile: null as File | null,
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [previousEvents, setPreviousEvents] = useState<PreviousEvent[]>([])
  const [showPreviousEvents, setShowPreviousEvents] = useState(false)
  const [editingEvent, setEditingEvent] = useState<PreviousEvent | null>(null)
  const [editFormData, setEditFormData] = useState({
    sdgGoal: "",
    facultyCoordinator: [] as string[],
    activityTitle: "",
    venue: "",
    beneficiaries: "",
    resourcePerson: "",
    date: "",
  })
  const router = useRouter()
  const { toast } = useToast()

  useEffect(() => {
    const userData = localStorage.getItem("user")
    if (!userData) {
      router.push("/")
      return
    }

    const parsedUser = JSON.parse(userData)
    if (parsedUser.role !== "faculty") {
      router.push("/")
      return
    }

    setUser(parsedUser)
    loadPreviousEvents(parsedUser.username)
  }, [router])

  const loadPreviousEvents = async (username: string) => {
    try {
      const res = await fetch(`/api/faculty?username=${encodeURIComponent(username)}`)
      const data = await res.json()
      setPreviousEvents(data.events || [])
    } catch (error) {
      console.error('Failed to load previous events:', error)
    }
  }

  const handleInputChange = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleFacultyCoordinatorChange = (faculty: string) => {
    setFormData((prev) => {
      const exists = prev.facultyCoordinator.includes(faculty)
      return {
        ...prev,
        facultyCoordinator: exists
          ? prev.facultyCoordinator.filter((f) => f !== faculty)
          : [...prev.facultyCoordinator, faculty],
      }
    })
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file && file.type === "application/pdf") {
      setFormData((prev) => ({ ...prev, reportFile: file }))
      setError("")
    } else {
      setError("Please upload a PDF file for the report")
    }
  }

  const formatDate = (dateString: string) => {
    if (!dateString) return ""
    const date = new Date(dateString)
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    if (!selectedDate) {
      setError("Please select a date for the activity")
      setLoading(false)
      return
    }

    // Validate required fields
    const requiredFields = ["sdgGoal", "facultyCoordinator", "activityTitle", "venue", "beneficiaries"]
    for (const field of requiredFields) {
      if (!formData[field as keyof typeof formData] || (field === "facultyCoordinator" && formData.facultyCoordinator.length === 0)) {
        setError(`Please fill in the ${field.replace(/([A-Z])/g, " $1").toLowerCase()}`)
        setLoading(false)
        return
      }
    }

    try {
      const res = await fetch("/api/event", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: user.username,
          submittedBy: user.name,
          sdgGoal: formData.sdgGoal,
          facultyCoordinator: formData.facultyCoordinator.join(", "),
          activityTitle: formData.activityTitle,
          venue: formData.venue,
          date: selectedDate,
          beneficiaries: Number(formData.beneficiaries),
          resourcePerson: formData.resourcePerson || null,
          photosLink: "", // Optionally add photo/report links
          reportLink: "",
        }),
      })
      if (!res.ok) throw new Error("Failed to submit event")
      toast({ title: "Success", description: "Activity submitted successfully!" })

      // Reload previous events
      await loadPreviousEvents(user.username)

      // Fetch the latest event for this user
      const eventRes = await fetch(`/api/event?username=${encodeURIComponent(user.username)}&latest=1`)
      const eventData = await eventRes.json()
      const event = eventData.events && eventData.events[0]

      // Send confirmation email to faculty
      await fetch("/api/send-mail", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: user.username.includes("@") ? user.username : "js899896@gmail.com",
          facultyName: user.name,
          details: `\n      SDG Goal: ${formData.sdgGoal}\n      Faculty Coordinator: ${formData.facultyCoordinator.join(", ")}\n      Activity Title: ${formData.activityTitle}\n      Venue: ${formData.venue}\n      Date: ${selectedDate}\n      Beneficiaries: ${formData.beneficiaries}\n      Resource Person: ${formData.resourcePerson || 'N/A'}\n    `,
        }),
      })

      if (event) {
        router.push(`/thank-you?faculty=${encodeURIComponent(user.name)}&title=${encodeURIComponent(event.activityTitle)}&sdg=${encodeURIComponent(event.sdgGoal)}`)
      } else {
        router.push("/thank-you")
      }
    } catch (err) {
      setError("Failed to submit activity. Please try again.")
      toast({ title: "Error", description: "Failed to submit activity." })
    } finally {
      setLoading(false)
    }
  }

  const handleEditEvent = (event: PreviousEvent) => {
    setEditingEvent(event)
    setEditFormData({
      sdgGoal: event.sdgGoal,
      facultyCoordinator: event.facultyCoordinator.split(", ").filter(Boolean),
      activityTitle: event.activityTitle,
      venue: event.venue,
      beneficiaries: event.beneficiaries.toString(),
      resourcePerson: event.resourcePerson || "",
      date: new Date(event.date).toISOString().split('T')[0],
    })
  }

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingEvent) return

    try {
      const res = await fetch("/api/faculty", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingEvent.id,
          sdgGoal: editFormData.sdgGoal,
          facultyCoordinator: editFormData.facultyCoordinator.join(", "),
          activityTitle: editFormData.activityTitle,
          venue: editFormData.venue,
          date: editFormData.date,
          beneficiaries: Number(editFormData.beneficiaries),
          resourcePerson: editFormData.resourcePerson || null,
        }),
      })

      if (!res.ok) throw new Error("Failed to update event")

      toast({ title: "Success", description: "Event updated successfully!" })
      setEditingEvent(null)
      await loadPreviousEvents(user.username)
    } catch (err) {
      toast({ title: "Error", description: "Failed to update event." })
    }
  }

  const handleImportExcel = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('username', user.username)

      const res = await fetch("/api/faculty", {
        method: "POST",
        body: formData,
      })

      const data = await res.json()

      if (res.ok) {
        toast({ title: "Success", description: data.message })
        await loadPreviousEvents(user.username)
      } else {
        toast({ title: "Error", description: data.error })
      }
    } catch (err) {
      toast({ title: "Error", description: "Failed to import Excel file." })
    }
  }

  const exportTemplate = () => {
    const template = [
      {
        'Activity Title': 'Sample Activity',
        'SDG Goal': 'SDG-4',
        'Faculty Coordinator': 'Dr. Sample Name',
        'Venue': 'Sample Venue',
        'Date': '2024-01-01',
        'Beneficiaries': 50,
        'Resource Person': 'Dr. Resource Person',
        'Photos Link': 'https://drive.google.com/...',
        'Report Link': 'https://drive.google.com/...',
      }
    ]

    const worksheet = XLSX.utils.json_to_sheet(template)
    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, "Template")
    XLSX.writeFile(workbook, "faculty_activity_template.xlsx")
  }

  const handleLogout = () => {
    localStorage.removeItem("user")
    router.push("/")
  }

  // Export only this faculty's events to Excel
  const exportMyExcel = () => {
    if (!previousEvents.length) {
      toast({ title: "No Data", description: "No activities to export." })
      return
    }
    const exportData = previousEvents.map((event) => ({
      "Activity Title": event.activityTitle,
      "SDG Goal": event.sdgGoal,
      "Faculty Coordinator": event.facultyCoordinator,
      "Venue": event.venue,
      "Date": event.date,
      "Beneficiaries": event.beneficiaries,
      "Resource Person": event.resourcePerson || "N/A",
      "Photos Link": event.photosLink || "",
      "Report Link": event.reportLink || "",
      "Status": event.status,
      "Submitted At": new Date(event.submittedAt).toLocaleDateString(),
    }))
    const worksheet = XLSX.utils.json_to_sheet(exportData)
    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, "My Activities")
    const fileName = `My_Activities_${user.username}_${new Date().toISOString().split("T")[0]}.xlsx`
    XLSX.writeFile(workbook, fileName)
    toast({ title: "Exported", description: "Excel file downloaded." })
  }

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
            <h1 className="text-3xl font-bold text-gray-900">Faculty Dashboard</h1>
            <p className="text-gray-600 mt-1">Welcome, {user.name}</p>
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

        {/* Action Buttons */}
        <div className="flex gap-4 mb-8">
          <Dialog open={showPreviousEvents} onOpenChange={setShowPreviousEvents}>
            <DialogTrigger asChild>
              <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                <Edit className="w-4 h-4 mr-2" />
                Edit Previous Work
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Your Previous Work</DialogTitle>
                <DialogDescription>
                  View and edit your previously submitted activities
                </DialogDescription>
              </DialogHeader>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Activity Title</TableHead>
                      <TableHead>SDG Goal</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Venue</TableHead>
                      <TableHead>Beneficiaries</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {previousEvents.map((event) => (
                      <TableRow key={event.id}>
                        <TableCell className="max-w-[200px] truncate" title={event.activityTitle}>
                          {event.activityTitle}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                            {event.sdgGoal}
                          </Badge>
                        </TableCell>
                        <TableCell>{new Date(event.date).toLocaleDateString()}</TableCell>
                        <TableCell className="max-w-[150px] truncate" title={event.venue}>
                          {event.venue}
                        </TableCell>
                        <TableCell>{event.beneficiaries}</TableCell>
                        <TableCell>
                          <Button
                            size="sm"
                            onClick={() => handleEditEvent(event)}
                            className="bg-green-600 hover:bg-green-700 text-white"
                          >
                            <Edit className="w-3 h-3 mr-1" />
                            Edit
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                {previousEvents.length === 0 && (
                  <div className="text-center py-8 text-gray-500">No previous work found.</div>
                )}
              </div>
            </DialogContent>
          </Dialog>

          <Button
            variant="outline"
            className="flex items-center"
            onClick={exportMyExcel}
          >
            <Upload className="w-4 h-4 mr-2" />
            Export Excel
          </Button>
        </div>

        {/* Activity Submission Form */}
        <Card className="shadow-lg bg-white">
          <CardHeader className="bg-blue-600 text-white">
            <CardTitle className="text-2xl">Submit SDG Activity Details</CardTitle>
            <CardDescription className="text-blue-100">
              Please fill in all the required information about your SDG-related activity
            </CardDescription>
          </CardHeader>
          <CardContent className="p-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* SDG Goal */}
                <div className="space-y-2">
                  <Label htmlFor="sdgGoal" className="text-gray-700 font-medium">
                    SDG Goal <span className="text-red-500">*</span>
                  </Label>
                  <Select value={formData.sdgGoal} onValueChange={(value) => handleInputChange("sdgGoal", value)}>
                    <SelectTrigger className="h-11 border-gray-300 focus:border-blue-500">
                      <SelectValue placeholder="Select SDG Goal" />
                    </SelectTrigger>
                    <SelectContent>
                      {sdgGoals.map((goal) => (
                        <SelectItem key={goal.value} value={goal.value}>
                          {goal.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Faculty Coordinator */}
                <div className="space-y-2">
                  <Label htmlFor="facultyCoordinator" className="text-gray-700 font-medium">
                    Faculty Coordinator <span className="text-red-500">*</span>
                  </Label>
                  <div className="grid grid-cols-1 gap-2 max-h-40 overflow-y-auto border rounded-md p-2">
                    {facultyCoordinators.map((faculty) => (
                      <label key={faculty} className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={formData.facultyCoordinator.includes(faculty)}
                          onChange={() => handleFacultyCoordinatorChange(faculty)}
                          className="accent-blue-600 w-4 h-4"
                        />
                        <span>{faculty}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              {/* Activity Title */}
              <div className="space-y-2">
                <Label htmlFor="activityTitle" className="text-gray-700 font-medium">
                  Activity Title <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="activityTitle"
                  placeholder="Enter the title of your SDG activity"
                  value={formData.activityTitle}
                  onChange={(e) => handleInputChange("activityTitle", e.target.value)}
                  className="h-11 border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Venue */}
                <div className="space-y-2">
                  <Label htmlFor="venue" className="text-gray-700 font-medium">
                    Venue <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="venue"
                    placeholder="Enter the venue"
                    value={formData.venue}
                    onChange={(e) => handleInputChange("venue", e.target.value)}
                    className="h-11 border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                  />
                </div>

                {/* Date */}
                <div className="space-y-2">
                  <Label htmlFor="activityDate" className="text-gray-700 font-medium">
                    Date of Activity <span className="text-red-500">*</span>
                  </Label>
                  <div className="relative">
                    <CalendarIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <Input
                      id="activityDate"
                      type="date"
                      value={selectedDate}
                      onChange={(e) => setSelectedDate(e.target.value)}
                      className="h-11 pl-10 border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                    />
                  </div>
                  {selectedDate && <p className="text-sm text-gray-600">Selected: {formatDate(selectedDate)}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Number of Beneficiaries */}
                <div className="space-y-2">
                  <Label htmlFor="beneficiaries" className="text-gray-700 font-medium">
                    Number of Beneficiaries <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="beneficiaries"
                    type="number"
                    min="1"
                    placeholder="Enter number of beneficiaries"
                    value={formData.beneficiaries}
                    onChange={(e) => handleInputChange("beneficiaries", e.target.value)}
                    className="h-11 border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                  />
                </div>

                {/* Resource Person */}
                <div className="space-y-2">
                  <Label htmlFor="resourcePerson" className="text-gray-700 font-medium">
                    Resource Person
                  </Label>
                  <Input
                    id="resourcePerson"
                    placeholder="Enter resource person name (optional)"
                    value={formData.resourcePerson}
                    onChange={(e) => handleInputChange("resourcePerson", e.target.value)}
                    className="h-11 border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Upload Photos */}
              <div className="space-y-3">
                <Label className="text-gray-700 font-medium">Photos</Label>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-start space-x-3">
                    <ImageIcon className="w-5 h-5 text-blue-600 mt-0.5" />
                    <div>
                      <p className="text-gray-700 mb-3">Upload your activity photos to the shared Drive folder:</p>
                      <a
                        href="https://drive.google.com/drive/folders/1Cc3u-sI9VV6rWuRJE-R0go157QFw86kp"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-lg transition-colors"
                      >
                        📁 Open Photos Folder
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              {/* Upload Report */}
              <div className="space-y-4">
                <Label className="text-gray-700 font-medium">Reports</Label>

                {/* Google Drive */}
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <div className="flex items-start space-x-3">
                    <FileText className="w-5 h-5 text-green-600 mt-0.5" />
                    <div>
                      <p className="text-green-800 font-medium mb-2">Upload to shared Drive folder</p>
                      <p className="text-gray-700 mb-3">Upload your report to the shared Drive folder:</p>
                      <a
                        href="https://drive.google.com/drive/folders/1Kjqx4JODKsw4ALlJ6SdWLvxpsc-11xtx"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block bg-green-600 hover:bg-green-700 text-white font-medium px-4 py-2 rounded-lg transition-colors"
                      >
                        📄 Open Reports Folder
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              {error && (
                <Alert className="border-red-200 bg-red-50">
                  <AlertDescription className="text-red-700">{error}</AlertDescription>
                </Alert>
              )}

              <Button
                type="submit"
                className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-white font-medium"
                disabled={loading}
              >
                {loading ? "Submitting..." : "Submit Activity Details"}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Edit Event Dialog */}
        {editingEvent && (
          <Dialog open={!!editingEvent} onOpenChange={() => setEditingEvent(null)}>
            <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Edit Activity</DialogTitle>
                <DialogDescription>
                  Update the details of your activity
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleEditSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>SDG Goal</Label>
                    <Select value={editFormData.sdgGoal} onValueChange={(value) => setEditFormData(prev => ({ ...prev, sdgGoal: value }))}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {sdgGoals.map((goal) => (
                          <SelectItem key={goal.value} value={goal.value}>
                            {goal.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Date</Label>
                    <Input
                      type="date"
                      value={editFormData.date}
                      onChange={(e) => setEditFormData(prev => ({ ...prev, date: e.target.value }))}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Activity Title</Label>
                  <Input
                    value={editFormData.activityTitle}
                    onChange={(e) => setEditFormData(prev => ({ ...prev, activityTitle: e.target.value }))}
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Venue</Label>
                    <Input
                      value={editFormData.venue}
                      onChange={(e) => setEditFormData(prev => ({ ...prev, venue: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Beneficiaries</Label>
                    <Input
                      type="number"
                      value={editFormData.beneficiaries}
                      onChange={(e) => setEditFormData(prev => ({ ...prev, beneficiaries: e.target.value }))}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Resource Person</Label>
                  <Input
                    value={editFormData.resourcePerson}
                    onChange={(e) => setEditFormData(prev => ({ ...prev, resourcePerson: e.target.value }))}
                    placeholder="Enter resource person name"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Faculty Coordinator</Label>
                  <div className="grid grid-cols-1 gap-2 max-h-32 overflow-y-auto border rounded-md p-2">
                    {facultyCoordinators.map((faculty) => (
                      <label key={faculty} className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={editFormData.facultyCoordinator.includes(faculty)}
                          onChange={() => {
                            const exists = editFormData.facultyCoordinator.includes(faculty)
                            setEditFormData(prev => ({
                              ...prev,
                              facultyCoordinator: exists
                                ? prev.facultyCoordinator.filter(f => f !== faculty)
                                : [...prev.facultyCoordinator, faculty]
                            }))
                          }}
                          className="accent-blue-600 w-4 h-4"
                        />
                        <span className="text-sm">{faculty}</span>
                      </label>
                    ))}
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button type="submit" className="flex-1">
                    Update Activity
                  </Button>
                  <Button type="button" variant="outline" onClick={() => setEditingEvent(null)}>
                    Cancel
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>
    </div>
  )
}
