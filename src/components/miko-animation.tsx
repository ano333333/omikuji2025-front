import { useState, useEffect } from "react"

interface MikoAnimationProps {
  imagePaths?: string[]
}

export function MikoAnimation({ imagePaths = [] }: MikoAnimationProps) {
  const [currentIndex, setCurrentIndex] = useState(0)

  useEffect(() => {
    if (!imagePaths || imagePaths.length === 0) return

    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % imagePaths.length)
    }, 1000)

    return () => clearInterval(interval)
  }, [imagePaths.length])

  if (!imagePaths || imagePaths.length === 0) {
    return (
      <div className="relative w-full h-64 flex items-center justify-center overflow-hidden rounded-lg bg-gradient-to-br from-shrine-accent/30 to-shrine-light/50">
        <div className="relative">
          <div className="absolute inset-0 animate-pulse">
            <div className="w-32 h-32 mx-auto bg-shrine-primary/20 rounded-full blur-xl" />
          </div>
          <div className="relative z-10 text-center">
            <div className="text-6xl mb-4 animate-bounce">🎋</div>
            <p className="text-shrine-secondary font-medium">巫女さんのアニメーション</p>
            <p className="text-sm text-muted-foreground mt-2">※画像やアニメーションをここに配置できます</p>
          </div>
        </div>

        {/* デコレーション */}
        <div className="absolute top-4 left-4 text-2xl animate-float">✨</div>
        <div className="absolute bottom-4 right-4 text-2xl animate-float animation-delay-1000">🌸</div>
        <div className="absolute top-4 right-8 text-2xl animate-float animation-delay-500">⛩️</div>
      </div>
    )
  }

  return (
    <div className="relative w-full h-64 flex items-center justify-center overflow-hidden rounded-lg bg-gradient-to-br from-shrine-accent/30 to-shrine-light/50">
      <div className="relative w-full h-full flex items-center justify-center px-4">
        <img
          src={imagePaths[currentIndex]}
          alt={`アニメーション ${currentIndex + 1}`}
          className="max-w-full max-h-full object-contain"
        />
      </div>

      {/* デコレーション */}
      <div className="absolute top-4 left-4 text-2xl animate-float">✨</div>
      <div className="absolute bottom-4 right-4 text-2xl animate-float animation-delay-1000">🌸</div>
      <div className="absolute top-4 right-8 text-2xl animate-float animation-delay-500">⛩️</div>
    </div>
  )
}
