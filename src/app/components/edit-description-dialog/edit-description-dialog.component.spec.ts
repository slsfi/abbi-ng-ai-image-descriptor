import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

import { EditDescriptionDialogComponent, EditDescriptionDialogData } from './edit-description-dialog.component';
import { ImageListService } from '../../services/image-list.service';
import { ImageData } from '../../types/image-data.types';

describe('EditDescriptionDialogComponent', () => {
  let fixture: ComponentFixture<EditDescriptionDialogComponent>;
  let image: ImageData;
  let close: ReturnType<typeof vi.fn>;

  function button(label: string): HTMLButtonElement {
    return Array.from(fixture.nativeElement.querySelectorAll('button') as NodeListOf<HTMLButtonElement>)
      .find(button => button.textContent?.trim() === label)!;
  }

  async function render(): Promise<void> {
    fixture = TestBed.createComponent(EditDescriptionDialogComponent);
    await fixture.whenStable();
  }

  function expectTransform(img: HTMLImageElement, transform: string): void {
    // Compare CSSOM serialization, which can omit a zero Y translation.
    const style = document.createElement('div').style;
    style.transform = transform;
    expect(img.style.transform).toBe(style.transform);
  }

  function dragImage(viewport: HTMLElement, clientX: number, clientY: number): void {
    // jsdom recognizes pointer ID 1 as its mouse for pointer capture.
    const pointer = { bubbles: true, pointerId: 1, pointerType: 'mouse', isPrimary: true };
    viewport.dispatchEvent(new PointerEvent('pointerdown', { ...pointer, buttons: 1 }));
    viewport.dispatchEvent(new PointerEvent('pointermove', { ...pointer, button: -1, buttons: 1, clientX, clientY }));
    viewport.dispatchEvent(new PointerEvent('pointerup', { ...pointer, clientX, clientY }));
  }

  beforeEach(async () => {
    close = vi.fn();
    image = {
      id: 0, filename: 'image.png', uploadKey: 'test-upload',
      base64Image: 'data:image/png;base64,AAAA', width: 200, height: 100,
      activeDescriptionIndex: 0, generating: false,
      descriptions: [{
        description: 'Test description', teiEncoded: false,
        model: 'gpt-6.1-terra', inputTokens: 0, outputTokens: 0, cost: 0
      }]
    };
    await TestBed.configureTestingModule({
      imports: [EditDescriptionDialogComponent],
      providers: [
        provideZonelessChangeDetection(),
        { provide: MAT_DIALOG_DATA, useValue: { imageObj: image } },
        { provide: MatDialogRef, useValue: { close } }
      ]
    }).compileComponents();
  });

  afterEach(() => vi.restoreAllMocks());

  it('should create', async () => {
    await render();
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('returns text edited through ngModel without mutating the original description', async () => {
    await render();
    const textarea: HTMLTextAreaElement = fixture.nativeElement.querySelector('textarea');
    textarea.value = 'Edited description';
    textarea.dispatchEvent(new Event('input', { bubbles: true }));
    await fixture.whenStable();
    button('Save').click();

    expect(close).toHaveBeenCalledWith('Edited description');
    expect(image.descriptions[0].description).toBe('Test description');
  });

  it('renders and highlights edited TEI when preview is toggled, then restores the editor', async () => {
    image.descriptions[0].teiEncoded = true;
    await render();
    const markup = '<body><p>Edited transcription</p></body>';
    const textarea: HTMLTextAreaElement = fixture.nativeElement.querySelector('textarea');
    textarea.value = markup;
    textarea.dispatchEvent(new Event('input', { bubbles: true }));
    await fixture.whenStable();
    fixture.nativeElement.querySelector('.toggle-preview-button').click();
    await fixture.whenStable();

    const code: HTMLElement = fixture.nativeElement.querySelector('code');
    expect(code.textContent).toBe(markup);
    expect(code.querySelector('.token.tag')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('textarea')).toBeNull();

    fixture.nativeElement.querySelector('.toggle-preview-button').click();
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('textarea').value).toBe(markup);
  });

  it('renders zoom, pointer pan, resize clamping, and reset from bound listeners', async () => {
    await render();
    const viewport: HTMLElement = fixture.nativeElement.querySelector('.img-viewport');
    const img: HTMLImageElement = viewport.querySelector('img')!;
    vi.spyOn(img, 'offsetWidth', 'get').mockReturnValue(200);
    vi.spyOn(img, 'offsetHeight', 'get').mockReturnValue(100);
    const viewportRect = vi.spyOn(viewport, 'getBoundingClientRect')
      .mockReturnValue(new DOMRect(0, 0, 200, 100));
    const zoomLabel: HTMLElement = fixture.nativeElement.querySelector('[aria-label="Zoom level"]');
    const zoomIn: HTMLButtonElement = fixture.nativeElement.querySelector('[aria-label="Zoom in"]');
    const zoomOut: HTMLButtonElement = fixture.nativeElement.querySelector('[aria-label="Zoom out"]');
    const reset: HTMLButtonElement = fixture.nativeElement.querySelector('[aria-label="Reset zoom and rotation"]');

    zoomIn.click();
    await fixture.whenStable();
    expect(zoomLabel.textContent).toBe('110%');
    expect(viewport.classList.contains('zoomed')).toBe(true);
    expect(reset.disabled).toBe(false);

    dragImage(viewport, 10, 5);
    await fixture.whenStable();
    expectTransform(img, 'translate(10px, 5px) scale(1.1) rotate(0deg)');

    viewportRect.mockReturnValue(new DOMRect(0, 0, 240, 120));
    window.dispatchEvent(new Event('resize'));
    await fixture.whenStable();
    expectTransform(img, 'translate(0px, 0px) scale(1.1) rotate(0deg)');

    viewport.dispatchEvent(new WheelEvent('wheel', { bubbles: true, cancelable: true, deltaY: -1 }));
    await fixture.whenStable();
    expect(zoomLabel.textContent).toBe('120%');

    zoomOut.click();
    await fixture.whenStable();
    expect(zoomLabel.textContent).toBe('110%');

    reset.click();
    await fixture.whenStable();
    expect(zoomLabel.textContent).toBe('100%');
    expectTransform(img, 'translate(0px, 0px) scale(1) rotate(0deg)');
    expect(viewport.classList.contains('zoomed')).toBe(false);
    expect(reset.disabled).toBe(true);
  });

  it('rotates the image clockwise and resets both rotation and zoom', async () => {
    await render();
    const viewport: HTMLElement = fixture.nativeElement.querySelector('.img-viewport');
    const img: HTMLImageElement = viewport.querySelector('img')!;
    const zoomIn: HTMLButtonElement = fixture.nativeElement.querySelector('[aria-label="Zoom in"]');
    const rotate: HTMLButtonElement = fixture.nativeElement.querySelector('[aria-label="Rotate image clockwise"]');
    const reset: HTMLButtonElement = fixture.nativeElement.querySelector('[aria-label="Reset zoom and rotation"]');
    vi.spyOn(img, 'offsetWidth', 'get').mockReturnValue(200);
    vi.spyOn(img, 'offsetHeight', 'get').mockReturnValue(100);
    vi.spyOn(viewport, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 200, 200));

    expect(rotate.nextElementSibling).toBe(reset);
    rotate.click();
    await fixture.whenStable();
    expectTransform(img, 'translate(0px, 0px) scale(1) rotate(90deg)');
    expect(img.classList.contains('sideways')).toBe(true);
    expect(reset.disabled).toBe(false);

    reset.click();
    await fixture.whenStable();
    expectTransform(img, 'translate(0px, 0px) scale(1) rotate(0deg)');
    expect(img.classList.contains('sideways')).toBe(false);
    expect(reset.disabled).toBe(true);

    rotate.click();
    zoomIn.click();
    await fixture.whenStable();
    dragImage(viewport, 10, 8);
    await fixture.whenStable();
    expectTransform(img, 'translate(0px, 8px) scale(1.1) rotate(90deg)');

    reset.click();
    await fixture.whenStable();
    expectTransform(img, 'translate(0px, 0px) scale(1) rotate(0deg)');

    for (const angle of [90, 180, 270, 0]) {
      rotate.click();
      await fixture.whenStable();
      expectTransform(img, `translate(0px, 0px) scale(1) rotate(${angle}deg)`);
      expect(img.classList.contains('sideways')).toBe(angle % 180 !== 0);
    }
  });

  it('shares rotation and zoom across images in a batch', async () => {
    const secondImage: ImageData = {
      ...image, id: 1, filename: 'second.png', base64Image: 'data:image/png;base64,AAAB'
    };
    const data: EditDescriptionDialogData = {
      batchObj: {
        id: 'batch',
        createdAt: '2026-01-01T00:00:00Z',
        taskType: 'transcriptionBatchTei',
        imageIds: [image.id, secondImage.id],
        status: 'success'
      }
    };
    TestBed.overrideProvider(MAT_DIALOG_DATA, { useValue: data });
    TestBed.inject(ImageListService).updateImageList([image, secondImage]);
    await render();

    const img: HTMLImageElement = fixture.nativeElement.querySelector('.img-viewport img');
    const rotate: HTMLButtonElement = fixture.nativeElement.querySelector('[aria-label="Rotate image clockwise"]');
    const zoomIn: HTMLButtonElement = fixture.nativeElement.querySelector('[aria-label="Zoom in"]');
    const next: HTMLButtonElement = fixture.nativeElement.querySelector('[aria-label="Next image"]');
    const previous: HTMLButtonElement = fixture.nativeElement.querySelector('[aria-label="Previous image"]');

    zoomIn.click();
    rotate.click();
    next.click();
    await fixture.whenStable();
    expect(img.getAttribute('src')).toBe(secondImage.base64Image);
    expectTransform(img, 'translate(0px, 0px) scale(1.1) rotate(90deg)');

    rotate.click();
    previous.click();
    await fixture.whenStable();
    expect(img.getAttribute('src')).toBe(image.base64Image);
    expectTransform(img, 'translate(0px, 0px) scale(1.1) rotate(180deg)');
  });

  it('cancels without returning the edited text', async () => {
    await render();
    button('Cancel').click();
    expect(close).toHaveBeenCalledWith(null);
  });
});
