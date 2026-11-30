import { RequestSettings } from '../types/settings.types';
import { isTemperatureSupportedForModel } from './model-parameters';

function createSettings(overrides: Partial<RequestSettings> = {}): RequestSettings {
    return {
        model: {
            provider: 'OpenAI',
            name: 'Test model',
            id: 'gpt-6.1-terra',
            inputPrice: 0,
            outputPrice: 0,
            supportedTaskTypes: ['altText'],
            url: 'https://example.com',
        },
        taskType: 'altText',
        temperature: 1,
        reasoningEffort: 'none',
        thinkingLevel: null,
        descriptionLength: 175,
        promptVariant: {
            id: 'default',
            label: 'Default',
            prompt: 'Test prompt',
        },
        includeFilename: true,
        teiEncode: false,
        encodeLineBreakTypes: true,
        stripShortPlainItalicHiTags: true,
        addNoteIds: true,
        wrapDelAddInSubst: true,
        normaliseHyphensToEnDashes: true,
        normaliseEmDashesToEnDashes: true,
        replaceLikelyFractions: true,
        insertSwedishNoBreakSpaces: true,
        repairParagraphBreaksAcrossPages: true,
        batchSize: 10,
        ...overrides,
    };
}

describe('isTemperatureSupportedForModel', () => {
    it('defaults to supported when the flag is omitted', () => {
        const settings = createSettings({
            model: {
                ...createSettings().model,
                id: 'gpt-6.1-terra',
                parameters: {
                    reasoningEffort: 'none',
                    reasoningEfforts: ['none', 'low'],
                },
            },
            reasoningEffort: 'low',
        });

        expect(isTemperatureSupportedForModel(settings.model, settings.reasoningEffort, settings.thinkingLevel)).toBe(true);
    });

    it('gives the general temperature sampling opt-out precedence over reasoning support', () => {
        const settings = createSettings({
            model: {
                ...createSettings().model,
                id: 'gpt-6.1-terra',
                parameters: {
                    supportsTemperatureSampling: false,
                    reasoningSupportsTemperature: true,
                    reasoningEffort: 'none',
                    reasoningEfforts: ['none', 'low'],
                },
            },
            reasoningEffort: 'none',
        });

        expect(isTemperatureSupportedForModel(settings.model, settings.reasoningEffort, settings.thinkingLevel)).toBe(false);
    });

    it('requires OpenAI reasoning effort none when the flag is false', () => {
        const settings = createSettings({
            model: {
                ...createSettings().model,
                id: 'gpt-6.1-terra',
                parameters: {
                    reasoningSupportsTemperature: false,
                    reasoningEffort: 'none',
                    reasoningEfforts: ['none', 'low'],
                },
            },
            reasoningEffort: 'low',
        });

        expect(isTemperatureSupportedForModel(settings.model, settings.reasoningEffort, settings.thinkingLevel)).toBe(false);
        expect(isTemperatureSupportedForModel(settings.model, 'none', settings.thinkingLevel)).toBe(true);
    });

    it('requires Google thinking level to be undefined when the flag is false', () => {
        const settings = createSettings({
            model: {
                ...createSettings().model,
                provider: 'Google',
                id: 'gemini-3.1-pro-preview',
                parameters: {
                    reasoningSupportsTemperature: false,
                    thinkingLevel: 'low',
                    thinkingLevels: ['low', 'medium'],
                },
            },
            reasoningEffort: null,
            thinkingLevel: 'low',
        });

        expect(isTemperatureSupportedForModel(settings.model, settings.reasoningEffort, settings.thinkingLevel)).toBe(false);
        expect(isTemperatureSupportedForModel(settings.model, settings.reasoningEffort, null)).toBe(false);
        expect(isTemperatureSupportedForModel({
            ...settings.model,
            parameters: {
                ...settings.model.parameters,
                thinkingLevel: undefined,
            },
        }, settings.reasoningEffort, null)).toBe(true);
    });
});
