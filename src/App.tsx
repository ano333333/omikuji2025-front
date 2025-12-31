import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Card } from "@/components/ui/card"
import { MikoAnimation } from "@/components/miko-animation"

export default function App() {
  const [userMessage, setUserMessage] = useState("")
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [llmResponse, setLlmResponse] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async () => {
    if (!userMessage.trim()) return

    setIsSubmitted(true)
    setIsLoading(true)

    try {
      const response = await fetch("/api/omikuji", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMessage }),
      })

      const data = await response.json()
      setLlmResponse(data.fortune)
    } catch (error) {
      setLlmResponse("エラーが発生しました。もう一度お試しください。")
    } finally {
      setIsLoading(false)
    }
  }

  const handleReset = () => {
    setUserMessage("")
    setIsSubmitted(false)
    setLlmResponse("")
    setIsLoading(false)
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-shrine-light via-background to-shrine-accent/20">
      <div className="container mx-auto px-4 py-12 max-w-3xl">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-shrine-primary mb-2 font-serif">新年おみくじ</h1>
          <p className="text-muted-foreground">AIが占うあなたの運勢</p>
        </div>

        {/* 巫女さんのアニメーション枠 */}
        <Card className="mb-8 p-8 bg-card/80 backdrop-blur border-shrine-border">
          <MikoAnimation />
        </Card>

        {/* ユーザー入力テキストボックス */}
        <Card className="mb-6 p-6 bg-card/80 backdrop-blur border-shrine-border">
          <label htmlFor="user-message" className="block text-sm font-medium mb-3 text-shrine-secondary">
            新年の抱負やメッセージを入力してください
          </label>
          <Textarea
            id="user-message"
            value={userMessage}
            onChange={(e) => setUserMessage(e.target.value)}
            placeholder="今年は健康に気をつけて、新しいことに挑戦したいです..."
            rows={4}
            readOnly={isSubmitted}
            className="resize-none bg-background/50 border-shrine-border focus:border-shrine-primary transition-colors"
          />
        </Card>

        {/* 送信ボタン */}
        <div className="mb-6 text-center">
          {!isSubmitted ? (
            <Button
              onClick={handleSubmit}
              disabled={!userMessage.trim() || isLoading}
              size="lg"
              className="bg-shrine-primary hover:bg-shrine-primary/90 text-white px-8 py-6 text-lg font-medium shadow-lg"
            >
              おみくじを引く
            </Button>
          ) : (
            <Button
              onClick={handleReset}
              variant="outline"
              size="lg"
              className="border-shrine-border hover:bg-shrine-accent/20 px-8 py-6 text-lg font-medium bg-transparent"
            >
              もう一度引く
            </Button>
          )}
        </div>

        {/* LLM結果表示テキストボックス */}
        {isSubmitted && (
          <Card className="p-6 bg-card/80 backdrop-blur border-shrine-border animate-fade-in">
            <label className="block text-sm font-medium mb-3 text-shrine-secondary">あなたの運勢</label>
            <Textarea
              value={isLoading ? "占い中..." : llmResponse}
              readOnly
              rows={8}
              className="resize-none bg-background/50 border-shrine-border text-foreground font-medium"
            />
          </Card>
        )}
      </div>
    </div>
  )
}
