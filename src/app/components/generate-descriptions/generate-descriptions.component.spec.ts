import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { MatSliderHarness } from '@angular/material/slider/testing';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTooltipHarness } from '@angular/material/tooltip/testing';
import { Subject } from 'rxjs';

import { GenerateDescriptionsComponent, MAX_PARALLEL_PROCESSING } from './generate-descriptions.component';
import Prism from '../../utils/prism';
import { AiService } from '../../services/ai.service';
import { CostService } from '../../services/cost.service';
import { ExportService } from '../../services/export.service';
import { ImageListService } from '../../services/image-list.service';
import { SettingsService } from '../../services/settings.service';
import { AiResult } from '../../types/ai.types';
import { DescriptionData } from '../../types/description-data.types';
import { ImageData } from '../../types/image-data.types';

describe('GenerateDescriptionsComponent', () => {
  let component: GenerateDescriptionsComponent;
  let fixture: ComponentFixture<GenerateDescriptionsComponent>;
  let imageList: ImageListService;
  let settings: SettingsService;
  const ai = {
    describeImage: vi.fn<AiService['describeImage']>(),
    responsesTextTask: vi.fn<AiService['responsesTextTask']>(),
    describeImagesFilesApi: vi.fn<AiService['describeImagesFilesApi']>(),
    deleteUploadedFile: vi.fn<AiService['deleteUploadedFile']>()
  };
  const costs = { cumulativeCost: () => 0, updateCostFromResponse: vi.fn(() => 0) };
  const snackActions: Subject<void>[] = [];
  const snackDismissals: Subject<void>[] = [];
  const snackBar = {
    open: vi.fn((_message: string, _action?: string) => {
      const action = new Subject<void>();
      const dismissed = new Subject<void>();
      snackActions.push(action);
      snackDismissals.push(dismissed);
      return {
        dismiss: vi.fn(),
        onAction: () => action.asObservable(),
        afterDismissed: () => dismissed.asObservable()
      };
    })
  };

  function deferred<T>() {
    let resolve!: (value: T) => void;
    const promise = new Promise<T>(done => { resolve = done; });
    return { promise, resolve };
  }

  function description(text: string, teiEncoded = false): DescriptionData {
    return { description: text, language: 'en', model: 'gpt-6.1-terra', inputTokens: 0, outputTokens: 0, cost: 0, teiEncoded };
  }

  function image(descriptions: DescriptionData[] = [], activeDescriptionIndex = 0): ImageData {
    const id = imageList.generateId();
    return {
      id, filename: `image-${id}.png`, uploadKey: `upload-${id}`,
      base64Image: `data:image/png;base64,image-${id}`, height: 50, width: 100,
      generating: false, descriptions, activeDescriptionIndex
    };
  }

  async function showImages(...images: ImageData[]): Promise<void> {
    imageList.updateImageList(images);
    await fixture.whenStable();
  }

  function row(image: ImageData): HTMLTableRowElement {
    const root: HTMLElement = fixture.nativeElement;
    return [...root.querySelectorAll<HTMLTableRowElement>('tr[mat-row]')]
      .find(row => row.querySelector('.filename')?.textContent === image.filename)!;
  }

  function expectText(image: ImageData, text: string, count: number): void {
    expect(row(image).querySelector('.desc-text')?.textContent?.trim()).toBe(text);
    expect(row(image).querySelector('.desc-length')?.textContent?.replace(/\s+/g, ' ').trim())
      .toBe(`Length: ${count} characters`);
  }

  function buttonWithText(text: string): HTMLButtonElement {
    const buttons: NodeListOf<HTMLButtonElement> = fixture.nativeElement.querySelectorAll('button');
    return [...buttons].find(button => button.textContent?.replace(/\s+/g, ' ').trim().includes(text))!;
  }

  function batchButton(index: number, label: string): HTMLButtonElement {
    const batchRow: HTMLElement = fixture.nativeElement.querySelectorAll('.batch-result-wrapper')[index];
    return batchRow.querySelector<HTMLButtonElement>(`button[aria-label="${label}"]`)!;
  }

  async function showCompletedBatches(count = 2) {
    const images = Array.from({ length: count }, () => image());
    await showImages(...images);
    settings.updateSelectedTaskType('transcriptionBatchTei');
    settings.updateBatchSize(1);
    await fixture.whenStable();
    settings.updateSelectedModelId('gpt-6.1-terra');
    await fixture.whenStable();
    for (const [index, img] of images.entries()) {
      component.batchResults.add({
        id: `batch-${index}`, createdAt: '2026-10-01T00:00:00.000Z',
        taskType: 'transcriptionBatchTei', imageIds: [img.id],
        batchIndex: index + 1, batchSize: 1, status: 'success',
        teiBody: `<p>Batch ${index + 1}</p>`
      });
    }
    await fixture.whenStable();
    return component.batchResults.results();
  }

  function dialogResult<T>(): Subject<T> {
    const result = new Subject<T>();
    vi.spyOn(TestBed.inject(MatDialog), 'open').mockReturnValue({
      afterClosed: () => result.asObservable()
    } as MatDialogRef<unknown, T>);
    return result;
  }

  async function enableTei(): Promise<void> {
    settings.updateSelectedTaskType('transcription');
    await fixture.whenStable();
    settings.updateSelectedModelId('gpt-6.1-terra');
    settings.teiEncode.set(true);
    await fixture.whenStable();
  }

  async function startTeiWithPendingCleanup(image: ImageData) {
    await enableTei();
    const tei = '<p>TEI result</p>';
    const cleanup = deferred<void>();
    ai.describeImagesFilesApi.mockResolvedValueOnce({ text: 'Transcription' });
    ai.describeImagesFilesApi.mockResolvedValueOnce({ text: `<body>${tei}</body>` });
    ai.deleteUploadedFile.mockReturnValueOnce(cleanup.promise);

    const generating = component.generate(image);
    await vi.waitFor(() => expect(ai.deleteUploadedFile).toHaveBeenCalledTimes(1));
    await fixture.whenStable();
    return { tei, cleanup, generating };
  }

  beforeEach(async () => {
    for (const mock of Object.values(ai)) mock.mockReset();
    ai.describeImage.mockResolvedValue({ text: '' });
    ai.responsesTextTask.mockResolvedValue({ text: '' });
    ai.describeImagesFilesApi.mockResolvedValue({ text: '' });
    ai.deleteUploadedFile.mockResolvedValue(undefined);
    costs.updateCostFromResponse.mockClear();
    snackActions.length = 0;
    snackDismissals.length = 0;
    snackBar.open.mockClear();
    await TestBed.configureTestingModule({
      imports: [GenerateDescriptionsComponent],
      providers: [
        provideZonelessChangeDetection(),
        { provide: AiService, useValue: ai },
        { provide: CostService, useValue: costs },
        { provide: MatSnackBar, useValue: snackBar }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(GenerateDescriptionsComponent);
    component = fixture.componentInstance;
    imageList = TestBed.inject(ImageListService);
    settings = TestBed.inject(SettingsService);
    await fixture.whenStable();
  });

  afterEach(() => vi.restoreAllMocks());

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('attaches the paginator when images arrive and replaces it across conditional table views', async () => {
    expect(component.paginator()).toBeUndefined();
    expect(component.matTableDataSource.paginator).toBeNull();

    await showImages(image());
    const firstPaginator = component.paginator();
    expect(firstPaginator).toBeDefined();
    expect(component.matTableDataSource.paginator).toBe(firstPaginator);

    settings.updateSelectedTaskType('transcriptionBatchTei');
    await fixture.whenStable();
    expect(component.paginator()).toBeUndefined();
    expect(component.matTableDataSource.paginator).toBeNull();

    settings.updateSelectedTaskType('altText');
    await fixture.whenStable();
    expect(component.paginator()).toBeDefined();
    expect(component.paginator()).not.toBe(firstPaginator);
    expect(component.matTableDataSource.paginator).toBe(component.paginator());
  });

  it('renders single-image generation controls and row progress through a delayed result', async () => {
    const target = image();
    await showImages(target);
    const result = deferred<AiResult>();
    ai.describeImage.mockReturnValueOnce(result.promise);

    const generating = component.generate(target);
    await vi.waitFor(() => expect(ai.describeImage).toHaveBeenCalledTimes(1));
    await fixture.whenStable();
    expect(component.generating()).toBe(true);
    expect(buttonWithText('Generate all').disabled).toBe(true);
    expect(buttonWithText('Export').disabled).toBe(true);
    expect(row(target).querySelector('mat-spinner')).not.toBeNull();

    result.resolve({ text: 'Deferred result' });
    await generating;
    await fixture.whenStable();
    expect(component.generating()).toBe(false);
    expect(buttonWithText('Generate all').disabled).toBe(false);
    expect(buttonWithText('Export').disabled).toBe(false);
    expectText(target, 'Deferred result', 15);
    expect(row(target).querySelector('mat-spinner')).toBeNull();
  });

  it('renders a deferred plain-text edit through the observable while global generation and costs stay unchanged', async () => {
    const original = description('Original text');
    const first = image([original]);
    const second = image();
    await showImages(first, second);
    const previousList = imageList.imageList;
    const edited = dialogResult<string | null>();
    const highlight = vi.spyOn(Prism, 'highlightElement');
    component.editDescription(first);
    await fixture.whenStable();

    edited.next('Edited plain text');
    edited.complete();
    await fixture.whenStable();

    expectText(first, 'Edited plain text', 17);
    expect(row(first).querySelector('.edit-button')).not.toBeNull();
    expect(component.generating()).toBe(false);
    expect(costs.updateCostFromResponse).not.toHaveBeenCalled();
    expect(highlight).not.toHaveBeenCalled();
    expect(imageList.imageList).not.toBe(previousList);
    expect(imageList.imageList[0]).toBe(first);
    expect(imageList.imageList[1]).toBe(second);
    expect(first.descriptions[0]).toBe(original);
    expect(first.activeDescriptionIndex).toBe(0);
    expect(component.matTableDataSource.data).toEqual([first, second]);
  });

  it.each([true, false])('uses the starting fraction setting (%s) for plain transcription and export', async replaceFractions => {
    const target = image();
    await showImages(target);
    settings.updateSelectedTaskType('transcription');
    settings.replaceLikelyFractions.set(replaceFractions);
    await fixture.whenStable();
    const result = deferred<AiResult>();
    ai.describeImage.mockReturnValueOnce(result.promise);

    const generating = component.generate(target);
    await vi.waitFor(() => expect(ai.describeImage).toHaveBeenCalledOnce());
    settings.replaceLikelyFractions.set(!replaceFractions);
    result.resolve({ text: `"It's" — 1/2 unit` });
    await generating;
    await fixture.whenStable();

    const expected = replaceFractions ? '”It’s” – ½ unit' : '”It’s” – 1/2 unit';
    expectText(target, expected, expected.length);

    const exports = TestBed.inject(ExportService);
    const download = vi.spyOn(exports as any, 'initiateDownload').mockImplementation(() => {});
    exports.generateTXT([target]);
    const blob = download.mock.calls[0][0] as Blob;
    expect(await blob.text()).toContain(expected);
  });

  it('renders async row progress and commits between sequential requests while global generation stays active', async () => {
    const first = image();
    const second = image();
    await showImages(first, second);
    const firstResult = deferred<AiResult>();
    const secondResult = deferred<AiResult>();
    ai.describeImage.mockReturnValueOnce(firstResult.promise).mockReturnValueOnce(secondResult.promise);
    const generating = component.generateAll();
    await vi.waitFor(() => expect(ai.describeImage).toHaveBeenCalledTimes(1));
    await fixture.whenStable();
    expect(row(first).querySelector('mat-spinner')).not.toBeNull();
    expect(row(second).querySelector('mat-spinner')).toBeNull();
    expect(component.generating()).toBe(true);
    expect(buttonWithText('Generate all').disabled).toBe(true);
    expect(buttonWithText('Export').disabled).toBe(true);

    firstResult.resolve({ text: 'First description' });
    await vi.waitFor(() => expect(ai.describeImage).toHaveBeenCalledTimes(2));
    await fixture.whenStable();
    expectText(first, 'First description', 17);
    expect(row(first).querySelector('mat-spinner')).toBeNull();
    expect(row(second).querySelector('mat-spinner')).not.toBeNull();
    expect(component.generating()).toBe(true);
    expect(costs.cumulativeCost()).toBe(0);
    expect(imageList.imageList[0]).toBe(first);
    expect(imageList.imageList[1]).toBe(second);
    expect(first.activeDescriptionIndex).toBe(0);

    secondResult.resolve({ text: 'Second result' });
    await generating;
    await fixture.whenStable();
    expectText(second, 'Second result', 13);
    expect(row(second).querySelector('mat-spinner')).toBeNull();
    expect(component.generating()).toBe(false);
    expect(buttonWithText('Generate all').disabled).toBe(false);
    expect(buttonWithText('Export').disabled).toBe(false);
    expect(row(first).querySelectorAll('td')[2].textContent).toContain('Regenerate');
  });

  it('updates the parallel processing tooltip for the task and TEI setting', async () => {
    await showImages(image());
    const loader = TestbedHarnessEnvironment.loader(fixture);
    const expectTooltip = async (text: string) => {
      const tooltip = await loader.getHarness(MatTooltipHarness.with({ selector: 'mat-slider' }));
      await tooltip.show();
      await vi.waitFor(async () => expect(await tooltip.getTooltipText()).toContain(text));
      await tooltip.hide();
    };

    await expectTooltip('images to generate alt text for at once');
    settings.updateSelectedTaskType('transcription');
    await fixture.whenStable();
    await expectTooltip('images to transcribe at once');
    settings.teiEncode.set(true);
    await fixture.whenStable();
    await expectTooltip('Maximum number of images to transcribe and encode as TEI at once.');
    settings.updateSelectedTaskType('transcriptionBatchTei');
    await fixture.whenStable();
    await expectTooltip('TEI transcription batches to process at once');
  });

  it('caps parallel processing by the available images or batches as they change', async () => {
    const images = Array.from({ length: 7 }, () => image());
    await showImages(...images);
    const loader = TestbedHarnessEnvironment.loader(fixture);
    const imageSlider = await loader.getHarness(MatSliderHarness);
    const imageThumb = await imageSlider.getEndThumb();
    expect(await imageSlider.getMaxValue()).toBe(7);
    await imageThumb.setValue(7);

    await showImages(...images.slice(0, 5));
    expect(await imageSlider.getMaxValue()).toBe(5);
    expect(await imageThumb.getValue()).toBe(5);

    settings.updateSelectedTaskType('transcriptionBatchTei');
    settings.updateBatchSize(2);
    await fixture.whenStable();
    const batchSlider = await loader.getHarness(MatSliderHarness);
    const batchThumb = await batchSlider.getEndThumb();
    expect(await batchSlider.getMaxValue()).toBe(3);
    expect(await batchThumb.getValue()).toBe(3);

    settings.updateBatchSize(5);
    await fixture.whenStable();
    expect(await batchSlider.getMaxValue()).toBe(1);
    expect(await batchThumb.getValue()).toBe(1);
    expect(await batchThumb.isDisabled()).toBe(true);

    settings.updateBatchSize(2);
    await fixture.whenStable();
    expect(await batchSlider.getMaxValue()).toBe(3);
    expect(await batchThumb.getValue()).toBe(1);
    expect(await batchThumb.isDisabled()).toBe(false);
  });

  it('uses the selected limit and refills a slot when an image finishes out of order', async () => {
    const images = Array.from({ length: MAX_PARALLEL_PROCESSING + 1 }, () => image());
    await showImages(...images);
    const slider = await TestbedHarnessEnvironment.loader(fixture).getHarness(MatSliderHarness);
    const thumb = await slider.getEndThumb();
    expect(await thumb.getValue()).toBe(1);
    expect(await slider.getMinValue()).toBe(1);
    expect(await slider.getMaxValue()).toBe(MAX_PARALLEL_PROCESSING);
    expect(await slider.getStep()).toBe(1);
    await thumb.setValue(MAX_PARALLEL_PROCESSING);
    expect(fixture.nativeElement.querySelector('.parallel-processing-value').textContent.trim())
      .toBe(`${MAX_PARALLEL_PROCESSING} images`);

    const requests = images.map(() => deferred<AiResult>());
    for (const request of requests) ai.describeImage.mockReturnValueOnce(request.promise);
    const run = component.generateAll();
    expect(ai.describeImage).toHaveBeenCalledTimes(MAX_PARALLEL_PROCESSING);
    expect(await thumb.isDisabled()).toBe(true);
    expect(snackBar.open.mock.lastCall?.[0]).toBe(`0/${images.length} images processed, ${MAX_PARALLEL_PROCESSING} active`);

    requests[1].resolve({ text: 'Second result' });
    await vi.waitFor(() => expect(ai.describeImage).toHaveBeenCalledTimes(images.length));
    await fixture.whenStable();
    expectText(images[1], 'Second result', 13);
    expect(row(images[0]).querySelector('mat-spinner')).not.toBeNull();
    expect(snackBar.open.mock.lastCall?.[0]).toBe(`1/${images.length} images processed, ${MAX_PARALLEL_PROCESSING} active`);

    const results = images.map((_, index) => `Image ${index + 1}`);
    results[1] = 'Second result';
    requests.forEach((request, index) => request.resolve({ text: results[index] }));
    await run;
    await fixture.whenStable();
    expect(imageList.imageList.map(image => image.descriptions[0].description)).toEqual(results);
    expect(await thumb.isDisabled()).toBe(false);
  });

  it('shows the provider rate-limit error and clears the row flag once', async () => {
    const first = image();
    const second = image();
    await showImages(first, second);
    const states: boolean[][] = [];
    const subscription = imageList.imageList$.subscribe(list => states.push(list.map(image => image.generating)));
    const result = deferred<AiResult>();
    ai.describeImage.mockReturnValueOnce(result.promise);
    const generating = component.generateAll();
    await vi.waitFor(() => expect(ai.describeImage).toHaveBeenCalledTimes(1));
    await fixture.whenStable();
    expect(row(first).querySelector('mat-spinner')).not.toBeNull();

    result.resolve({ text: '', error: { code: 429, message: 'Rate limit exceeded.' } });
    await generating;
    await fixture.whenStable();
    expect(states).toEqual([[false, false], [true, false], [false, false]]);
    expect(row(first).querySelector('mat-spinner')).toBeNull();
    expect(row(first).querySelector('.no-desc')).not.toBeNull();
    expect(first.descriptions).toEqual([]);
    expect(ai.describeImage).toHaveBeenCalledTimes(1);
    expect(component.generating()).toBe(false);
    expect(buttonWithText('Generate all').disabled).toBe(false);
    expect(snackBar.open).toHaveBeenCalledTimes(2);
    expect(snackBar.open.mock.lastCall?.[0]).toContain('Rate limit exceeded.');
    snackDismissals[1].next();
    snackDismissals[1].complete();
    expect(snackBar.open).toHaveBeenCalledTimes(2);
    subscription.unsubscribe();
  });

  it('stops queued images and waits for active inline requests to finish', async () => {
    const first = image();
    const second = image();
    const queued = image();
    await showImages(first, second, queued);
    component.parallelProcessing.set(2);
    const firstResult = deferred<AiResult>();
    const secondResult = deferred<AiResult>();
    ai.describeImage.mockReturnValueOnce(firstResult.promise).mockReturnValueOnce(secondResult.promise);

    const generating = component.generateAll();
    await fixture.whenStable();
    snackActions[0].next();
    await fixture.whenStable();
    expect(component.generating()).toBe(true);
    expect(buttonWithText('Generate all').disabled).toBe(true);
    expect(row(first).querySelector('mat-spinner')).not.toBeNull();

    firstResult.resolve({ text: 'Completed in-flight result' });
    secondResult.resolve({ text: 'Second result' });
    await generating;
    await fixture.whenStable();
    expect(ai.describeImage).toHaveBeenCalledTimes(2);
    expectText(first, 'Completed in-flight result', 26);
    expectText(second, 'Second result', 13);
    expect(queued.descriptions).toEqual([]);
    expect(first.generating).toBe(false);
    expect(second.generating).toBe(false);
    expect(buttonWithText('Generate all').disabled).toBe(false);
  });

  it('renders an async translation as the selected description with navigation actions and length', async () => {
    const original = description('Original text');
    const target = image([original]);
    await showImages(target);
    const language = dialogResult<string>();
    const translated = deferred<AiResult>();
    ai.responsesTextTask.mockReturnValueOnce(translated.promise);
    component.translateDescription(target);
    await fixture.whenStable();

    language.next('fi');
    language.complete();
    await fixture.whenStable();
    expect(row(target).querySelector('mat-spinner')).not.toBeNull();
    expect(ai.responsesTextTask).toHaveBeenCalledTimes(1);
    translated.resolve({ text: 'Translated text' });
    await vi.waitFor(() => expect(target.descriptions).toHaveLength(2));
    await fixture.whenStable();

    expectText(target, 'Translated text', 15);
    expect(target.activeDescriptionIndex).toBe(1);
    expect(target.descriptions[1].language).toBe('fi');
    expect(target.descriptions[0]).toBe(original);
    expect(row(target).querySelector('.counter')?.textContent).toBe('2/2');
    expect(row(target).querySelector<HTMLButtonElement>('button[aria-label^="Previous"]')?.disabled).toBe(false);
    expect(row(target).querySelector<HTMLButtonElement>('button[aria-label^="Next"]')?.disabled).toBe(true);
    expect(imageList.imageList[0]).toBe(target);
  });

  it('publishes description navigation and leaves the stream unchanged at either boundary', async () => {
    const target = image([description('First'), description('Second'), description('Third')]);
    await showImages(target);
    const emitted = vi.fn();
    const subscription = imageList.imageList$.subscribe(emitted);

    component.previousDescription(target);
    expect(emitted).toHaveBeenCalledTimes(1);
    component.nextDescription(target);
    await fixture.whenStable();
    expectText(target, 'Second', 6);
    expect(row(target).querySelector('.counter')?.textContent).toBe('2/3');
    expect(target.activeDescriptionIndex).toBe(1);

    component.nextDescription(target);
    await fixture.whenStable();
    expectText(target, 'Third', 5);
    expect(row(target).querySelector<HTMLButtonElement>('button[aria-label^="Next"]')?.disabled).toBe(true);
    component.nextDescription(target);
    expect(emitted).toHaveBeenCalledTimes(3);

    component.previousDescription(target);
    component.previousDescription(target);
    await fixture.whenStable();
    expectText(target, 'First', 5);
    expect(row(target).querySelector('.counter')?.textContent).toBe('1/3');
    expect(row(target).querySelector<HTMLButtonElement>('button[aria-label^="Previous"]')?.disabled).toBe(true);
    expect(imageList.imageList[0]).toBe(target);
    subscription.unsubscribe();
  });

  it('renders deferred deletion, the corrected active index, and removal of the last description actions', async () => {
    const first = description('First');
    const target = image([first, description('Second')], 1);
    await showImages(target);
    const confirmation = dialogResult<boolean>();
    component.deleteDescription(target);
    await fixture.whenStable();

    confirmation.next(true);
    await fixture.whenStable();
    expectText(target, 'First', 5);
    expect(target.activeDescriptionIndex).toBe(0);
    expect(target.descriptions[0]).toBe(first);
    expect(row(target).querySelector('.counter')).toBeNull();
    expect(row(target).querySelector('.edit-button')).not.toBeNull();
    confirmation.complete();

    const lastConfirmation = dialogResult<boolean>();
    component.deleteDescription(target);
    await fixture.whenStable();
    lastConfirmation.next(true);
    lastConfirmation.complete();
    await fixture.whenStable();
    expect(row(target).querySelector('.no-desc')).not.toBeNull();
    expect(row(target).querySelector('.desc-length')).toBeNull();
    expect(row(target).querySelector('.edit-button')).toBeNull();
    expect(row(target).querySelectorAll('td')[2].textContent).not.toContain('Regenerate');
    expect(imageList.imageList[0]).toBe(target);
  });

  it('refreshes real TEI highlighting after navigation, editing, and deleting the selected description', async () => {
    const first = description('<body><p>First</p></body>', true);
    const second = description('<body><p>Second</p></body>', true);
    const target = image([first, second]);
    await showImages(target);
    component.nextDescription(target);
    await fixture.whenStable();
    let code = row(target).querySelector('code')!;
    expect(code.textContent).toBe(second.description);
    expect(code.querySelector('.token.tag')).not.toBeNull();

    component.previousDescription(target);
    await fixture.whenStable();
    code = row(target).querySelector('code')!;
    expect(code.textContent).toBe(first.description);
    expect(code.querySelector('.token.tag')).not.toBeNull();
    const edited = dialogResult<string>();
    component.editDescription(target);
    await fixture.whenStable();
    const newTei = '<body><p>Edited TEI</p></body>';
    edited.next(newTei);
    edited.complete();
    await fixture.whenStable();
    code = row(target).querySelector('code')!;
    expect(code.textContent).toBe(newTei);
    expect(code.querySelector('.token.tag')).not.toBeNull();
    expect(row(target).querySelector('.desc-length')?.textContent).toContain(`${newTei.length} characters`);

    const confirmation = dialogResult<boolean>();
    component.deleteDescription(target);
    await fixture.whenStable();
    confirmation.next(true);
    confirmation.complete();
    await fixture.whenStable();
    code = row(target).querySelector('code')!;
    expect(target.activeDescriptionIndex).toBe(0);
    expect(target.descriptions[0]).toBe(second);
    expect(code.textContent).toBe(second.description);
    expect(code.querySelector('.token.tag')).not.toBeNull();
  });

  it('renders the transcription and TEI phases before highlighting the encoded result', async () => {
    const target = image();
    await showImages(target);
    await enableTei();
    const transcription = deferred<AiResult>();
    const encoding = deferred<AiResult>();
    ai.describeImagesFilesApi
      .mockReturnValueOnce(transcription.promise)
      .mockReturnValueOnce(encoding.promise);

    const generating = component.generate(target);
    await vi.waitFor(() => expect(ai.describeImagesFilesApi).toHaveBeenCalledTimes(1));
    await fixture.whenStable();
    expect(component.teiEncoding().has(target)).toBe(false);
    expect(row(target).querySelector('.spinner-label')?.textContent).toContain('Generating transcription');

    transcription.resolve({ text: 'Transcribed text' });
    await vi.waitFor(() => expect(ai.describeImagesFilesApi).toHaveBeenCalledTimes(2));
    await fixture.whenStable();
    expect(component.teiEncoding().has(target)).toBe(true);
    expect(row(target).querySelector('.spinner-label')?.textContent).toContain('Generating TEI encoding');

    encoding.resolve({ text: '<body><p>Encoded result</p></body>' });
    await generating;
    await fixture.whenStable();
    const code = row(target).querySelector('code')!;
    expect(component.generating()).toBe(false);
    expect(component.teiEncoding().has(target)).toBe(false);
    expect(code.textContent).toBe('<p>Encoded result</p>');
    expect(code.querySelector('.token.tag')).not.toBeNull();
  });

  it('renders each active TEI phase separately and aborts both when stopped', async () => {
    const first = image();
    const second = image();
    await showImages(first, second, image());
    await enableTei();
    component.parallelProcessing.set(2);
    const firstTranscription = deferred<AiResult>();
    const secondTranscription = deferred<AiResult>();
    const firstEncoding = deferred<AiResult>();
    ai.describeImagesFilesApi.mockReturnValueOnce(firstTranscription.promise)
      .mockReturnValueOnce(secondTranscription.promise).mockReturnValueOnce(firstEncoding.promise);

    const run = component.generateAll();
    expect(ai.describeImagesFilesApi).toHaveBeenCalledTimes(2);
    firstTranscription.resolve({ text: 'First transcription' });
    await vi.waitFor(() => expect(ai.describeImagesFilesApi).toHaveBeenCalledTimes(3));
    await fixture.whenStable();
    expect(row(first).querySelector('.spinner-label')?.textContent).toContain('Generating TEI encoding');
    expect(row(second).querySelector('.spinner-label')?.textContent).toContain('Generating transcription');

    snackActions.at(-1)!.next();
    expect(ai.describeImagesFilesApi.mock.calls.every(call => call[3]?.signal?.aborted)).toBe(true);
    firstEncoding.resolve({ text: 'Late encoding' });
    secondTranscription.resolve({ text: 'Late transcription' });
    await run;
    await fixture.whenStable();
    expect(ai.describeImagesFilesApi).toHaveBeenCalledTimes(3);
    expect(ai.deleteUploadedFile.mock.calls.map(([image]) => image)).toEqual([first, second]);
    expect(first.descriptions).toEqual([]);
    expect(second.descriptions).toEqual([]);
    expect(fixture.nativeElement.querySelector('mat-spinner')).toBeNull();
  });

  it('finishes both TEI passes and cleanup before starting the next image at the default limit', async () => {
    const first = image();
    const second = image();
    await showImages(first, second);
    await enableTei();
    const transcription = deferred<AiResult>();
    const encoding = deferred<AiResult>();
    const cleanup = deferred<void>();
    ai.describeImagesFilesApi.mockReturnValueOnce(transcription.promise)
      .mockReturnValueOnce(encoding.promise)
      .mockResolvedValueOnce({ text: 'Second transcription' })
      .mockResolvedValueOnce({ text: '<body><p>Second TEI result</p></body>' });
    ai.deleteUploadedFile.mockReturnValueOnce(cleanup.promise);

    const run = component.generateAll();
    expect(ai.describeImagesFilesApi).toHaveBeenCalledTimes(1);
    expect(ai.describeImagesFilesApi.mock.calls[0][2][0]).toBe(first);
    expect(ai.describeImagesFilesApi.mock.calls[0][3]?.rawTranscriptionSection).toBeUndefined();

    transcription.resolve({ text: 'First transcription', usage: { inputTokens: 1, outputTokens: 2 } });
    await vi.waitFor(() => expect(ai.describeImagesFilesApi).toHaveBeenCalledTimes(2));
    const [, instructions, images, options] = ai.describeImagesFilesApi.mock.calls[1];
    expect(instructions).toContain('## FINAL CHECK');
    expect(instructions).not.toContain('First transcription');
    expect(images[0]).toBe(first);
    expect(options?.rawTranscriptionSection).toBe('## RAW TRANSCRIPTION\n\n```\nFirst transcription\n```');

    encoding.resolve({ text: '<body><p>First TEI result</p></body>', usage: { inputTokens: 3, outputTokens: 4 } });
    await vi.waitFor(() => expect(ai.deleteUploadedFile).toHaveBeenCalledExactlyOnceWith(first));
    expect(ai.describeImagesFilesApi).toHaveBeenCalledTimes(2);
    expect(first.descriptions[0]).toMatchObject({ teiEncoded: true, inputTokens: 4, outputTokens: 6 });

    cleanup.resolve();
    await run;
    expect(ai.describeImagesFilesApi.mock.calls.slice(2).map(call => call[2][0])).toEqual([second, second]);
    expect(ai.describeImagesFilesApi.mock.calls[3][1]).toBe(instructions);
    expect(ai.describeImagesFilesApi.mock.calls[3][3]?.rawTranscriptionSection).toContain('Second transcription');
    expect(second.descriptions[0].description).toBe('<p>Second TEI result</p>');
  });

  it.each(['gpt-6.1-terra', 'gemini-4-neon'] as const)('uses the shared TEI instructions and raw transcription section for %s', async model => {
    const target = image();
    await showImages(target);
    await enableTei();
    settings.updateSelectedModelId(model);
    await fixture.whenStable();
    ai.describeImagesFilesApi.mockResolvedValueOnce({ text: 'Page transcription with $&' })
      .mockResolvedValueOnce({ text: '<body><p>TEI result</p></body>' });

    await component.generate(target);

    const [encodingSettings, instructions, [page], options] = ai.describeImagesFilesApi.mock.calls[1];
    expect(encodingSettings.model.id).toBe(model);
    expect(instructions).toBe(settings.selectedTaskConfig().helpers?.teiEncodePrompt);
    expect(instructions).toContain('The raw transcription is appended after these instructions');
    expect(page).toBe(target);
    expect(options?.rawTranscriptionSection).toBe('## RAW TRANSCRIPTION\n\n```\nPage transcription with $&\n```');
  });

  it.each([
    { encode: true, allImages: false },
    { encode: false, allImages: false },
    { encode: true, allImages: true },
    { encode: false, allImages: true }
  ])('uses line break encoding setting $encode for per-image TEI transcription (all images: $allImages)', async ({ encode, allImages }) => {
    const targets = allImages ? [image(), image()] : [image()];
    await showImages(...targets);
    await enableTei();
    settings.updateEncodeLineBreakTypes(encode);
    const text = '<body><p><lb/>First line\n<lb/>hyphen-\n<lb/>ated word</p></body>';
    for (let i = 0; i < targets.length; i++) {
      ai.describeImagesFilesApi
        .mockResolvedValueOnce({ text: 'Transcribed text' })
        .mockResolvedValueOnce({ text });
    }

    if (allImages) {
      await component.generateAll();
    } else {
      await component.generate(targets[0]);
    }
    await fixture.whenStable();

    const expected = encode
      ? '<p><lb break="line"/>First line\n<lb break="line"/>hyphen-\n<lb break="word"/>ated word</p>'
      : '<p><lb/>First line\n<lb/>hyphen-\n<lb/>ated word</p>';
    for (const target of targets) {
      expect(target.descriptions[0].teiEncoded).toBe(true);
      expect(target.descriptions[0].description).toBe(expected);
      expect(row(target).querySelector('code')!.textContent).toBe(expected);
    }
  });

  it('keeps a TEI highlighting request until upload cleanup finishes and its code actually renders', async () => {
    const target = image();
    await showImages(target);
    const highlight = vi.spyOn(Prism, 'highlightElement');
    const { tei, cleanup, generating } = await startTeiWithPendingCleanup(target);
    expect(target.descriptions[0].description).toBe(tei);
    expect(target.generating).toBe(true);
    expect(row(target).querySelector('mat-spinner')).not.toBeNull();
    expect(row(target).querySelector('code')).toBeNull();
    expect(highlight).not.toHaveBeenCalled();
    expect(ai.describeImagesFilesApi.mock.calls[0][2][0]).toBe(target);
    expect(ai.describeImagesFilesApi.mock.calls[1][2][0]).toBe(target);
    expect(ai.deleteUploadedFile).toHaveBeenCalledWith(target);

    cleanup.resolve();
    await generating;
    await fixture.whenStable();
    const code = row(target).querySelector('code')!;
    expect(code.textContent).toBe(tei);
    expect(code.querySelector('.token.tag')).not.toBeNull();
    expect(highlight).toHaveBeenCalledTimes(1);
    expect(row(target).querySelector('mat-spinner')).toBeNull();
    expect(imageList.imageList[0]).toBe(target);
  });

  it.each([true, false].flatMap(replaceFractions => [true, false].flatMap(repair => [true, false].map(allImages => ({
    replaceFractions, repair, allImages
  })))))('uses fraction setting $replaceFractions and paragraph repair $repair for per-image TEI (all images: $allImages)', async ({ replaceFractions, repair, allImages }) => {
    const target = image();
    await showImages(target);
    await enableTei();
    settings.replaceLikelyFractions.set(replaceFractions);
    settings.updateRepairParagraphBreaksAcrossPages(repair);
    ai.describeImagesFilesApi
      .mockResolvedValueOnce({ text: 'Transcribed text' })
      .mockResolvedValueOnce({ text: `<body><p>He said "don't" and continued</p>\n<pb n="2"/>\n<p rend="noIndent">on the next 1/2 page</p></body>` });

    if (allImages) {
      await component.generateAll();
    } else {
      await component.generate(target);
    }
    await fixture.whenStable();

    const fraction = replaceFractions ? '½' : '1/2';
    const expected = repair
      ? `<p>He said ”don’t” and continued\n<pb n="2"/><lb break="line"/>on the next ${fraction} page</p>`
      : `<p>He said ”don’t” and continued</p>\n<pb n="2"/>\n<p rend="noIndent">on the next ${fraction} page</p>`;
    expect(target.descriptions[0].description).toBe(expected);
    expect(row(target).querySelector('code')!.textContent).toBe(expected);
  });

  it.each([true, false])('uses italic cleanup setting %s for per-image TEI transcription', async strip => {
    const target = image();
    await showImages(target);
    await enableTei();
    settings.updateStripShortPlainItalicHiTags(strip);
    ai.describeImagesFilesApi
      .mockResolvedValueOnce({ text: 'Transcribed text' })
      .mockResolvedValueOnce({ text: '<body><p><hi rend="italics">Short</hi> text</p></body>' });

    await component.generate(target);
    await fixture.whenStable();

    const expected = strip ? '<p>Short text</p>' : '<p><hi rend="italics">Short</hi> text</p>';
    expect(target.descriptions[0].description).toBe(expected);
    expect(row(target).querySelector('code')!.textContent).toBe(expected);
  });

  it.each([[1, 'ftn1'], [2, 'ftn2-1']] as const)(
    'uses the image position when generating a row from a list of %i images', async (count, noteId) => {
      const target = image();
      // With two images, the target's position differs from its upload ID.
      await showImages(...(count === 1 ? [target] : [image(), target]));
      await enableTei();
      ai.describeImagesFilesApi
        .mockResolvedValueOnce({ text: 'Transcribed text' })
        .mockResolvedValueOnce({ text: '<body><p><note place="foot">Note</note></p></body>' });

      await component.generate(target);
      await fixture.whenStable();

      expect(row(target).querySelector('code')!.textContent)
        .toBe('<p><note xml:id="' + noteId + '" place="foot">Note</note></p>');
    }
  );

  it('uses input order for note IDs when per-image TEI requests finish out of order', async () => {
    const first = image();
    const second = image();
    await showImages(first, second);
    await enableTei();
    component.parallelProcessing.set(2);
    const firstEncoding = deferred<AiResult>();
    const secondEncoding = deferred<AiResult>();
    ai.describeImagesFilesApi
      .mockResolvedValueOnce({ text: 'First transcription' })
      .mockResolvedValueOnce({ text: 'Second transcription' })
      .mockReturnValueOnce(firstEncoding.promise)
      .mockReturnValueOnce(secondEncoding.promise);

    const generating = component.generateAll();
    await vi.waitFor(() => expect(ai.describeImagesFilesApi).toHaveBeenCalledTimes(4));
    const text = '<body><p><note place="foot">Footnote</note><note place="end">Endnote</note></p></body>';
    secondEncoding.resolve({ text });
    await vi.waitFor(() => expect(second.descriptions[0]?.description)
      .toBe('<p><note xml:id="ftn2-1" place="foot">Footnote</note><note xml:id="ftn2-2" place="end">Endnote</note></p>'));
    firstEncoding.resolve({ text });
    await generating;
    await fixture.whenStable();
    expect(first.descriptions[0].description)
      .toBe('<p><note xml:id="ftn1-1" place="foot">Footnote</note><note xml:id="ftn1-2" place="end">Endnote</note></p>');
  });

  it.each(['description', 'image'])('discards pending highlighting when the %s is removed before rendering', async removed => {
    const target = image();
    await showImages(target);
    const highlight = vi.spyOn(Prism, 'highlightElement');
    const { cleanup, generating } = await startTeiWithPendingCleanup(target);
    expect(component['needsHighlight']().size).toBe(1);

    if (removed === 'image') {
      imageList.removeImage(target);
    } else {
      imageList.deleteActiveDescription(target);
    }
    await fixture.whenStable();
    expect(component['needsHighlight']().size).toBe(0);
    cleanup.resolve();
    await generating;
    await fixture.whenStable();
    expect(highlight).not.toHaveBeenCalled();
    if (removed === 'image') {
      expect(fixture.nativeElement.querySelector('.no-images')).not.toBeNull();
      expect(imageList.imageList).toEqual([]);
    } else {
      expect(row(target).querySelector('.no-desc')).not.toBeNull();
      expect(imageList.imageList[0]).toBe(target);
    }
  });

  it('does not restore a removed image or queue its highlighting when an in-flight SDK result commits', async () => {
    const target = image();
    await showImages(target);
    await enableTei();
    const highlight = vi.spyOn(Prism, 'highlightElement');
    const encoded = deferred<AiResult>();
    ai.describeImagesFilesApi.mockResolvedValueOnce({ text: 'Transcription' });
    ai.describeImagesFilesApi.mockReturnValueOnce(encoded.promise);
    const generating = component.generate(target);
    await vi.waitFor(() => expect(ai.describeImagesFilesApi).toHaveBeenCalledTimes(2));

    imageList.removeImage(target);
    await fixture.whenStable();
    encoded.resolve({ text: '<body><p>Late TEI result</p></body>' });
    await generating;
    await fixture.whenStable();

    expect(target.descriptions[0].description).toBe('<p>Late TEI result</p>');
    expect(imageList.imageList).toEqual([]);
    expect(fixture.nativeElement.querySelector('.no-images')).not.toBeNull();
    expect(component['needsHighlight']().size).toBe(0);
    expect(highlight).not.toHaveBeenCalled();
  });

  it('uses the existing synchronous export lifetime and forwards the dialog options', async () => {
    await showImages(image([description('Ready to export')]));
    const result = dialogResult<{
      value: boolean;
      selectedExportFormat: string;
      filename: string;
    }>();
    const exportFile = vi.spyOn(TestBed.inject(ExportService), 'exportImageListToFile')
      .mockImplementation(() => expect(component.exporting()).toBe(true));

    component.export();
    expect(component.exporting()).toBe(false);
    const dialogConfig = vi.mocked(TestBed.inject(MatDialog).open).mock.calls[0][1];
    expect(dialogConfig).toEqual(expect.objectContaining({ data: { teiTranscriptions: false } }));

    result.next({ value: true, selectedExportFormat: 'csv', filename: 'reviewed-images' });
    result.complete();
    await fixture.whenStable();
    expect(exportFile).toHaveBeenCalledWith('csv', 'reviewed-images');
    expect(component.exporting()).toBe(false);
    expect(buttonWithText('Export').disabled).toBe(false);
  });

  it.each([true, false])('uses line break encoding setting %s for new batches and the updated setting for regeneration', async encode => {
    await showCompletedBatches(1);
    settings.updateEncodeLineBreakTypes(encode);
    const text = '<body><p><lb/>First line\n<lb/>hyphen-\n<lb/>ated word</p></body>';
    ai.describeImagesFilesApi.mockResolvedValue({ text });

    await component.generateAll();
    await fixture.whenStable();
    const batch = component.batchResults.results()[0];
    expect(batch.status).toBe('success');
    expect(batch.teiBody).toBe(encode
      ? '<p><lb break="line"/>First line\n<lb break="line"/>hyphen-\n<lb break="word"/>ated word</p>'
      : '<p><lb/>First line\n<lb/>hyphen-\n<lb/>ated word</p>');

    settings.updateEncodeLineBreakTypes(!encode);
    await component.transcribeAndTeiEncodeBatch(batch);
    await fixture.whenStable();
    const regenerated = component.batchResults.results()[0];
    expect(regenerated.status).toBe('success');
    expect(regenerated.teiBody).toBe(encode
      ? '<p><lb/>First line\n<lb/>hyphen-\n<lb/>ated word</p>'
      : '<p><lb break="line"/>First line\n<lb break="line"/>hyphen-\n<lb break="word"/>ated word</p>');
  });

  it.each([[2, ['ftn1']], [1, ['ftn1-1', 'ftn2-1']]] as const)(
    'uses the original batch positions for note IDs with a batch size of %i', async (batchSize, noteIds) => {
      await showCompletedBatches();
      settings.updateBatchSize(batchSize);
      ai.describeImagesFilesApi.mockResolvedValue({
        text: '<body><p><note n="*" xml:id="old" place="end">Endnote</note></p></body>'
      });

      await component.generateAll();
      const batches = component.batchResults.results();
      const expected = noteIds.map(id => '<p><note xml:id="' + id + '" n="*" place="end">Endnote</note></p>');
      expect(batches.map(batch => batch.teiBody)).toEqual(expected);

      const lastBatch = batches.at(-1)!;
      if (batches.length > 1) component.batchResults.remove(batches[0].id);
      await component.transcribeAndTeiEncodeBatch(lastBatch);
      expect(component.batchResults.results()[0].teiBody).toBe(expected.at(-1));
    }
  );

  it('cancels active and queued batches immediately and ignores late results', async () => {
    const first = image();
    const second = image();
    await showImages(first, second, image());
    settings.updateSelectedTaskType('transcriptionBatchTei');
    settings.updateBatchSize(1);
    await fixture.whenStable();
    component.parallelProcessing.set(2);
    const requests = [deferred<AiResult>(), deferred<AiResult>()];
    for (const request of requests) ai.describeImagesFilesApi.mockReturnValueOnce(request.promise);

    const generating = component.generateAll();
    expect(ai.describeImagesFilesApi).toHaveBeenCalledTimes(2);
    await fixture.whenStable();
    expect(component.batchResults.results().map(batch => batch.status)).toEqual(['generating', 'generating', 'pending']);
    expect(fixture.nativeElement.querySelector('.batch-generating')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('.batch-pending')).not.toBeNull();
    expect(first.generating).toBe(true);
    expect(second.generating).toBe(true);
    expect(component.generatingAll()).toBe(true);
    expect(snackBar.open.mock.lastCall?.[0]).toBe('0/3 batches processed, 2 active');

    snackActions[0].next();
    await fixture.whenStable();
    expect(component.generating()).toBe(true);
    expect(component.generatingAll()).toBe(true);
    expect(component.batchResults.results().map(batch => batch.status)).toEqual(['cancelled', 'cancelled', 'cancelled']);
    expect(fixture.nativeElement.querySelectorAll('.batch-cancelled')).toHaveLength(3);
    expect(ai.describeImagesFilesApi.mock.calls.every(call => call[3]?.signal?.aborted)).toBe(true);
    expect(first.generating).toBe(false);
    expect(second.generating).toBe(false);
    expect(batchButton(0, 'Regenerate').getAttribute('aria-disabled')).toBe('true');
    expect(buttonWithText('Generate TEI transcriptions').disabled).toBe(true);
    await component.transcribeAndTeiEncodeBatch(component.batchResults.results()[0]);
    await component.generateAll();
    expect(ai.describeImagesFilesApi).toHaveBeenCalledTimes(2);

    for (const request of requests) request.resolve({ text: '<body><p>Late batch</p></body>' });
    await generating;
    await fixture.whenStable();
    expect(component.generatingAll()).toBe(false);
    expect(batchButton(0, 'Regenerate').getAttribute('aria-disabled')).not.toBe('true');
    expect(ai.describeImagesFilesApi).toHaveBeenCalledTimes(2);
    expect(component.batchResults.results().map(batch => batch.status)).toEqual(['cancelled', 'cancelled', 'cancelled']);
    expect(component.batchResults.results()[0].teiBody).toBeUndefined();
    expect(first.generating).toBe(false);
    expect(second.generating).toBe(false);
  });

  it('keeps batch order and the Stop action when a parallel batch fails', async () => {
    await showCompletedBatches(3);
    component.parallelProcessing.set(2);
    const requests = Array.from({ length: 3 }, () => deferred<AiResult>());
    for (const request of requests) ai.describeImagesFilesApi.mockReturnValueOnce(request.promise);
    const run = component.generateAll();
    expect(ai.describeImagesFilesApi).toHaveBeenCalledTimes(2);

    requests[1].resolve({ text: '', error: { code: 429, message: 'Rate limit exceeded.' } });
    await vi.waitFor(() => expect(ai.describeImagesFilesApi).toHaveBeenCalledTimes(3));
    expect(snackBar.open.mock.lastCall?.[0]).toBe('1/3 batches processed, 2 active, 1 failed');
    expect(snackBar.open.mock.lastCall?.[1]).toBe('Stop');

    requests[2].resolve({ text: '<body><p>Third batch</p></body>' });
    requests[0].resolve({ text: '<body><p>First batch</p></body>' });
    await run;
    expect(component.batchResults.results().map(batch => [batch.batchIndex, batch.status, batch.teiBody]))
      .toEqual([[1, 'success', '<p>First batch</p>'], [2, 'error', undefined], [3, 'success', '<p>Third batch</p>']]);
    expect(snackBar.open.mock.lastCall?.[0]).toContain('Rate limit exceeded.');
  });

  it.each([true, false])('uses italic cleanup setting %s for new batches and the updated setting for regeneration', async strip => {
    await showCompletedBatches(1);
    settings.updateStripShortPlainItalicHiTags(strip);
    ai.describeImagesFilesApi.mockResolvedValue({ text: '<body><p><hi rend="italics">Short</hi> text</p></body>' });

    await component.generateAll();
    await fixture.whenStable();
    const batch = component.batchResults.results()[0];
    expect(batch.teiBody).toBe(strip ? '<p>Short text</p>' : '<p><hi rend="italics">Short</hi> text</p>');

    settings.updateStripShortPlainItalicHiTags(!strip);
    await component.transcribeAndTeiEncodeBatch(batch);
    await fixture.whenStable();
    expect(component.batchResults.results()[0].teiBody)
      .toBe(strip ? '<p><hi rend="italics">Short</hi> text</p>' : '<p>Short text</p>');
  });

  it('blocks regeneration after cancelling batch two so all five automatic batches are processed', async () => {
    await showImages(...Array.from({ length: 5 }, () => image()));
    settings.updateSelectedTaskType('transcriptionBatchTei');
    settings.updateBatchSize(1);
    await fixture.whenStable();
    settings.updateSelectedModelId('gpt-6.1-terra');
    await fixture.whenStable();
    const requests = Array.from({ length: 6 }, () => deferred<AiResult>());
    for (const request of requests) ai.describeImagesFilesApi.mockReturnValueOnce(request.promise);
    const batchRow = (index: number): HTMLElement => fixture.nativeElement.querySelectorAll('.batch-result-wrapper')[index];
    const regenerateButton = (index: number): HTMLButtonElement => batchRow(index).querySelector('button[aria-label="Regenerate"]')!;

    const automaticRun = component.generateAll();
    await vi.waitFor(() => expect(ai.describeImagesFilesApi).toHaveBeenCalledTimes(1));
    requests[0].resolve({ text: '<body><p>First batch</p></body>' });
    await vi.waitFor(() => expect(ai.describeImagesFilesApi).toHaveBeenCalledTimes(2));
    await fixture.whenStable();

    batchRow(1).querySelector<HTMLButtonElement>('button[aria-label="Cancel batch"]')!.click();
    requests[1].resolve({ text: '<body><p>Late cancelled batch</p></body>' });
    await vi.waitFor(() => expect(ai.describeImagesFilesApi).toHaveBeenCalledTimes(3));
    await fixture.whenStable();
    const cancelledBatch = component.batchResults.results()[1];
    const blockedButton = regenerateButton(1);
    expect(cancelledBatch.status).toBe('cancelled');
    expect(regenerateButton(0).getAttribute('aria-disabled')).toBe('true');
    expect(blockedButton.getAttribute('aria-disabled')).toBe('true');

    blockedButton.click();
    await component.transcribeAndTeiEncodeBatch(cancelledBatch);
    await fixture.whenStable();
    expect(ai.describeImagesFilesApi).toHaveBeenCalledTimes(3);
    expect(component.generating()).toBe(true);
    expect(component.generatingAll()).toBe(true);
    expect(component.batchResults.results()[1].status).toBe('cancelled');

    requests[2].resolve({ text: '<body><p>Third batch</p></body>' });
    await vi.waitFor(() => expect(ai.describeImagesFilesApi).toHaveBeenCalledTimes(4));
    requests[3].resolve({ text: '<body><p>Fourth batch</p></body>' });
    await vi.waitFor(() => expect(ai.describeImagesFilesApi).toHaveBeenCalledTimes(5));
    await fixture.whenStable();
    expect(component.batchResults.results()[4].status).toBe('generating');
    expect(regenerateButton(1)).toBe(blockedButton);
    expect(blockedButton.getAttribute('aria-disabled')).toBe('true');

    requests[4].resolve({ text: '<body><p>Fifth batch</p></body>' });
    await automaticRun;
    await fixture.whenStable();
    expect(component.batchResults.results().map(batch => batch.status))
      .toEqual(['success', 'cancelled', 'success', 'success', 'success']);
    expect(component.generating()).toBe(false);
    expect(component.generatingAll()).toBe(false);
    expect(regenerateButton(1)).toBe(blockedButton);
    expect(blockedButton.getAttribute('aria-disabled')).not.toBe('true');

    blockedButton.click();
    await vi.waitFor(() => expect(ai.describeImagesFilesApi).toHaveBeenCalledTimes(6));
    await fixture.whenStable();
    expect(component.batchResults.results()[1].status).toBe('generating');
    expect(component.generatingAll()).toBe(false);
    expect(regenerateButton(0).getAttribute('aria-disabled')).not.toBe('true');

    requests[5].resolve({ text: '<body><p>Regenerated second batch</p></body>' });
    await vi.waitFor(() => expect(component.generating()).toBe(false));
    await fixture.whenStable();
    expect(component.batchResults.results()[1].status).toBe('success');
    expect(component.batchResults.results()[1].teiBody).toContain('Regenerated second batch');
    expect(regenerateButton(0).getAttribute('aria-disabled')).not.toBe('true');
  });

  it.each([true, false].flatMap(replaceFractions => [true, false].map(repair => ({ replaceFractions, repair }))))(
    'uses fraction setting $replaceFractions and paragraph repair $repair for batches and updated settings for regeneration', async ({ replaceFractions, repair }) => {
      await showCompletedBatches(1);
      settings.replaceLikelyFractions.set(replaceFractions);
      settings.updateRepairParagraphBreaksAcrossPages(repair);
      ai.describeImagesFilesApi.mockResolvedValue({
        text: `<body><p>He said "don't" and continued</p>\n<pb n="2"/>\n<p rend="noIndent">on the next 1/2 page</p></body>`
      });
      const expected = (replaceFractions: boolean, repair: boolean) => {
        const fraction = replaceFractions ? '½' : '1/2';
        return repair
          ? `<p>He said ”don’t” and continued\n<pb n="2"/><lb break="line"/>on the next ${fraction} page</p>`
          : `<p>He said ”don’t” and continued</p>\n<pb n="2"/>\n<p rend="noIndent">on the next ${fraction} page</p>`;
      };

      await component.generateAll();
      await fixture.whenStable();
      const batch = component.batchResults.results()[0];
      expect(batch.teiBody).toBe(expected(replaceFractions, repair));

      settings.replaceLikelyFractions.set(!replaceFractions);
      settings.updateRepairParagraphBreaksAcrossPages(!repair);
      await component.transcribeAndTeiEncodeBatch(batch);
      await fixture.whenStable();
      expect(component.batchResults.results()[0].teiBody).toBe(expected(!replaceFractions, !repair));

      const download = vi.spyOn(TestBed.inject(ExportService) as any, 'initiateDownload').mockImplementation(() => {});
      TestBed.inject(ExportService).generateXMLFromSingleBatch(component.batchResults.results()[0]);
      const blob = download.mock.calls[0][0] as Blob;
      const xml = new DOMParser().parseFromString(await blob.text(), 'application/xml');
      expect(xml.querySelector('parsererror')).toBeNull();
      expect(xml.querySelector('body')!.textContent).toContain('”don’t”');
    }
  );

  it('enables regeneration after an automatic batch fails', async () => {
    await showImages(image());
    settings.updateSelectedTaskType('transcriptionBatchTei');
    settings.updateBatchSize(1);
    await fixture.whenStable();
    const request = deferred<AiResult>();
    ai.describeImagesFilesApi.mockReturnValueOnce(request.promise);

    const automaticRun = component.generateAll();
    await vi.waitFor(() => expect(ai.describeImagesFilesApi).toHaveBeenCalledTimes(1));
    request.resolve({ text: '', error: { code: 500, message: 'Provider error' } });
    await automaticRun;
    await fixture.whenStable();
    expect(component.batchResults.results()[0].status).toBe('error');
    expect(component.generating()).toBe(false);
    expect(component.generatingAll()).toBe(false);
    const regenerateButton: HTMLButtonElement = fixture.nativeElement.querySelector('button[aria-label="Regenerate"]');
    expect(regenerateButton.getAttribute('aria-disabled')).not.toBe('true');

    regenerateButton.click();
    await vi.waitFor(() => expect(component.generating()).toBe(false));
    await fixture.whenStable();
    expect(ai.describeImagesFilesApi).toHaveBeenCalledTimes(2);
    expect(component.batchResults.results()[0].status).toBe('success');
  });

  it.each([0, 1])('keeps concurrent manual regeneration active when batch %i finishes first', async finishedIndex => {
    await showCompletedBatches();
    const requests = [deferred<AiResult>(), deferred<AiResult>()];
    for (const request of requests) ai.describeImagesFilesApi.mockReturnValueOnce(request.promise);
    batchButton(0, 'Regenerate').click();
    await fixture.whenStable();
    expect(component.generating()).toBe(true);
    expect(component.generatingAll()).toBe(false);
    expect(batchButton(1, 'Regenerate').getAttribute('aria-disabled')).not.toBe('true');

    const secondButton = batchButton(1, 'Regenerate');
    secondButton.click();
    secondButton.click();
    await fixture.whenStable();
    expect(ai.describeImagesFilesApi).toHaveBeenCalledTimes(2);
    expect(component.batchResults.results().map(batch => batch.status)).toEqual(['generating', 'generating']);
    expect(snackBar.open.mock.lastCall?.[0]).toBe('Regenerating 2 TEI batches');
    expect(buttonWithText('Generate TEI transcriptions').disabled).toBe(true);
    await component.generateAll();
    expect(ai.describeImagesFilesApi).toHaveBeenCalledTimes(2);

    requests[finishedIndex].resolve({ text: `<body><p>Regenerated batch ${finishedIndex + 1}</p></body>` });
    await vi.waitFor(() => expect(component.batchResults.results()[finishedIndex].status).toBe('success'));
    await fixture.whenStable();
    expect(component.generating()).toBe(true);
    expect(component.batchResults.results()[1 - finishedIndex].status).toBe('generating');
    expect(snackBar.open.mock.lastCall?.[0]).toBe('Regenerating 1 TEI batch');
    expect(batchButton(finishedIndex, 'Regenerate').getAttribute('aria-disabled')).not.toBe('true');
    expect(buttonWithText('Generate TEI transcriptions').disabled).toBe(true);
    expect(buttonWithText('Export TEI transcriptions').disabled).toBe(true);

    requests[1 - finishedIndex].resolve({ text: `<body><p>Regenerated batch ${2 - finishedIndex}</p></body>` });
    await vi.waitFor(() => expect(component.generating()).toBe(false));
    await fixture.whenStable();
    expect(component.batchResults.results().map(batch => batch.status)).toEqual(['success', 'success']);
    expect(component.batchResults.results()[0].teiBody).toContain('Regenerated batch 1');
    expect(component.batchResults.results()[1].teiBody).toContain('Regenerated batch 2');
    expect(buttonWithText('Generate TEI transcriptions').disabled).toBe(false);
    expect(buttonWithText('Export TEI transcriptions').disabled).toBe(false);
    expect(snackBar.open.mock.results.at(-1)?.value.dismiss).toHaveBeenCalledOnce();
  });

  it.each(['one batch', 'all batches'] as const)('cancels %s during concurrent regeneration without late results overwriting cancellation', async cancellation => {
    const batches = await showCompletedBatches();
    const requests = [deferred<AiResult>(), deferred<AiResult>()];
    for (const request of requests) ai.describeImagesFilesApi.mockReturnValueOnce(request.promise);
    const runs = batches.map(batch => component.transcribeAndTeiEncodeBatch(batch));
    await fixture.whenStable();
    const signals = ai.describeImagesFilesApi.mock.calls.map(call => call[3]!.signal!);

    if (cancellation === 'all batches') {
      snackActions.at(-1)!.next();
    } else {
      batchButton(0, 'Cancel batch').click();
    }
    await fixture.whenStable();
    expect(signals[0].aborted).toBe(true);
    expect(signals[1].aborted).toBe(cancellation === 'all batches');
    expect(component.batchResults.results().map(batch => batch.status))
      .toEqual(['cancelled', cancellation === 'all batches' ? 'cancelled' : 'generating']);
    expect(component.generating()).toBe(true);
    expect(component.generatingAll()).toBe(false);
    await component.generateAll();
    await component.transcribeAndTeiEncodeBatch(batches[0]);
    expect(ai.describeImagesFilesApi).toHaveBeenCalledTimes(2);

    requests[0].resolve({ text: '<body><p>Late cancelled batch</p></body>' });
    await runs[0];
    await fixture.whenStable();
    expect(component.batchResults.results()[0].status).toBe('cancelled');
    expect(component.batchResults.results()[0].teiBody).toBe('<p>Batch 1</p>');
    expect(component.generating()).toBe(true);

    requests[1].resolve({ text: '<body><p>Second regenerated batch</p></body>' });
    await runs[1];
    await fixture.whenStable();
    expect(component.batchResults.results()[1].status).toBe(cancellation === 'all batches' ? 'cancelled' : 'success');
    expect(component.generating()).toBe(false);
    expect(buttonWithText('Generate TEI transcriptions').disabled).toBe(false);
  });

  it('preserves another manual regeneration and its progress snackbar when one batch fails', async () => {
    const batches = await showCompletedBatches();
    const requests = [deferred<AiResult>(), deferred<AiResult>()];
    for (const request of requests) ai.describeImagesFilesApi.mockReturnValueOnce(request.promise);
    const runs = batches.map(batch => component.transcribeAndTeiEncodeBatch(batch));
    requests[0].resolve({ text: '', error: { code: 500, message: 'Provider error' } });
    await runs[0];
    await fixture.whenStable();
    expect(component.batchResults.results()[0].status).toBe('error');
    expect(component.batchResults.results()[1].status).toBe('generating');
    expect(component.generating()).toBe(true);
    expect(component.generatingAll()).toBe(false);
    expect(batchButton(0, 'Regenerate').getAttribute('aria-disabled')).not.toBe('true');

    snackDismissals.at(-1)!.next();
    expect(snackBar.open.mock.lastCall?.[0]).toBe('Regenerating 1 TEI batch');
    requests[1].resolve({ text: '<body><p>Second regenerated batch</p></body>' });
    await runs[1];
    await fixture.whenStable();
    expect(component.batchResults.results().map(batch => batch.status)).toEqual(['error', 'success']);
    expect(component.generating()).toBe(false);
  });

  it('keeps generation busy until the remaining manual batch upload cleanup settles', async () => {
    const batches = await showCompletedBatches();
    imageList.imageList[0].filesApiId = 'uploaded-first-batch';
    const requests = [deferred<AiResult>(), deferred<AiResult>()];
    const cleanup = deferred<void>();
    for (const request of requests) ai.describeImagesFilesApi.mockReturnValueOnce(request.promise);
    ai.deleteUploadedFile.mockReturnValueOnce(cleanup.promise);
    const runs = batches.map(batch => component.transcribeAndTeiEncodeBatch(batch));

    requests[0].resolve({ text: '<body><p>First regenerated batch</p></body>' });
    await vi.waitFor(() => expect(ai.deleteUploadedFile).toHaveBeenCalledOnce());
    requests[1].resolve({ text: '<body><p>Second regenerated batch</p></body>' });
    await runs[1];
    await fixture.whenStable();
    expect(component.generating()).toBe(true);
    expect(component.generatingAll()).toBe(false);
    expect(component.batchResults.results().map(batch => batch.status)).toEqual(['generating', 'success']);
    expect(buttonWithText('Generate TEI transcriptions').disabled).toBe(true);

    cleanup.resolve();
    await runs[0];
    await fixture.whenStable();
    expect(component.generating()).toBe(false);
    expect(component.batchResults.results().map(batch => batch.status)).toEqual(['success', 'success']);
    expect(buttonWithText('Generate TEI transcriptions').disabled).toBe(false);
  });
});
