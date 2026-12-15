import { getModelsForTaskType } from '../../assets/config/models';
import { OpenAiService } from './openai.service';
import { ImageData } from '../types/image-data.types';
import { RequestSettings } from '../types/settings.types';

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
            parameters: {
                imageDetail: 'high',
                reasoningEffort: 'none',
                reasoningEfforts: ['none', 'low'],
            },
        },
        taskType: 'altText',
        temperature: 0.7,
        reasoningEffort: 'low',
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

function createImage(overrides: Partial<ImageData> = {}): ImageData {
    return {
        id: 1,
        filename: 'page-1.png',
        base64Image: 'data:image/png;base64,AAAA',
        height: 1000,
        width: 800,
        descriptions: [],
        activeDescriptionIndex: -1,
        generating: false,
        uploadKey: 'upload-1',
        ...overrides,
    };
}

describe('OpenAiService', () => {
  it.each(getModelsForTaskType('altText').filter(model => model.provider === 'OpenAI'))(
    'disables prompt caching for alt text on $name', async model => {
      const service = new OpenAiService();
      const createSpy = vi.fn().mockResolvedValue({ output_text: 'ok' });
      (service as any).client = { responses: { create: createSpy } };
      const imageUrl = 'data:image/png;base64,AAAA';

      await service.describeImage(createSettings({ model }), 'Prompt', imageUrl);

      const payload = createSpy.mock.lastCall![0];
      expect(payload.prompt_cache_options).toEqual({ mode: 'explicit' });
      expect(payload.input).toEqual([{
        type: 'message',
        role: 'user',
        content: [
          { type: 'input_text', text: 'Prompt' },
          { type: 'input_image', image_url: imageUrl, detail: expect.any(String) },
        ],
      }]);
    }
  );

  describe('text-only requests', () => {
    function mockTextResponse() {
      const service = new OpenAiService();
      const response = {
        output_text: 'Translated text.',
        usage: { input_tokens: 3, output_tokens: 6 },
      };
      const createSpy = vi.fn().mockResolvedValue(response);
      (service as any).client = { responses: { create: createSpy } };
      return { service, createSpy, response };
    }

    it('sends the selected temperature and reasoning and maps the translation response', async () => {
      const { service, createSpy, response } = mockTextResponse();

      const result = await service.responsesTextTask(createSettings(), 'Translate this text.');

      expect(createSpy).toHaveBeenCalledWith({
        model: createSettings().model.id,
        input: 'Translate this text.',
        store: false,
        prompt_cache_options: { mode: 'explicit' },
        reasoning: { effort: 'low' },
        temperature: 0.7,
      });
      expect(result).toEqual({
        text: 'Translated text.',
        usage: { inputTokens: 3, outputTokens: 6 },
        raw: response,
      });
    });

    it.each([
      { reason: 'unset', overrides: { temperature: null } },
      {
        reason: 'sampling is unsupported',
        overrides: {
          model: { ...createSettings().model, parameters: { supportsTemperatureSampling: false } },
        },
      },
      {
        reason: 'reasoning disallows it',
        overrides: {
          model: { ...createSettings().model, parameters: { reasoningSupportsTemperature: false } },
        },
      },
    ])('omits temperature when $reason', async ({ overrides }) => {
      const { service, createSpy } = mockTextResponse();

      await service.responsesTextTask(createSettings(overrides), 'Translate this text.');

      expect(createSpy.mock.lastCall![0]).not.toHaveProperty('temperature');
      expect(createSpy.mock.lastCall![0].reasoning).toEqual({ effort: 'low' });
    });

    it.each(['none', 'low'] as const)(
      'uses the model reasoning default %s to determine temperature support', async reasoningEffort => {
        const { service, createSpy } = mockTextResponse();
        const settings = createSettings({
          reasoningEffort: null,
          model: {
            ...createSettings().model,
            parameters: { reasoningEffort, reasoningSupportsTemperature: false },
          },
        });

        await service.responsesTextTask(settings, 'Translate this text.');

        const payload = createSpy.mock.lastCall![0];
        expect(payload.reasoning).toEqual({ effort: reasoningEffort });
        if (reasoningEffort === 'none') {
          expect(payload.temperature).toBe(0.7);
        } else {
          expect(payload).not.toHaveProperty('temperature');
        }
      }
    );
  });

    it('keeps temperature and omits the output token cap when reasoning is disabled', async () => {
        const service = new OpenAiService();
        const createSpy = vi.fn().mockResolvedValue({
            output_text: 'ok',
            usage: { input_tokens: 1, output_tokens: 1 },
        });

        (service as any).client = {
            responses: {
                create: createSpy,
            },
        } as any;

        const settings = createSettings({ taskType: 'transcription', reasoningEffort: 'none' });
        await service.describeImage(settings, 'Prompt', 'data:image/png;base64,AAAA');

        const payload = vi.mocked(createSpy).mock.lastCall![0];
        expect(payload.store).toBe(false);
        expect(payload.temperature).toBe(0.7);
        expect(payload.prompt_cache_options).toEqual({ mode: 'explicit' });
        expect(payload.input[0].content[0]).toEqual({ type: 'input_text', text: 'Prompt' });
        expect(payload).not.toHaveProperty('max_output_tokens');
    });

    it('omits temperature when the model opts out and reasoning is enabled', async () => {
        const service = new OpenAiService();
        const createSpy = vi.fn().mockResolvedValue({
            output_text: 'ok',
            usage: { input_tokens: 1, output_tokens: 1 },
        });

        (service as any).client = {
            responses: {
                create: createSpy,
            },
        } as any;

        await service.describeImage(createSettings({
            model: {
                ...createSettings().model,
                parameters: {
                    imageDetail: 'high',
                    reasoningSupportsTemperature: false,
                    reasoningEffort: 'none',
                    reasoningEfforts: ['none', 'low'],
                },
            },
        }), 'Prompt', 'data:image/png;base64,AAAA');

        const payload = vi.mocked(createSpy).mock.lastCall![0];
        expect('temperature' in payload).toBe(false);
    });

    it('omits temperature when the model does not support temperature sampling', async () => {
        const service = new OpenAiService();
        const createSpy = vi.fn().mockResolvedValue({
            output_text: 'ok',
            usage: { input_tokens: 1, output_tokens: 1 },
        });

        (service as any).client = {
            responses: {
                create: createSpy,
            },
        } as any;

        await service.describeImage(createSettings({
            model: {
                ...createSettings().model,
                parameters: {
                    ...createSettings().model.parameters,
                    supportsTemperatureSampling: false,
                },
            },
            reasoningEffort: 'none',
        }), 'Prompt', 'data:image/png;base64,AAAA');

        const payload = vi.mocked(createSpy).mock.lastCall![0];
        expect('temperature' in payload).toBe(false);
    });

    it('uses image detail from the model parameters', async () => {
        const service = new OpenAiService();
        const createSpy = vi.fn().mockResolvedValue({
            output_text: 'ok',
            usage: { input_tokens: 1, output_tokens: 1 },
        });

        (service as any).client = {
            responses: {
                create: createSpy,
            },
        } as any;

        await service.describeImage(createSettings({
            model: {
                ...createSettings().model,
                parameters: {
                    ...createSettings().model.parameters,
                    imageDetail: 'low',
                },
            },
        }), 'Prompt', 'data:image/png;base64,AAAA');

        const payload = vi.mocked(createSpy).mock.lastCall![0];
        expect(payload.input[0].content[1].detail).toBe('low');
    });

    it('builds an inline transcription payload with explicit cache mode and no breakpoints', async () => {
        const service = new OpenAiService();
        const createSpy = vi.fn().mockResolvedValue({
            output_text: 'ok',
            usage: { input_tokens: 2, output_tokens: 1 },
        });

        (service as any).client = {
            responses: {
                create: createSpy,
            },
        } as any;

        await service.describeImages(createSettings({ taskType: 'transcription' }), 'Prompt', ['data:image/png;base64,AAAA', 'data:image/png;base64,BBBB']);

        const payload = vi.mocked(createSpy).mock.lastCall![0];
        expect(payload.store).toBe(false);
        expect(payload.prompt_cache_options).toEqual({ mode: 'explicit' });
        expect(payload.input[0].content).toEqual([
            { type: 'input_text', text: 'Prompt' },
            { type: 'input_image', image_url: 'data:image/png;base64,AAAA', detail: 'high' },
            { type: 'input_image', image_url: 'data:image/png;base64,BBBB', detail: 'high' },
        ]);
    });

    it('uploads OpenAI Files API images with a 48 hour expiry and sends file ids to the model', async () => {
        const service = new OpenAiService();
        const uploadSpy = vi.fn().mockResolvedValue({ id: 'file-123' });
        const createSpy = vi.fn().mockResolvedValue({
            output_text: 'ok',
            usage: { input_tokens: 12000, output_tokens: 1000 },
        });

        (service as any).client = {
            files: {
                create: uploadSpy,
            },
            responses: {
                create: createSpy,
            },
        } as any;

        const image = createImage();
        const result = await service.describeImagesWithFilesApi(
            createSettings({ taskType: 'transcriptionBatchTei' }), 'Prompt', [image]
        );

        const uploadPayload = vi.mocked(uploadSpy).mock.lastCall![0];
        expect(uploadPayload).not.toHaveProperty('store');
        expect(uploadPayload.purpose).toBe('user_data');
        expect(uploadPayload.expires_after).toEqual({
            anchor: 'created_at',
            seconds: 48 * 60 * 60,
        });

        const responsePayload = vi.mocked(createSpy).mock.lastCall![0];
        expect(responsePayload.store).toBe(false);
        expect(responsePayload.prompt_cache_options).toEqual({ mode: 'explicit' });
        expect(responsePayload.input[0].content).toEqual([
            { type: 'input_text', text: 'Prompt' },
            { type: 'input_image', file_id: 'file-123', detail: 'high' },
        ]);
        expect(result.usage).toEqual({
            inputTokens: 12000,
            outputTokens: 1000,
        });

        expect(image.filesApiProvider).toBe('OpenAI');
        expect(image.filesApiId).toBe('file-123');
        expect(image.filesApiUri).toBeUndefined();
        expect(image.mimeType).toBe('image/png');
    });

    it('reuses the OpenAI file upload with zero cache breakpoints in both single-page passes', async () => {
        const service = new OpenAiService();
        const retrieveSpy = vi.fn().mockResolvedValue({ id: 'file-existing' });
        const uploadSpy = vi.fn();
        const createSpy = vi.fn().mockResolvedValue({
            output_text: 'ok',
            usage: { input_tokens: 2, output_tokens: 1 },
        });

        (service as any).client = {
            files: {
                retrieve: retrieveSpy,
                create: uploadSpy,
            },
            responses: {
                create: createSpy,
            },
        } as any;

        const image = createImage({
            filesApiProvider: 'OpenAI',
            filesApiId: 'file-existing',
            mimeType: 'image/png',
        });

        const settings = createSettings({ taskType: 'transcription', teiEncode: true });
        const rawTranscriptionSection = '## RAW TRANSCRIPTION\n\n```\nPage transcription\n```';
        await service.describeImagesWithFilesApi(settings, 'Transcribe the page.', [image]);
        await service.describeImagesWithFilesApi(settings, 'Encode the transcription as TEI.', [image], {
            rawTranscriptionSection,
        });

        expect(retrieveSpy).toHaveBeenCalledWith('file-existing');
        expect(uploadSpy).not.toHaveBeenCalled();

        const [[transcriptionPayload], [encodingPayload]] = createSpy.mock.calls;
        expect(transcriptionPayload.prompt_cache_options).toEqual({ mode: 'explicit' });
        expect(transcriptionPayload.input[0].content).toEqual([
            { type: 'input_text', text: 'Transcribe the page.' },
            { type: 'input_image', file_id: 'file-existing', detail: 'high' },
        ]);
        expect(encodingPayload.prompt_cache_options).toEqual({ mode: 'explicit' });
        expect(encodingPayload.input[0].content).toEqual([
            { type: 'input_text', text: 'Encode the transcription as TEI.' },
            { type: 'input_text', text: rawTranscriptionSection },
            { type: 'input_image', file_id: 'file-existing', detail: 'high' },
        ]);
    });

    it('deletes a cached OpenAI upload and clears the image cache fields', async () => {
        const service = new OpenAiService();
        const deleteSpy = vi.fn().mockResolvedValue({ deleted: true });

        (service as any).client = {
            files: {
                delete: deleteSpy,
            },
        } as any;

        const image = createImage({
            filesApiProvider: 'OpenAI',
            filesApiId: 'file-delete',
            mimeType: 'image/png',
        });

        await service.deleteUploadedFile(image);

        expect(deleteSpy).toHaveBeenCalledWith('file-delete');
        expect(image.filesApiId).toBeUndefined();
        expect(image.filesApiProvider).toBeUndefined();
        expect(image.filesApiUri).toBeUndefined();
    });

    it('returns a cancelled result when an OpenAI Files API batch request is aborted', async () => {
        const service = new OpenAiService();
        const ctrl = new AbortController();

        (service as any).client = {
            files: {
                create: vi.fn().mockResolvedValue({ id: 'file-123' }),
            },
            responses: {
                create: vi.fn().mockReturnValue(new Promise(() => { })),
            },
        } as any;

        const promise = service.describeImagesWithFilesApi(createSettings({ taskType: 'transcriptionBatchTei' }), 'Prompt', [createImage()], { signal: ctrl.signal });

        ctrl.abort();

        const result = await promise;
        expect(result.error).toEqual({ code: 499, message: 'Request cancelled.' });
    });
});
