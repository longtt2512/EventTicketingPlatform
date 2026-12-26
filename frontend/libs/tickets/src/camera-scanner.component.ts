import {
  ChangeDetectionStrategy, Component, ElementRef, EventEmitter, NgZone, OnDestroy, Output, ViewChild, inject, signal
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import type { IScannerControls } from '@zxing/browser';
import { IconComponent } from '@event-ticketing/ui';
import { readTicketFile, TicketFileError } from './ticket-file';

@Component({
  selector: 'etp-camera-scanner',
  imports: [FormsModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './camera-scanner.component.html',
  styles: [`
    .camera-actions { margin: 0 0 10px; }
    .camera-actions > button { flex: 1 1 142px; padding-inline: 10px; }
    .camera-actions > label { width: 100%; }
  `]
})
export class CameraScannerComponent implements OnDestroy {
  @ViewChild('video', { static: true }) video!: ElementRef<HTMLVideoElement>;
  @Output() detected = new EventEmitter<string>();
  private readonly zone = inject(NgZone);
  readonly active = signal(false);
  readonly starting = signal(false);
  readonly reading = signal(false);
  readonly error = signal('');
  readonly devices = signal<MediaDeviceInfo[]>([]);
  deviceId = '';
  private stream?: MediaStream;
  private controls?: IScannerControls;
  private generation = 0;

  chooseFile(input: HTMLInputElement) {
    if (this.reading()) return;
    if (this.active() || this.starting()) this.stop();
    input.click();
  }

  async readFile(input: HTMLInputElement) {
    const file = input.files?.[0];
    input.value = '';
    if (!file || this.reading()) return;

    this.stop();
    const generation = this.generation;
    this.error.set('');
    this.reading.set(true);
    try {
      const value = await readTicketFile(file);
      if (generation === this.generation) this.detected.emit(value);
    } catch (error) {
      if (generation !== this.generation) return;
      this.error.set(error instanceof TicketFileError
        ? error.message
        : 'Không đọc được tệp. Hãy thử lại với vé PDF hoặc ảnh QR khác.');
    } finally {
      if (generation === this.generation) this.reading.set(false);
    }
  }

  async start() {
    if (this.starting() || this.active() || this.reading()) return;
    const generation = ++this.generation;
    this.error.set('');
    this.starting.set(true);
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error('unsupported');
      const { BrowserQRCodeReader } = await import('@zxing/browser');
      if (generation !== this.generation) return;
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: this.deviceId ? { deviceId: { exact: this.deviceId } } : { facingMode: { ideal: 'environment' } }
      });
      if (generation !== this.generation) {
        stream.getTracks().forEach(track => track.stop());
        return;
      }
      this.stream = stream;
      this.active.set(true);
      const devices = await navigator.mediaDevices.enumerateDevices();
      if (generation !== this.generation) return;
      this.devices.set(devices.filter(device => device.kind === 'videoinput'));
      if (!this.deviceId) this.deviceId = stream.getVideoTracks()[0]?.getSettings().deviceId ?? '';
      const reader = new BrowserQRCodeReader();
      const controls = await reader.decodeFromStream(stream, this.video.nativeElement, result => {
        if (result && generation === this.generation) {
          this.zone.run(() => {
            this.stop();
            this.detected.emit(result.getText());
          });
        }
      });
      if (generation !== this.generation) controls.stop();
      else this.controls = controls;
    } catch {
      if (generation === this.generation) {
        this.stop();
        this.error.set('Chưa mở được camera. Kiểm tra quyền camera, đóng ứng dụng khác đang dùng camera hoặc tải vé lên.');
      }
    } finally {
      if (generation === this.generation) this.starting.set(false);
    }
  }

  stop() {
    this.generation++;
    this.controls?.stop();
    this.controls = undefined;
    this.stream?.getTracks().forEach(track => track.stop());
    this.stream = undefined;
    if (this.video) this.video.nativeElement.srcObject = null;
    this.active.set(false);
    this.starting.set(false);
    this.reading.set(false);
  }

  changeCamera() {
    this.stop();
    void this.start();
  }

  ngOnDestroy() {
    this.stop();
  }
}
