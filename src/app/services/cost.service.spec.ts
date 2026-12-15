import { MODELS } from '../../assets/config/models';
import { CostService } from './cost.service';

describe('CostService', () => {
  const terra = MODELS.find(model => model.id === 'gpt-6.1-terra')!;
  const sol = MODELS.find(model => model.id === 'gpt-6.2-sol')!;
  const gemini = MODELS.find(model => model.id === 'gemini-3.8-flash')!;
  const geminiPro = MODELS.find(model => model.id === 'gemini-3.1-pro-preview')!;

  it('adds each OpenAI request cost to the session estimate', () => {
    const service = new CostService();

    const firstRequestCost = service.updateCostFromResponse(terra, {
      inputTokens: 12000,
      outputTokens: 1000,
    });
    const secondRequestCost = service.updateCostFromResponse(terra, {
      inputTokens: 1000,
      outputTokens: 200,
    });

    expect(firstRequestCost).toBeCloseTo(0.017, 10);
    expect(secondRequestCost).toBeCloseTo(0.002, 10);
    expect(service.cumulativeCost()).toBeCloseTo(0.019, 10);
  });

  it.each([
    { model: sol, inputTokens: 300000, expectedCost: 1.23 },
    { model: geminiPro, inputTokens: 200000, expectedCost: 0.424 },
    { model: geminiPro, inputTokens: 200001, expectedCost: 0.836004 },
  ])('selects input and output rates for $model.name at $inputTokens input tokens', ({ model, inputTokens, expectedCost }) => {
    const service = new CostService();

    const cost = service.updateCostFromResponse(model, { inputTokens, outputTokens: 2000 });

    expect(cost).toBeCloseTo(expectedCost, 10);
  });

  it('uses ordinary input and output rates for Google usage', () => {
    const service = new CostService();

    const cost = service.updateCostFromResponse(gemini, { inputTokens: 10000, outputTokens: 2000 });

    expect(cost).toBeCloseTo(0.015, 10);
  });
});
