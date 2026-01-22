"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import { Card, CardContent } from "@/components/ui/card"
import { ChevronLeft, ChevronRight, Users, Award, Globe, Leaf, Heart, Zap } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"

const heroSlides = [
  {
    title: "",
    subtitle: "",
    description: "",
    image: "/img/sdg/sdg3.png",
    color: "#4C9F38",
  },
  {
    title: "",
    subtitle: "",
    description: "",
    image: "/img/sdg/sdg4.png",
    color: "#C5192D",
  },
  {
    title: "",
    subtitle: "",
    description: "",
    image: "/img/sdg/sdg5.png",
    color: "#FF3A21",
  },
  {
    title: "",
    subtitle: "",
    description: "",
    image: "/img/sdg/sdg6.png",
    color: "#26BDE2",
  },
  {
    title: "",
    subtitle: "",
    description: "",
    image: "/img/sdg/sdg7.png",
    color: "#FCC30B",
  },
  {
    title: "",
    subtitle: "",
    description: "",
    image: "/img/sdg/sdg9.png",
    color: "#FD6925",
  },
  {
    title: "",
    subtitle: "",
    description: "",
    image: "/img/sdg/sdg11.png",
    color: "#FD9D24",
  },
]

const sdgGoals = [
  { icon: Heart, title: "Good Health", color: "bg-red-500" },
  { icon: Users, title: "Quality Education", color: "bg-blue-500" },
  { icon: Leaf, title: "Climate Action", color: "bg-green-500" },
  { icon: Zap, title: "Clean Energy", color: "bg-yellow-500" },
  { icon: Globe, title: "Partnerships", color: "bg-purple-500" },
  { icon: Award, title: "Innovation", color: "bg-orange-500" },
]

export default function HomePage() {
  const [currentSlide, setCurrentSlide] = useState(0)

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSlides.length)
    }, 5000)
    return () => clearInterval(timer)
  }, [])

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % heroSlides.length)
  }

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length)
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Main Header */}
      <div className="bg-white shadow-md py-6 px-4">
        <div className="container mx-auto flex justify-between items-center">
          <div className="flex h-24 items-center">
            <Image
              src="/img/srec_header_logo.png"
              alt="SREC Logo"
              width={600}
              height={120}
              className="object-contain h-full w-auto"
              priority
            />
          </div>
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 flex items-center justify-center">
              <Image src="/img/logo1.png" alt="SDG Logo" width={60} height={60} className="object-contain" />
            </div>
            {/* Login Button */}
            <Link href="/login">
              <Button className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-6 py-2 rounded-lg ml-4">Login</Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Hero Section */}
      <div className="relative h-[600px] overflow-hidden">
        {heroSlides.map((slide, index) => (
          <div
            key={index}
            className={`absolute inset-0 transition-opacity duration-1000 ${index === currentSlide ? "opacity-100" : "opacity-0"
              }`}
          >
            <div
              className="relative w-full h-full flex items-center justify-center"
              style={{ backgroundColor: slide.color }}
            >
              <Image
                src={slide.image || "/placeholder.svg"}
                alt={`Slide ${index + 1}`}
                fill
                className="object-contain"
                priority={index === 0}
              />
            </div>
          </div>
        ))}

        {/* Navigation Arrows */}
        <button
          onClick={prevSlide}
          className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-full"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
        <button
          onClick={nextSlide}
          className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-full"
        >
          <ChevronRight className="w-6 h-6" />
        </button>

        {/* Slide Indicators */}
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2">
          {heroSlides.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentSlide(index)}
              className={`w-3 h-3 rounded-full ${index === currentSlide ? "bg-white" : "bg-white bg-opacity-50"}`}
            />
          ))}
        </div>
      </div>

      {/* SDG Goals Section */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-800 mb-4">Our SDG Focus Areas</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Sri Ramakrishna Engineering College is committed to achieving the United Nations Sustainable Development
              Goals through education, research, and community engagement.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {sdgGoals.map((goal, index) => (
              <Card key={index} className="hover:shadow-lg transition-shadow duration-300">
                <CardContent className="p-6 text-center">
                  <div className={`w-16 h-16 ${goal.color} rounded-full flex items-center justify-center mx-auto mb-4`}>
                    <goal.icon className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-800 mb-2">{goal.title}</h3>
                  <p className="text-gray-600">
                    Contributing to sustainable development through innovative programs and research initiatives.
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
} 