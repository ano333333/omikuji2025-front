// API仕様書に基づく型定義

// POST /api/reservation のレスポンス
export interface ReservationCreateResponse {
  uuid: string
}

// GET /reservation/:uuid のレスポンス型
export interface ReservationStatusWaiting {
  status: "waiting"
  queue_position: number
}

export interface ReservationStatusGenerating {
  status: "generating"
}

export interface ReservationStatusCompleted {
  status: "completed"
  result: {
    fortune: string
    message: string
    advice: string
    created_at: string
  }
}

export interface ReservationStatusError {
  status: "error"
  error: string
}

export type ReservationStatusResponse =
  | ReservationStatusWaiting
  | ReservationStatusGenerating
  | ReservationStatusCompleted
  | ReservationStatusError

// おみくじの最終結果
export interface OmikujiResult {
  fortune: string
  message: string
  advice: string
  created_at: string
}
