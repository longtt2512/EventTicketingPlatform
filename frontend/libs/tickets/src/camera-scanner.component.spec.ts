import { TestBed } from '@angular/core/testing';
import { BrowserQRCodeSvgWriter } from '@zxing/browser';
import { CameraScannerComponent } from './camera-scanner.component';

async function qrFile(): Promise<File> {
  const svg = new BrowserQRCodeSvgWriter().write('demo-ticket', 384, 384);
  const image = new Image();
  image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(svg));
  await image.decode();
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 384;
  canvas.getContext('2d')!.drawImage(image, 0, 0);
  const png = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve));
  return new File([png!], 'ticket.png', { type: 'image/png' });
}

describe('CameraScannerComponent ticket files', () => {
  function setup() {
    const fixture = TestBed.createComponent(CameraScannerComponent);
    fixture.detectChanges();
    const scanner = fixture.componentInstance;
    const detected = jasmine.createSpy('detected');
    scanner.detected.subscribe(detected);
    const input: HTMLInputElement = fixture.nativeElement.querySelector('input[type=file]');
    function select(file: File) {
      const data = new DataTransfer();
      data.items.add(file);
      input.files = data.files;
      return scanner.readFile(input);
    }
    return { scanner, detected, input, select };
  }

  it('recovers from an unreadable file and emits only the decoded QR once', async () => {
    const { scanner, detected, input, select } = setup();
    await select(new File(['bad image'], 'broken.png', { type: 'image/png' }));
    expect(scanner.error()).toContain('Không đọc được');
    expect(detected).not.toHaveBeenCalled();
    expect(input.files?.length).toBe(0);

    await select(await qrFile());
    expect(scanner.error()).toBe('');
    expect(detected).toHaveBeenCalledOnceWith('demo-ticket');
    expect(input.files?.length).toBe(0);
  });

  it('discards a pending file scan when the scanner is stopped', async () => {
    const { scanner, detected, select } = setup();
    const reading = select(await qrFile());
    expect(scanner.reading()).toBeTrue();
    scanner.stop();
    await reading;
    expect(detected).not.toHaveBeenCalled();
    expect(scanner.reading()).toBeFalse();
  });
});
