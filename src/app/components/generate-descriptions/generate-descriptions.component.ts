import {
  Component, DestroyRef, ElementRef, OnInit,
  afterRenderEffect, computed, effect, inject, linkedSignal, signal, viewChild, viewChildren
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AsyncPipe, NgTemplateOutlet } from '@angular/common';
import { ClipboardModule } from '@angular/cdk/clipboard';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginator, MatPaginatorModule,
         PageEvent
        } from '@angular/material/paginator';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSliderModule } from '@angular/material/slider';
import { MatSnackBar, MatSnackBarRef,
         TextOnlySnackBar
        } from '@angular/material/snack-bar';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';

import Prism from '../../utils/prism';
import { BatchPlanComponent } from '../batch-plan/batch-plan.component';
import { BatchResultsComponent } from '../batch-results/batch-results.component';
import { ConfirmActionDialogComponent } from '../confirm-action-dialog/confirm-action-dialog.component';
import { EditDescriptionDialogComponent } from '../edit-description-dialog/edit-description-dialog.component';
import { ExportDialogComponent } from '../export-dialog/export-dialog.component';
import { TranslateDescriptionDialogComponent } from '../translate-description-dialog/translate-description-dialog.component';
import { CharacterCountPipe } from '../../pipes/character-count.pipe';
import { AiService } from '../../services/ai.service';
import { BatchResultsService } from '../../services/batch-results.service';
import { CostService } from '../../services/cost.service';
import { ExportService } from '../../services/export.service';
import { ImageListService } from '../../services/image-list.service';
import { PromptService } from '../../services/prompt.service';
import { SettingsService } from '../../services/settings.service';
import { BatchResult } from '../../types/batch-result.types';
import { DescriptionData } from '../../types/description-data.types';
import { ImageData } from '../../types/image-data.types';
import { AiResult, AiUsage } from '../../types/ai.types';
import { RequestSettings } from '../../types/settings.types';
import { LanguageCode } from '../../../assets/config/prompts';

export const MAX_PARALLEL_PROCESSING = 10;

type GenerationOutcome = 'success' | 'error' | 'cancelled';
type BulkRun = {
  controller: AbortController;
  batched: boolean;
  error?: string;
};

@Component({
  selector: 'generate-descriptions',
  imports: [
    AsyncPipe,
    NgTemplateOutlet,
    ClipboardModule,
    MatButtonModule,
    MatIconModule,
    MatPaginator,
    MatPaginatorModule,
    MatProgressSpinnerModule,
    MatSliderModule,
    MatTableModule,
    MatTooltipModule,
    BatchResultsComponent,
    CharacterCountPipe,
    BatchPlanComponent
  ],
  templateUrl: './generate-descriptions.component.html',
  styleUrl: './generate-descriptions.component.scss'
})
export class GenerateDescriptionsComponent implements OnInit {
  private destroyRef = inject(DestroyRef);
  private readonly dialog = inject(MatDialog);
  readonly costService = inject(CostService);
  private readonly exportService = inject(ExportService);
  public readonly imageListService = inject(ImageListService);
  private readonly aiService = inject(AiService);
  readonly batchResults = inject(BatchResultsService);
  private readonly promptService = inject(PromptService);
  readonly settings = inject(SettingsService);
  private readonly snackBar = inject(MatSnackBar);

  readonly paginator = viewChild(MatPaginator);
  readonly teiCodeEls = viewChildren<ElementRef<HTMLElement>>('teiCodeEl');

  currentPaginatorSize: number = 10;
  matTableDataSource = new MatTableDataSource<ImageData>([]);
  displayedColumns: string[] = ['imagePreview', 'description', 'actions'];
  readonly exporting = signal(false);
  readonly generating = signal(false);
  readonly generatingAll = signal(false);
  private readonly imageCount = signal(0);
  readonly parallelProcessingMax = computed(() => {
    const imageCount = this.imageCount();
    const jobCount = this.settings.selectedTaskType() === 'transcriptionBatchTei'
      ? Math.ceil(imageCount / (this.settings.batchSize() || 10))
      : imageCount;
    return Math.max(1, Math.min(MAX_PARALLEL_PROCESSING, jobCount));
  });
  readonly parallelProcessing = linkedSignal<number, number>({
    source: this.parallelProcessingMax,
    computation: (maximum, previous) => Math.min(previous?.value ?? 1, maximum)
  });
  readonly parallelProcessingTooltip = computed(() => {
    switch (this.settings.selectedTaskType()) {
      case 'altText':
        return 'Maximum number of images to generate alt text for at once. Choose 1 to process one image at a time.';
      case 'transcription':
        return this.settings.teiEncode()
          ? 'Maximum number of images to transcribe and encode as TEI at once.'
          : 'Maximum number of images to transcribe at once. Choose 1 to transcribe one image at a time.';
      case 'transcriptionBatchTei':
        return 'Maximum number of TEI transcription batches to process at once. Each batch counts as one, regardless of how many images it contains.';
    }
  });
  readonly teiEncoding = signal<ReadonlySet<ImageData>>(new Set());

  private progressSnackRef: MatSnackBarRef<TextOnlySnackBar> | null = null;
  private errorSnackRef: MatSnackBarRef<TextOnlySnackBar> | null = null;
  private progressStopSub?: { unsubscribe(): void };
  private lastProgressMessage: string | null = null;

  /**
   * Tracks code blocks that need syntax highlighting refreshed by Prism.js.
   */
  private readonly needsHighlight = signal<Set<string>>(new Set());

  private bulkRun: BulkRun | null = null;

  /** AbortControllers for in-flight batch requests (keyed by batchId). */
  private readonly abortByBatchId = new Map<string, AbortController>();

  /**
   * Tracks batchIds the user has cancelled.
   * Used to prevent overwriting a cancelled status with success/error
   * when an in-flight request resolves after cancellation.
   */
  private readonly cancelledBatchIds = new Set<string>();

  constructor() {
    effect(() => {
      this.matTableDataSource.paginator = this.paginator() ?? null;
    });

    afterRenderEffect(() => {
      // Run Prism and highlighting code blocks only when there
      // are code nodes in DOM and some of them have been marked
      // as needing highlighting
      const need = this.needsHighlight();
      if (need.size === 0) return;

      const pending = new Set(need);
      for (const elRef of this.teiCodeEls()) {
        const el = elRef.nativeElement;
        const key = `${el.getAttribute('data-image-id')}:${el.getAttribute('data-desc-idx')}`;
        if (need.has(key)) {
          Prism.highlightElement(el);
          pending.delete(key);
        }
      }

      // Keep requests whose code is still hidden by a generating spinner.
      if (pending.size !== need.size) {
        this.needsHighlight.set(pending);
      }
    });
  }

  ngOnInit(): void {
    // Subscribe to the image list in the service to update the data source
    // for the Material table.
    this.imageListService.imageList$.pipe(
      takeUntilDestroyed(this.destroyRef)
    ).subscribe(
      (imageList: ImageData[]) => {
        this.imageCount.set(imageList.length);
        this.matTableDataSource.data = imageList;
        // Discard requests for descriptions removed before their code rendered.
        this.needsHighlight.update(pending => {
          const remaining = new Set([...pending].filter(key => {
            const [imageId, descIdx] = key.split(':').map(Number);
            return imageList.find(image => image.id === imageId)?.descriptions[descIdx]?.teiEncoded;
          }));
          return remaining.size === pending.size ? pending : remaining;
        });
      }
    );
  }

  /**
   * Run the selected generation task with the images, settings, and prompts captured at launch.
   * Keep generation busy through worker cleanup, then show the first error if one occurred.
   */
  async generateAll() {
    if (this.generating() || this.generatingAll()) return;
    const settings = this.settings.getSettings();
    const images = [...this.imageListService.imageList];
    const run: BulkRun = {
      controller: new AbortController(),
      batched: settings.taskType === 'transcriptionBatchTei'
    };
    const signal = run.controller.signal;
    const promptTemplate = this.constructPromptTemplate();
    this.bulkRun = run;
    this.generatingAll.set(true);
    this.setGlobalGenerating(true);
    this.dismissErrorSnack();

    try {
      if (run.batched) {
        await this.generateBatches(images, settings, promptTemplate, signal);
      } else if (settings.taskType === 'transcription' && settings.teiEncode) {
        const teiTemplate = this.getTeiEncodePromptTemplate();
        await this.processAll(images, 'image', signal, (image, index) =>
          this.transcribeAndTeiEncode(
            image, settings, promptTemplate, teiTemplate, images.length > 1 ? index + 1 : undefined, signal
          )
        );
      } else {
        await this.processAll(images, 'image', signal, image =>
          this.generateImageDescription(image, settings, promptTemplate)
        );
      }
    } finally {
      this.bulkRun = null;
      this.closeProgressSnack();
      this.generatingAll.set(false);
      this.setGlobalGenerating(false);
      if (run.error) this.showAPIErrorMessage(run.error);
    }
  }

  /**
   * Give each worker the next item in input order after its current job and cleanup settle.
   * A limit of one starts a single worker and processes the queue sequentially.
   *
   * Stop prevents workers from taking new items. An image error also stops dispatch,
   * while a batch error lets the remaining batches continue. The snackbar's processed
   * count includes successful, failed, and cancelled jobs that workers have finished.
   */
  private async processAll<T>(
    items: T[],
    kind: 'image' | 'batch',
    signal: AbortSignal,
    process: (item: T, index: number) => Promise<GenerationOutcome>
  ): Promise<void> {
    let next = 0;
    let active = 0;
    let processed = 0;
    let failed = 0;
    let cancelled = 0;
    let progressQueued = false;
    const noun = items.length === 1 ? kind : kind === 'image' ? 'images' : 'batches';

    const updateProgress = () => {
      if (progressQueued) return;
      progressQueued = true;
      queueMicrotask(() => {
        progressQueued = false;
        if (!active || signal.aborted) return;
        const parts = [`${processed}/${items.length} ${noun} processed`, `${active} active`];
        if (failed) parts.push(`${failed} failed`);
        if (cancelled) parts.push(`${cancelled} cancelled`);
        this.openProgressSnack(parts.join(', '));
      });
    };

    const worker = async () => {
      while (!signal.aborted && next < items.length && (kind === 'batch' || !this.bulkRun?.error)) {
        const index = next++;
        active++;
        updateProgress();
        let outcome: GenerationOutcome;
        try {
          outcome = await process(items[index], index);
        } catch (error) {
          console.error(error);
          this.showAPIErrorMessage('Generation failed. See the browser console for details.');
          outcome = 'error';
        }
        if (outcome === 'error') failed++;
        if (outcome === 'cancelled') cancelled++;
        processed++;
        active--;
        updateProgress();
      }
    };

    const workerCount = Math.min(this.parallelProcessing(), items.length);
    await Promise.all(Array.from({ length: workerCount }, worker));
  }

  /** Generate one image from its row using the same per-image work as a bulk run. */
  async generate(imageObj: ImageData) {
    if (this.generating()) return;
    const settings = this.settings.getSettings();
    const promptTemplate = this.constructPromptTemplate();
    this.setGlobalGenerating(true);
    try {
      if (settings.taskType === 'transcription' && settings.teiEncode) {
        const images = this.imageListService.imageList;
        const index = images.indexOf(imageObj);
        const noteIdGroupIndex = images.length > 1 && index >= 0 ? index + 1 : undefined;
        await this.transcribeAndTeiEncode(
          imageObj, settings, promptTemplate, this.getTeiEncodePromptTemplate(), noteIdGroupIndex
        );
      } else {
        await this.generateImageDescription(imageObj, settings, promptTemplate);
      }
    } finally {
      this.setGlobalGenerating(false);
    }
  }

  /**
   * Generate a description or plain transcription in one inline request.
   * Append a successful result and clear the row's spinner when the request settles.
   */
  private async generateImageDescription(
    imageObj: ImageData, settings: RequestSettings, promptTemplate: string
  ): Promise<GenerationOutcome> {
    this.setImageGenerating(imageObj, true);
    try {
      const prompt = this.constructPrompt(promptTemplate, imageObj, settings);
      const res = await this.runAiTask(settings, () =>
        this.aiService.describeImage(settings, prompt, imageObj.base64Image)
      );
      if (!res) return 'error';
      const desc = this.buildDescription(settings, res.text, res.usage, res.cost, settings.language, false);
      this.commitDescription(imageObj, desc);
      return 'success';
    } finally {
      this.setImageGenerating(imageObj, false);
    }
  }

  /**
   * Transcribe one image and use the normalised transcription in the TEI encoding prompt.
   * Both passes send the image. Files API models reuse the upload and delete it in cleanup.
   * Other models send the image inline in each pass.
   *
   * Publish the TEI result only after both passes succeed, with the combined token usage
   * and cost. Track the phase on this row so other images can show their own progress.
   * During a bulk run, Stop aborts Files API work and prevents a pending encoding pass
   * from starting. An inline encoding request already sent can finish.
   */
  private async transcribeAndTeiEncode(
    imageObj: ImageData,
    settings: RequestSettings,
    transcriptionTemplate: string,
    teiTemplate: string,
    noteIdGroupIndex: number | undefined,
    signal?: AbortSignal
  ): Promise<GenerationOutcome> {
    const useFilesApi = !!settings.model.supportsFilesApi;
    const runPass = (prompt: string) => useFilesApi
      ? this.runAiTask(settings, () => this.aiService.describeImagesFilesApi(settings, prompt, [imageObj], { signal }), signal)
      : this.runAiTask(settings, () => this.aiService.describeImage(settings, prompt, imageObj.base64Image));

    this.setImageGenerating(imageObj, true);
    try {
      const transcription = await runPass(this.constructPrompt(transcriptionTemplate, imageObj, settings));
      if (signal?.aborted) return 'cancelled';
      if (!transcription) return 'error';

      this.teiEncoding.update(images => new Set(images).add(imageObj));
      const transcriptionText = this.exportService.normaliseCharacters(transcription.text, false, settings);
      const encoding = await runPass(this.getTeiEncodePromptForTranscription(teiTemplate, transcriptionText));
      if (!encoding) return signal?.aborted ? 'cancelled' : 'error';

      const usage = {
        inputTokens: (transcription.usage?.inputTokens ?? 0) + (encoding.usage?.inputTokens ?? 0),
        outputTokens: (transcription.usage?.outputTokens ?? 0) + (encoding.usage?.outputTokens ?? 0)
      };
      const desc = this.buildDescription(
        settings, encoding.text, usage, transcription.cost + encoding.cost, settings.language, true, noteIdGroupIndex
      );
      this.commitDescription(imageObj, desc);
      return 'success';
    } finally {
      try {
        if (useFilesApi) await this.aiService.deleteUploadedFile(imageObj);
      } finally {
        this.setImageGenerating(imageObj, false);
        if (this.teiEncoding().has(imageObj)) {
          const images = new Set(this.teiEncoding());
          images.delete(imageObj);
          this.teiEncoding.set(images);
        }
      }
    }
  }

  /**
   * Split the images into TEI batches and register pending results in input order.
   * Each job sends one multi-image request, and its result keeps the same position
   * in the list and export even if batches finish out of order.
   */
  private async generateBatches(images: ImageData[], settings: RequestSettings, prompt: string, signal: AbortSignal) {
    this.batchResults.clear();
    this.cancelledBatchIds.clear();

    const imageBatches = this.chunkArray(images, settings.batchSize || 10);
    const batches = imageBatches.map((batchImages, index) => {
      const batch: BatchResult = {
        id: globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${index}-${Math.random().toString(16).slice(2)}`,
        createdAt: new Date().toISOString(),
        taskType: 'transcriptionBatchTei',
        status: 'pending',
        imageIds: batchImages.map(image => image.id),
        imageNames: batchImages.map(image => image.filename),
        modelId: settings.model.id,
        batchIndex: index + 1,
        batchCount: imageBatches.length,
        batchSize: batchImages.length
      };
      this.batchResults.add(batch);
      return { batch, images: batchImages };
    });

    await this.processAll(batches, 'batch', signal, ({ batch, images }) =>
      this.generateBatch(batch, images, settings, prompt)
    );
  }

  /**
   * Regenerate an existing batch with the current settings and its original images.
   * Other manual batch requests may overlap. Each batch can have one active request,
   * and manual regeneration is disabled while a bulk run is active.
   */
  async transcribeAndTeiEncodeBatch(batch: BatchResult) {
    if (this.generatingAll() || this.abortByBatchId.has(batch.id)) return;
    const images = this.imageListService.imageList.filter(img => batch.imageIds.includes(img.id));
    if (images.length !== batch.batchSize) {
      console.error('Batch size does not correspond to number of images in batch.');
      return;
    }

    const settings = this.settings.getSettings();
    const prompt = this.constructPromptTemplate();
    this.cancelledBatchIds.delete(batch.id);
    await this.generateBatch(batch, images, settings, prompt);
  }

  /**
   * Generate and record a single TEI batch. Regeneration adds new token usage and cost
   * to the previous totals. A cancelled batch keeps its status if a response arrives late.
   * Keep the abort controller registered until the request and upload cleanup settle.
   */
  private async generateBatch(
    batch: BatchResult, images: ImageData[], settings: RequestSettings, prompt: string
  ): Promise<GenerationOutcome> {
    if (this.cancelledBatchIds.has(batch.id)) return 'cancelled';

    const batches = this.batchResults.results();
    const batchIndex = batch.batchIndex ?? batches.findIndex(result => result.id === batch.id) + 1;
    const noteIdGroupIndex = (batch.batchCount ?? batches.length) > 1 && batchIndex > 0 ? batchIndex : undefined;
    const ctrl = new AbortController();
    const manual = !this.generatingAll();
    this.abortByBatchId.set(batch.id, ctrl);
    for (const image of images) this.setImageGenerating(image, true);
    this.batchResults.update(batch.id, { status: 'generating', modelId: settings.model.id });
    if (manual) this.updateBatchRegenerationProgress();

    try {
      const res = await this.runAiTaskBatchImages(settings, prompt, images, ctrl.signal);
      if (ctrl.signal.aborted) return 'cancelled';

      if (!res) {
        this.batchResults.update(batch.id, { status: 'error', error: 'Batch request failed.' });
        return 'error';
      }

      this.batchResults.update(batch.id, {
        status: 'success',
        updatedAt: new Date().toISOString(),
        teiBody: this.exportService.normaliseCharacters(res.text, true, settings, noteIdGroupIndex),
        inputTokens: (batch.inputTokens ?? 0) + (res.usage?.inputTokens ?? 0),
        outputTokens: (batch.outputTokens ?? 0) + (res.usage?.outputTokens ?? 0),
        cost: (batch.cost ?? 0) + res.cost
      });
      return 'success';
    } finally {
      this.abortByBatchId.delete(batch.id);
      for (const image of images) this.setImageGenerating(image, false);
      if (manual) this.updateBatchRegenerationProgress();
    }
  }

  private async generateDescriptionTranslation(imageObj: ImageData, prompt: string, targetLanguageCode: LanguageCode) {
    if (this.generatingAll()) return;
    this.setGlobalGenerating(true);
    this.setImageGenerating(imageObj, true);

    const settings: RequestSettings = this.settings.getSettings();

    const res = await this.runAiTask(settings, () => this.aiService.responsesTextTask(settings, prompt));
    if (res) {
      const desc = this.buildDescription(settings, res.text, res.usage, res.cost, targetLanguageCode, false);
      this.commitDescription(imageObj, desc);
    }

    this.setGlobalGenerating(false);
    this.setImageGenerating(imageObj, false);
  }

  /**
   * Mark one pending or active batch as cancelled and clear its row spinners immediately.
   * Abort its request if it has started. The request owns upload cleanup, and other
   * batches can continue independently.
   */
  cancelBatch(batchId: string): void {
    const batch = this.batchResults.results().find(r => r.id === batchId);
    if (!batch || (batch.status !== 'generating' && batch.status !== 'pending')) return;
    this.cancelledBatchIds.add(batchId);

    // Update UI state immediately
    this.batchResults.update(batchId, {
      status: 'cancelled',
      updatedAt: new Date().toISOString(),
      error: 'Cancelled by user.',
    });

    // The request owns upload cleanup, including when it is aborted.
    this.abortByBatchId.get(batchId)?.abort();

    const imgs = this.imageListService.imageList.filter(img =>
      batch.imageIds.includes(img.id)
    );

    // Clear image "generating" flags immediately for a responsive UX
    for (const img of imgs) {
      this.setImageGenerating(img, false);
    }

    if (!this.generatingAll()) {
      this.updateBatchRegenerationProgress();
    }
  }

  removeImage(imageObj: ImageData): void {
    const dialogRef = this.dialog.open(ConfirmActionDialogComponent, {
      data: {
        title: 'Remove image?',
        body: 'This action cannot be undone.',
        cancelLabel: 'Cancel',
        confirmLabel: 'Remove'
      },
    });

    dialogRef.afterClosed().subscribe((remove: boolean) => {
      if (remove) {
        this.aiService.deleteUploadedFile(imageObj).finally(() => {
          this.imageListService.removeImage(imageObj);
        });
      }
    });
  }

  removeAllImages(): void {
    const dialogRef = this.dialog.open(ConfirmActionDialogComponent, {
      data: {
        title: 'Remove all images?',
        body: 'This action cannot be undone.',
        cancelLabel: 'Cancel',
        confirmLabel: 'Remove'
      },
    });

    dialogRef.afterClosed().subscribe((remove: boolean) => {
      if (remove) {
        Promise.allSettled(this.imageListService.imageList.map(img => this.aiService.deleteUploadedFile(img)))
          .finally(() => {
            this.imageListService.updateImageList([]);
            this.batchResults.clear();
          });
      }
    });
  }

  previousDescription(imageObj: ImageData): void {
    if (imageObj.activeDescriptionIndex > 0) {
      const idx = imageObj.activeDescriptionIndex - 1;
      imageObj.activeDescriptionIndex = idx;
      this.imageListService.publishImageList();

      if (imageObj.descriptions[idx]?.teiEncoded) {
        this.markNeedsHighlight(imageObj.id, idx);
      }
    }
  }

  nextDescription(imageObj: ImageData): void {
    if (imageObj.activeDescriptionIndex < imageObj.descriptions.length - 1) {
      const idx = imageObj.activeDescriptionIndex + 1;
      imageObj.activeDescriptionIndex = idx;
      this.imageListService.publishImageList();

      if (imageObj.descriptions[idx]?.teiEncoded) {
        this.markNeedsHighlight(imageObj.id, idx);
      }
    }
  }

  deleteDescription(imageObj: ImageData): void {
    const dialogRef = this.dialog.open(ConfirmActionDialogComponent, {
      data: {
        title: `Delete this ${this.settings.taskNouns().singular}?`,
        body: 'This action cannot be undone.',
        cancelLabel: 'Cancel',
        confirmLabel: 'Delete'
      },
    });

    dialogRef.afterClosed().subscribe((remove: boolean) => {
      if (remove) {
        this.imageListService.deleteActiveDescription(imageObj);
        const idx = imageObj.activeDescriptionIndex;
        if (imageObj.descriptions[idx]?.teiEncoded) {
          this.markNeedsHighlight(imageObj.id, idx);
        }
      }
    });
  }

  editDescription(imageObj: ImageData): void {
    const dialogRef = this.dialog.open(EditDescriptionDialogComponent, {
      data: { imageObj },
      panelClass: 'editDescriptionDialog'
    });

    dialogRef.afterClosed().subscribe((edited: string | null | undefined) => {
      if (edited != null) {
        const idx = imageObj.activeDescriptionIndex;
        const activeDesc = imageObj.descriptions[idx];
        activeDesc.description = edited;
        this.imageListService.publishImageList();

        if (activeDesc.teiEncoded) {
          this.markNeedsHighlight(imageObj.id, idx);
        }
      }
    });
  }

  translateDescription(imageObj: ImageData): void {
    const dialogRef = this.dialog.open(TranslateDescriptionDialogComponent, {
      data: imageObj,
      panelClass: 'translateDescriptionDialog'
    });

    dialogRef.afterClosed().subscribe((targetLanguageCode: LanguageCode) => {
      if (targetLanguageCode) {
        // Find the selected language prompt
        const taskConfig = this.settings.selectedTaskConfig();
        const basePrompt = taskConfig.helpers?.translatePrompt?.[targetLanguageCode] ?? '';

        if (!basePrompt) {
          console.error('Unable to find translate prompt for language ', targetLanguageCode);
        }

        // Construct the translate prompt
        let tPrompt = basePrompt.replace(
          '{{ORIG_LANG_CODE}}',
          imageObj.descriptions[imageObj.activeDescriptionIndex].language ?? 'unknown'
        );
        tPrompt += '\n\n' + imageObj.descriptions[imageObj.activeDescriptionIndex].description;

        this.generateDescriptionTranslation(imageObj, tPrompt, targetLanguageCode);
      }
    });
  }

  export(teiTranscriptions = false): void {
    const dialogRef = this.dialog.open(ExportDialogComponent, {
      data: { teiTranscriptions },
      minWidth: '500px'
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result?.value && result?.selectedExportFormat) {
        this.exporting.set(true);
        this.exportService.exportImageListToFile(
          result?.selectedExportFormat,
          result?.filename
        );
        this.exporting.set(false);
      }
    });
  }

  exportTeiTranscriptions(): void {
    this.export(true);
  }

  /**
   * When the page changes in the table paginator, scroll window to top of table.
   */
  onPageChange(event: PageEvent): void {
    if (event.pageSize !== this.currentPaginatorSize) {
      this.currentPaginatorSize = event.pageSize;
    } else {
      this.scrollToTableTop();
    }
  }

  private scrollToTableTop(): void {
    // Timeout necessary for the table data to be updated before scrolling window.
    setTimeout(() => {
      const tableElement = document.querySelector('#generate-step-title');
      if (tableElement) {
        const y = Math.floor(
          tableElement.getBoundingClientRect().top
        );
        window.scrollBy({top: y, behavior: 'smooth'});
      }
    }, 500);
  }

  private constructPromptTemplate(): string {
    const taskConfig = this.settings.selectedTaskConfig();
    const promptVariant = this.settings.selectedVariant();

    let promptTemplate = taskConfig.taskType === 'transcriptionBatchTei'
      ? this.promptService.getPrompt(taskConfig.taskType, promptVariant.id)
      : promptVariant.prompt;
    if (taskConfig.taskType === 'altText' && this.settings.includeFilename() && promptVariant.languageCode) {
      const filenamePrompt = taskConfig.helpers?.filenamePrompt?.[promptVariant.languageCode] ?? '';
      promptTemplate = promptTemplate + '\n\n' + filenamePrompt;
    }

    return promptTemplate;
  }

  private constructPrompt(promptTemplate: string, imageObj: ImageData, settings: RequestSettings): string {
    let prompt: string = promptTemplate.replaceAll(
      '{{DESC_LENGTH}}',
      String(settings.descriptionLength)
    );
    if (settings.includeFilename && prompt) {
      prompt = prompt.replaceAll('{{FILENAME}}', imageObj.filename);
    }
    return prompt;
  }

  private openProgressSnack(message: string) {
    // Always remember the latest message so we can resume after error.
    this.lastProgressMessage = message;

    // If an error snackbar is currently open, do NOT open/replace progress.
    if (this.errorSnackRef) {
      return;
    }

    this.progressStopSub?.unsubscribe();
    this.progressStopSub = undefined;

    this.progressSnackRef?.dismiss();
    this.progressSnackRef = this.snackBar.open(message, 'Stop');

    this.progressStopSub = this.progressSnackRef.onAction().subscribe(() => {
      this.stopFromProgressSnack();
    });
  }

  private updateBatchRegenerationProgress(): void {
    // Stay busy until cancelled requests and their upload cleanup have settled too.
    this.setGlobalGenerating(this.abortByBatchId.size > 0);
    const runningCount = [...this.abortByBatchId.values()].filter(ctrl => !ctrl.signal.aborted).length;
    if (runningCount > 0) {
      this.openProgressSnack(`Regenerating ${runningCount} TEI ${runningCount === 1 ? 'batch' : 'batches'}`);
    } else {
      this.closeProgressSnack();
    }
  }

  private closeProgressSnack() {
    this.progressStopSub?.unsubscribe();
    this.progressStopSub = undefined;
    this.progressSnackRef?.dismiss();
    this.progressSnackRef = null;
    this.lastProgressMessage = null;
  }

  private showAPIErrorMessage(message: string): void {
    if (this.bulkRun) {
      // Keep the Stop action available while other jobs are still active.
      this.bulkRun.error ??= message;
      return;
    }

    // Opening this snackbar will dismiss any existing snackbar (progress)
    // so we should tear down the progress subscription first.
    this.progressStopSub?.unsubscribe();
    this.progressStopSub = undefined;
    this.progressSnackRef?.dismiss();
    this.progressSnackRef = null;

    this.dismissErrorSnack();

    const ref = this.snackBar.open(message, 'Dismiss', {
      duration: undefined,
      panelClass: 'snackbar-error'
    });

    this.errorSnackRef = ref;

    ref.onAction().pipe(takeUntilDestroyed(this.destroyRef)).subscribe(
      () => ref.dismiss()
    );

    // If we're still generating, re-open the progress snackbar after the error
    // is dismissed.
    ref.afterDismissed().pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      if (this.errorSnackRef !== ref) return;
      this.errorSnackRef = null;

      if (this.generating() && this.lastProgressMessage) {
        this.openProgressSnack(this.lastProgressMessage);
      } else {
        this.closeProgressSnack();
      }
    });
  }

  private dismissErrorSnack(): void {
    const ref = this.errorSnackRef;
    this.errorSnackRef = null;
    ref?.dismiss();
  }

  private getTeiEncodePromptTemplate(): string {
    const taskConfig = this.settings.selectedTaskConfig();
    return taskConfig.helpers?.teiEncodePrompt ?? '';
  }

  private getTeiEncodePromptForTranscription(promptTemplate: string, transcription: string): string {
    return promptTemplate.replaceAll(
      '{{AI_TRANSCRIPTION}}',
      transcription
    );
  }

  private setGlobalGenerating(isGenerating: boolean) {
    this.generating.set(isGenerating);
  }

  private setImageGenerating(imageObj: ImageData, isGenerating: boolean) {
    if (imageObj.generating === isGenerating) return;
    imageObj.generating = isGenerating;
    this.imageListService.publishImageList();
  }

  /**
   * Run a provider request and record usage and cost for its result.
   * Return null after a provider failure or cancellation. Report failures through
   * the error snackbar and suppress errors from an aborted request.
   */
  private async runAiTask(
    settings: RequestSettings, request: () => Promise<AiResult>, signal?: AbortSignal
  ): Promise<{ text: string; usage?: AiUsage; cost: number } | null> {
    try {
      if (signal?.aborted) return null;
      const result = await request();
      if (signal?.aborted) return null;

      const text = result?.text ?? '';
      if (!text && result?.error) {
        this.showAPIErrorMessage(`Error from the ${settings.model.provider} API: ${result.error.message}`);
        return null;
      }

      const cost = this.costService.updateCostFromResponse(settings.model, result?.usage);
      return { text, usage: result?.usage, cost };
    } catch (error) {
      if (!signal?.aborted) {
        console.error(error);
        this.showAPIErrorMessage(
          `An unknown error occurred while communicating with the ${settings.model.provider} API: ${error}`
        );
      }
      return null;
    }
  }

  /**
   * Run a multi-image Files API request and await best-effort upload cleanup.
   * On abort, ask the provider to look up uploads that may still be in flight without
   * a file ID on the image.
   */
  private runAiTaskBatchImages(
    settings: RequestSettings, prompt: string, images: ImageData[], signal: AbortSignal
  ) {
    return this.runAiTask(settings, async () => {
      try {
        return await this.aiService.describeImagesFilesApi(settings, prompt, images, { signal });
      } finally {
        // On abort, the provider may still be tracking an upload without a file ID.
        await Promise.allSettled(images
          .filter(image => signal.aborted || image.filesApiId)
          .map(image => this.aiService.deleteUploadedFile(image)));
      }
    }, signal);
  }

  private buildDescription(
    settings: RequestSettings,
    text: string,
    usage: AiUsage | undefined,
    cost: number,
    language?: LanguageCode,
    teiEncoded?: boolean,
    noteIdGroupIndex?: number
  ): DescriptionData {
    return {
      description: this.exportService.normaliseCharacters(
        text, teiEncoded, settings, noteIdGroupIndex
      ),
      language,
      model: settings.model?.id ?? '',
      inputTokens: usage?.inputTokens ?? 0,
      outputTokens: usage?.outputTokens ?? 0,
      cost,
      teiEncoded
    };
  }

  private commitDescription(imageObj: ImageData, desc: DescriptionData) {
    imageObj.descriptions.push(desc);
    const idx = imageObj.descriptions.length - 1;
    imageObj.activeDescriptionIndex = idx;
    this.imageListService.publishImageList();

    if (desc.teiEncoded) {
      this.markNeedsHighlight(imageObj.id, idx);
    }
  }

  private chunkArray<T>(arr: T[], chunkSize: number): T[][] {
    const out: T[][] = [];
    for (let i = 0; i < arr.length; i += chunkSize) {
      out.push(arr.slice(i, i + chunkSize));
    }
    return out;
  }

  private markNeedsHighlight(imageId: number, descIdx: number): void {
    const image = this.imageListService.imageList.find(image => image.id === imageId);
    if (!image?.descriptions[descIdx]?.teiEncoded) return;
    this.needsHighlight.update(prev => {
      const next = new Set(prev);
      next.add(`${imageId}:${descIdx}`);
      return next;
    });
  }

  /**
   * Stop taking queued items, abort active Files API requests, and mark pending and
   * active batches as cancelled. Inline requests already sent may finish.
   * Generation stays busy until active requests and their cleanup settle.
   */
  private stopFromProgressSnack(): void {
    const run = this.bulkRun;
    if (run) {
      run.controller.abort();
      this.closeProgressSnack();
    }

    if (run?.batched || (!run && this.abortByBatchId.size > 0)) {
      for (const batch of this.batchResults.results()) {
        this.cancelBatch(batch.id);
      }
    }
  }

}
