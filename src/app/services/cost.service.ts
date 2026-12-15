import { Injectable, signal } from '@angular/core';

import { AiUsage } from '../types/ai.types';
import { Model, resolvePerMTokensPrice } from '../types/model.types';

@Injectable({
  providedIn: 'root'
})
export class CostService {
  cumulativeCost = signal<number>(0);

  addCost(cost: number) {
    this.cumulativeCost.update((currentTotal: number) => currentTotal + cost);
  }

  resetCost(): void {
    this.cumulativeCost.set(0);
  }

  updateCostFromResponse(model?: Model, usage?: AiUsage): number {
    if (!model || !usage) return 0;

    const inputTokens = usage.inputTokens ?? 0;
    const outputTokens = usage.outputTokens ?? 0;
    const inputCost = (inputTokens / 1_000_000) * resolvePerMTokensPrice(model.inputPrice, inputTokens);
    const outputCost = (outputTokens / 1_000_000) * resolvePerMTokensPrice(model.outputPrice, inputTokens);
    const total = inputCost + outputCost;

    this.addCost(total);

    return total;
  }
}
