import type { IOmikujiApi } from "./interface"
import type { OmikujiRequest, OmikujiResponse } from "./types"

/**
 * 実際のバックエンドAPIと通信するクラス
 * App.tsxのfetchロジックをそのまま切り出したもの
 */
export class OmikujiApi implements IOmikujiApi {
  async getOmikuji(request: OmikujiRequest): Promise<OmikujiResponse> {
    const response = await fetch("/api/omikuji", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: request.message }),
    })

    const data = await response.json()
    return { fortune: data.fortune }
  }
}
