import type { IOmikujiApi } from "./interface"
import { OmikujiApi } from "./omikuji-api"

/**
 * 環境変数に基づいてOmikujiApiのインスタンスを生成するファクトリ
 */
export class OmikujiApiFactory {
  /**
   * 環境変数VITE_USE_MOCKに基づいてAPIインスタンスを作成
   * @returns IOmikujiApiの実装インスタンス
   */
  static create(): IOmikujiApi {
    const useMock = import.meta.env.VITE_USE_MOCK === "true"

    if (useMock) {
      // TODO: モック実装を後で追加
      throw new Error("Mock implementation not yet available")
    }

    return new OmikujiApi()
  }
}
