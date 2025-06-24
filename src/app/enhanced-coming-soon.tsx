"use client"

import type React from "react"
import { useState, useEffect, useRef, useCallback } from "react"

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  maxLife: number
  size: number
}

interface FloatingElement {
  x: number
  y: number
  size: number
  speed: number
  opacity: number
}

export default function EnhancedComingSoon() {
  const [particles, setParticles] = useState<Particle[]>([])
  const [floatingElements, setFloatingElements] = useState<FloatingElement[]>([])
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 })
  const [isHovered, setIsHovered] = useState(false)
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 })
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animationRef = useRef<number | null>(null)

  // Generate organic particles
  const generateParticles = useCallback((width: number, height: number, count = 80): Particle[] => {
    return Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3,
      life: Math.random() * 200,
      maxLife: 200,
      size: Math.random() * 2 + 0.5,
    }))
  }, [])

  // Generate floating elements
  const generateFloatingElements = useCallback((width: number, height: number, count = 12): FloatingElement[] => {
    return Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 20 + 10,
      speed: Math.random() * 0.5 + 0.2,
      opacity: Math.random() * 0.3 + 0.1,
    }))
  }, [])

  // Mouse move handler
  const handleMouseMove = (e: React.MouseEvent) => {
    setMousePos({ x: e.clientX, y: e.clientY })
  }

  // Navigation handlers
  const handleBetaClick = () => {
    window.open('https://abdul-muthalib.histree.id', '_blank')
  }

  const handleDocsClick = () => {
    window.open('https://docs.histree.id', '_blank')
  }

  // Animate particles with organic movement
  const animateParticles = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    ctx.clearRect(0, 0, canvas.width, canvas.height)

    setParticles((prevParticles) =>
      prevParticles.map((particle) => {
        // Organic movement with slight attraction to mouse
        const dx = mousePos.x - particle.x
        const dy = mousePos.y - particle.y
        const distance = Math.sqrt(dx * dx + dy * dy)

        if (distance < 150) {
          particle.vx += (dx / distance) * 0.001
          particle.vy += (dy / distance) * 0.001
        }

        // Update position with slight randomness
        particle.x += particle.vx + (Math.random() - 0.5) * 0.1
        particle.y += particle.vy + (Math.random() - 0.5) * 0.1

        // Wrap around edges
        if (particle.x < 0) particle.x = canvas.width
        if (particle.x > canvas.width) particle.x = 0
        if (particle.y < 0) particle.y = canvas.height
        if (particle.y > canvas.height) particle.y = 0

        // Update life
        particle.life -= 0.3
        if (particle.life <= 0) {
          particle.life = particle.maxLife
        }

        // Draw particle with organic colors and mouse proximity effect
        const alpha = particle.life / particle.maxLife
        const dx2 = mousePos.x - particle.x
        const dy2 = mousePos.y - particle.y
        const mouseDistance = Math.sqrt(dx2 * dx2 + dy2 * dy2)
        const maxMouseEffect = 150
        const mouseInfluence = Math.max(0, 1 - mouseDistance / maxMouseEffect)
        
        // Brighter colors when near mouse, approaching white
        const baseColors = [
          { r: 34, g: 197, b: 94 },   // Green
          { r: 168, g: 85, b: 247 },  // Purple
          { r: 245, g: 158, b: 11 },  // Amber
          { r: 101, g: 163, b: 13 },  // Lime
        ]
        
        const colorIndex = Math.floor(Math.random() * baseColors.length)
        const baseColor = baseColors[colorIndex]
        
        // Interpolate towards white based on mouse proximity
        const r = Math.round(baseColor.r + (255 - baseColor.r) * mouseInfluence * 0.8)
        const g = Math.round(baseColor.g + (255 - baseColor.g) * mouseInfluence * 0.8)
        const b = Math.round(baseColor.b + (255 - baseColor.b) * mouseInfluence * 0.8)
        
        // Increase opacity and brightness near mouse
        const finalAlpha = alpha * (0.6 + mouseInfluence * 0.4)
        
        ctx.beginPath()
        ctx.arc(particle.x, particle.y, particle.size * (1 + mouseInfluence * 0.5), 0, Math.PI * 2)
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${finalAlpha})`
        
        // Add glow effect when near mouse
        if (mouseInfluence > 0.1) {
          ctx.shadowColor = `rgba(${r}, ${g}, ${b}, ${mouseInfluence * 0.8})`
          ctx.shadowBlur = 10 * mouseInfluence
        } else {
          ctx.shadowBlur = 0
        }
        
        ctx.fill()

        // Draw organic connections with mouse proximity effect
        prevParticles.forEach((otherParticle) => {
          const dx = particle.x - otherParticle.x
          const dy = particle.y - otherParticle.y
          const distance = Math.sqrt(dx * dx + dy * dy)

          if (distance < 80) {
            // Check mouse proximity to connection line
            const midX = (particle.x + otherParticle.x) / 2
            const midY = (particle.y + otherParticle.y) / 2
            const mouseDx = mousePos.x - midX
            const mouseDy = mousePos.y - midY
            const mouseLineDistance = Math.sqrt(mouseDx * mouseDx + mouseDy * mouseDy)
            const lineMouseInfluence = Math.max(0, 1 - mouseLineDistance / 150)
            
            // Brighten connection lines near mouse
            const baseAlpha = (1 - distance / 80) * 0.15
            const enhancedAlpha = baseAlpha + lineMouseInfluence * 0.4
            
            // Interpolate line color towards white
            const lineR = Math.round(34 + (255 - 34) * lineMouseInfluence * 0.7)
            const lineG = Math.round(197 + (255 - 197) * lineMouseInfluence * 0.7)
            const lineB = Math.round(94 + (255 - 94) * lineMouseInfluence * 0.7)
            
            ctx.beginPath()
            ctx.moveTo(particle.x, particle.y)
            ctx.lineTo(otherParticle.x, otherParticle.y)
            ctx.strokeStyle = `rgba(${lineR}, ${lineG}, ${lineB}, ${enhancedAlpha})`
            ctx.lineWidth = 0.5 + lineMouseInfluence * 1.5
            
            // Add glow to lines near mouse
            if (lineMouseInfluence > 0.1) {
              ctx.shadowColor = `rgba(${lineR}, ${lineG}, ${lineB}, ${lineMouseInfluence * 0.5})`
              ctx.shadowBlur = 5 * lineMouseInfluence
            }
            
            ctx.stroke()
            ctx.shadowBlur = 0 // Reset shadow
          }
        })

        return particle
      }),
    )

    animationRef.current = requestAnimationFrame(animateParticles)
  }, [mousePos.x, mousePos.y])

  // Handle window resize
  const handleResize = useCallback(() => {
    if (typeof window !== 'undefined') {
      const width = window.innerWidth
      const height = window.innerHeight
      setDimensions({ width, height })
      
      const canvas = canvasRef.current
      if (canvas) {
        canvas.width = width
        canvas.height = height
      }
    }
  }, [])

  useEffect(() => {
    // Initialize dimensions and canvas
    handleResize()
    
    // Set up resize listener
    if (typeof window !== 'undefined') {
      window.addEventListener("resize", handleResize)
    }

    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener("resize", handleResize)
      }
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [handleResize])

  useEffect(() => {
    // Initialize particles and floating elements when dimensions are available
    if (dimensions.width > 0 && dimensions.height > 0) {
      setParticles(generateParticles(dimensions.width, dimensions.height))
      setFloatingElements(generateFloatingElements(dimensions.width, dimensions.height))
    }
  }, [dimensions, generateParticles, generateFloatingElements])

  useEffect(() => {
    // Start animation when particles are ready
    if (particles.length > 0) {
      animationRef.current = requestAnimationFrame(animateParticles)
    }

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [particles.length, animateParticles])

  // Animate floating elements
  useEffect(() => {
    if (floatingElements.length === 0 || dimensions.height === 0) return

    const interval = setInterval(() => {
      setFloatingElements((prevElements) =>
        prevElements.map((element) => ({
          ...element,
          y: element.y < -element.size ? dimensions.height + element.size : element.y - element.speed,
          x: element.x + Math.sin(Date.now() * 0.001 + element.x * 0.01) * 0.5,
        })),
      )
    }, 16) // ~60fps

    return () => clearInterval(interval)
  }, [floatingElements.length, dimensions.height])

  return (
    <div
      className="relative w-screen h-screen overflow-hidden bg-gradient-to-br from-amber-950 via-green-950 to-emerald-900"
      onMouseMove={handleMouseMove}
    >
      {/* Particle Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none" />

      {/* Floating Elements with Mouse Effect */}
      <div className="absolute inset-0 pointer-events-none">
        {floatingElements.map((element, i) => {
          // Calculate mouse proximity for floating elements
          const dx = mousePos.x - element.x
          const dy = mousePos.y - element.y
          const distance = Math.sqrt(dx * dx + dy * dy)
          const mouseInfluence = Math.max(0, 1 - distance / 200)
          
          // Brighten floating elements near mouse
          const brightness = mouseInfluence * 0.6
          
          return (
            <div
              key={i}
              className="absolute rounded-full blur-sm transition-all duration-300"
              style={{
                left: `${element.x}px`,
                top: `${element.y}px`,
                width: `${element.size * (1 + mouseInfluence * 0.3)}px`,
                height: `${element.size * (1 + mouseInfluence * 0.3)}px`,
                opacity: element.opacity + brightness,
                background: `radial-gradient(circle, rgba(255, 255, 255, ${brightness * 0.8}) 0%, rgba(34, 197, 94, ${0.2 + brightness * 0.3}) 30%, rgba(245, 158, 11, ${0.2 + brightness * 0.3}) 100%)`,
                boxShadow: mouseInfluence > 0.1 ? `0 0 ${20 * mouseInfluence}px rgba(255, 255, 255, ${mouseInfluence * 0.4})` : 'none',
              }}
            />
          )
        })}
      </div>

      {/* Animated Background Pattern with Enhanced Mouse Effect */}
      <div className="absolute inset-0 opacity-10">
        {dimensions.height > 0 && (
          <div
            className="absolute inset-0 h-px transition-all duration-300"
            style={{
              top: `${(mousePos.y / dimensions.height) * 100}%`,
              background: `linear-gradient(to right, transparent 0%, rgba(255, 255, 255, 0.8) 45%, rgba(255, 255, 255, 1) 50%, rgba(255, 255, 255, 0.8) 55%, transparent 100%)`,
              boxShadow: '0 0 20px rgba(255, 255, 255, 0.3)',
              transition: "top 0.3s ease-out",
            }}
          />
        )}
        {dimensions.width > 0 && (
          <div
            className="absolute inset-0 w-px transition-all duration-300"
            style={{
              left: `${(mousePos.x / dimensions.width) * 100}%`,
              background: `linear-gradient(to bottom, transparent 0%, rgba(255, 255, 255, 0.8) 45%, rgba(255, 255, 255, 1) 50%, rgba(255, 255, 255, 0.8) 55%, transparent 100%)`,
              boxShadow: '0 0 20px rgba(255, 255, 255, 0.3)',
              transition: "left 0.3s ease-out",
            }}
          />
        )}
        {/* Radial glow around mouse cursor */}
        <div
          className="absolute w-32 h-32 rounded-full pointer-events-none transition-all duration-300"
          style={{
            left: `${mousePos.x - 64}px`,
            top: `${mousePos.y - 64}px`,
            background: `radial-gradient(circle, rgba(255, 255, 255, 0.1) 0%, rgba(255, 255, 255, 0.05) 30%, transparent 70%)`,
            transform: 'translate(-50%, -50%)',
          }}
        />
      </div>

      {/* Main Content */}
      <div className="relative z-10 flex flex-col justify-center items-center h-full p-8">
        <div
          className="text-center relative group cursor-pointer mb-8"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          {/* Glowing Background Effect */}
          <div className="absolute inset-0 bg-gradient-to-r from-green-500 via-amber-500 to-emerald-500 rounded-full blur-3xl opacity-20 group-hover:opacity-40 transition-all duration-700 scale-150" />
          <div className="mb-8 flex justify-center">
            <img
              src="/logo.png"
              alt="Histree.id Logo"
              className="w-24 h-24 md:w-32 md:h-32 object-contain filter drop-shadow-lg hover:scale-110 transition-transform duration-300"
            />
          </div>
          {/* Main Title */}
          <h1
            className={`
    relative xl:text-8xl lg:text-7xl md:text-6xl text-4xl font-bold
    text-center leading-[0.70em] tracking-wider uppercase
    transition-all duration-700 transform
    ${isHovered ? "scale-105" : "scale-100"}
    animate-dimlight box-reflect
  `}
          >
            Segera Hadir
          </h1>
        </div>

        {/* Subtitle */}
        <div className="text-center mb-12">
          <p className="text-green-200 text-lg md:text-xl font-light tracking-wide opacity-90 mb-4">
            Platform silsilah keluarga Indonesia yang luar biasa
          </p>
          <div className="flex justify-center space-x-2">
            {[...Array(3)].map((_, i) => (
              <div
                key={i}
                className="w-2 h-2 bg-green-400 rounded-full animate-bounce"
                style={{ animationDelay: `${i * 0.2}s` }}
              />
            ))}
          </div>
        </div>

        {/* Call to Action Buttons */}
        <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-6">
          <button 
            onClick={handleBetaClick}
            className="group relative px-8 py-4 bg-gradient-to-r from-green-600 to-emerald-600 text-white font-semibold tracking-wider uppercase rounded-lg overflow-hidden transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-green-500/30"
          >
            <span className="relative z-10 flex items-center justify-center">
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              Beta Release
            </span>
            <div className="absolute inset-0 bg-gradient-to-r from-emerald-600 to-green-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          </button>

          <button 
            onClick={handleDocsClick}
            className="group relative px-8 py-4 bg-transparent border-2 border-amber-500 text-amber-300 font-semibold tracking-wider uppercase rounded-lg overflow-hidden transition-all duration-300 hover:text-amber-900 hover:scale-105"
          >
            <span className="relative z-10 flex items-center justify-center">
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                />
              </svg>
              Read Docs
            </span>
            <div className="absolute inset-0 bg-gradient-to-r from-amber-500 to-yellow-500 transform -translate-x-full group-hover:translate-x-0 transition-transform duration-300" />
          </button>
        </div>
      </div>

      {/* Custom Styles */}
      <style jsx>{`
        @keyframes dimlight {
          0%, 18%, 20%, 50.1%, 60%, 65.1%, 80%, 90.1%, 92% {
            color: #065f46;
            text-shadow: none;
          }
          18.1%, 20.1%, 30%, 50%, 60.1%, 65%, 80.1%, 90%, 92.1%, 100% {
            color: #10b981;
            text-shadow: 0 0 20px #10b981, 0 0 40px #10b981, 0 0 60px #10b981;
          }
        }
        
        .animate-dimlight {
          animation: dimlight 5s infinite;
        }
        
        .box-reflect {
          -webkit-box-reflect: below 2px linear-gradient(transparent, rgba(16, 185, 129, 0.1));
        }
        
        @keyframes organic-float {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-20px) rotate(180deg); }
        }
        .animate-organic-float {
          animation: organic-float 6s ease-in-out infinite;
        }
      `}</style>
    </div>
  )
}