"use client"

import { useEffect, useState, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { CheckCircle, Home, Plus } from "lucide-react"

function ThankYouContent() {
  const searchParams = useSearchParams();
  const facultyName = searchParams.get("faculty") || "";
  const activityTitle = searchParams.get("title") || "";
  const sdgGoal = searchParams.get("sdg") || "";
  const router = useRouter();

  const handleBackToDashboard = () => {
    router.push("/faculty");
  };

  const handleSubmitAnother = () => {
    router.push("/faculty");
  };

  if (!facultyName || !activityTitle || !sdgGoal) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl shadow-lg bg-white">
        <CardHeader className="text-center space-y-4">
          <div className="mx-auto w-20 h-20 bg-green-600 rounded-full flex items-center justify-center">
            <CheckCircle className="w-10 h-10 text-white" />
          </div>
          <CardTitle className="text-3xl font-bold text-gray-900">Submission Successful!</CardTitle>
        </CardHeader>
        <CardContent className="text-center space-y-6">
          <div className="bg-green-50 border border-green-200 rounded-lg p-6">
            <p className="text-lg text-gray-700 leading-relaxed">
              Thank you <span className="font-semibold text-green-700">{facultyName}</span> for organizing the SDG
              activity titled <span className="font-semibold text-blue-700">"{activityTitle}"</span> under{" "}
              <span className="font-semibold text-purple-700">{sdgGoal}</span>.
            </p>
            <p className="text-lg text-gray-700 mt-4">Your contribution supports our mission for a better future. 🌍</p>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h3 className="font-semibold text-gray-800 mb-2">What happens next?</h3>
            <ul className="text-sm text-gray-600 space-y-1 text-left">
              <li>• Your submission has been recorded and will be reviewed by the admin team</li>
              <li>• You will receive confirmation once your activity is approved</li>
              <li>• The activity data will be included in our SDG impact reports</li>
            </ul>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button onClick={handleBackToDashboard} className="bg-blue-600 hover:bg-blue-700 text-white font-medium">
              <Home className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
            <Button
              onClick={handleSubmitAnother}
              variant="outline"
              className="border-gray-300 hover:bg-gray-50 bg-transparent"
            >
              <Plus className="w-4 h-4 mr-2" />
              Submit Another Activity
            </Button>
          </div>

          <div className="pt-4 border-t border-gray-200">
            <p className="text-xs text-gray-500">For any questions or support, please contact the IT department</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function ThankYouPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">Loading...</div>
      </div>
    }>
      <ThankYouContent />
    </Suspense>
  );
}
