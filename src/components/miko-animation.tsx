"use client"

export function MikoAnimation() {
  return (
    <div className="relative w-full h-64 flex items-center justify-center overflow-hidden rounded-lg bg-gradient-to-br from-shrine-accent/30 to-shrine-light/50">
      {/* プレースホルダー: 後で巫女さんのアニメーションや画像を追加 */}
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
