import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  effect,
  type ElementRef,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { readerPredicate } from '@core/content/editorial/reader-voice';
import type { NodeLink } from '@core/content/queries/knowledge-network';

interface Point {
  x: number;
  y: number;
}
const limit = 18;

@Component({
  selector: 'app-network-space',
  templateUrl: './network-space.component.html',
  styleUrl: './network-space.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NetworkSpaceComponent {
  readonly title = input.required<string>();
  readonly links = input.required<readonly NodeLink[]>();
  protected readonly limit = limit;
  protected readonly active = signal<string | null>(null);
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly pointers = new Map<number, Point>();
  private yaw = -0.3;
  private pitch = 0.25;
  private zoom = 1;
  private frame = 0;
  private ready = false;

  constructor() {
    const destroy = inject(DestroyRef);
    effect(() => {
      this.links();
      this.active();
      this.schedule();
    });
    afterNextRender(() => {
      const canvas = this.canvas().nativeElement;
      this.ready = true;
      const resize = new ResizeObserver(() => this.schedule());
      resize.observe(canvas);
      this.schedule();
      destroy.onDestroy(() => {
        this.ready = false;
        resize.disconnect();
        cancelAnimationFrame(this.frame);
      });
    });
  }

  protected phrase(link: NodeLink): string {
    const predicate = link.outgoing ? link.edge.phrase : link.edge.phraseReverse;
    return readerPredicate(predicate);
  }

  protected rotate(dx: number, dy: number): void {
    this.yaw += dx;
    this.pitch = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, this.pitch + dy));
    this.schedule();
  }

  protected scale(factor: number): void {
    this.zoom = Math.max(0.65, Math.min(2.4, this.zoom * factor));
    this.schedule();
  }

  protected reset(): void {
    this.yaw = -0.3;
    this.pitch = 0.25;
    this.zoom = 1;
    this.schedule();
  }

  protected pointerDown(event: PointerEvent): void {
    if (event.button !== 0 || this.pointers.size >= 2) return;
    this.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    this.canvas().nativeElement.setPointerCapture(event.pointerId);
  }

  protected pointerMove(event: PointerEvent): void {
    const before = this.pointers.get(event.pointerId);
    if (!before) return;
    const next = { x: event.clientX, y: event.clientY };
    if (this.pointers.size === 2) {
      const other = [...this.pointers.entries()].find(([id]) => id !== event.pointerId)?.[1];
      if (other) {
        const previousDistance = Math.hypot(before.x - other.x, before.y - other.y);
        const distance = Math.hypot(next.x - other.x, next.y - other.y);
        if (previousDistance > 4) this.scale(distance / previousDistance);
      }
    } else this.rotate((next.x - before.x) * 0.012, (next.y - before.y) * 0.012);
    this.pointers.set(event.pointerId, next);
  }

  protected pointerEnd(event: PointerEvent): void {
    this.pointers.delete(event.pointerId);
  }

  protected wheel(event: WheelEvent): void {
    event.preventDefault();
    const pixels = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 240 : 1);
    this.scale(Math.exp(-Math.max(-240, Math.min(240, pixels)) * 0.002));
  }

  protected key(event: KeyboardEvent): void {
    switch (event.key) {
      case 'ArrowLeft':
        this.rotate(-0.2, 0);
        break;
      case 'ArrowRight':
        this.rotate(0.2, 0);
        break;
      case 'ArrowUp':
        this.rotate(0, -0.2);
        break;
      case 'ArrowDown':
        this.rotate(0, 0.2);
        break;
      case '+':
      case '=':
        this.scale(1.2);
        break;
      case '-':
        this.scale(1 / 1.2);
        break;
      case 'Home':
        this.reset();
        break;
      default:
        return;
    }
    event.preventDefault();
  }

  private schedule(): void {
    if (!this.ready || this.frame) return;
    this.frame = requestAnimationFrame(() => {
      this.frame = 0;
      this.draw();
    });
  }

  private draw(): void {
    const canvas = this.canvas().nativeElement;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const pixelWidth = Math.round(width * dpr);
    const pixelHeight = Math.round(height * dpr);
    if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
    if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    const style = getComputedStyle(canvas);
    const ink = style.getPropertyValue('--color-ink').trim() || '#211b15';
    const signal = style.getPropertyValue('--color-signal').trim() || '#a52126';
    const links = this.links().slice(0, limit);
    const radius = Math.min(width, height) * 0.34 * this.zoom;
    const center = { x: width / 2, y: height / 2 };
    const cy = Math.cos(this.yaw),
      sy = Math.sin(this.yaw);
    const cp = Math.cos(this.pitch),
      sp = Math.sin(this.pitch);
    const points = links
      .map((link, i) => {
        const y = 1 - (2 * (i + 0.5)) / links.length;
        const ring = Math.sqrt(1 - y * y);
        const angle = i * Math.PI * (3 - Math.sqrt(5));
        const x = Math.cos(angle) * ring;
        const z = Math.sin(angle) * ring;
        const rotatedX = x * cy + z * sy;
        const rotatedZ = z * cy - x * sy;
        const depth = y * sp + rotatedZ * cp;
        const perspective = 3 / (3 - depth);
        return {
          link,
          depth,
          perspective,
          x: center.x + rotatedX * radius * perspective,
          y: center.y - (y * cp - rotatedZ * sp) * radius * perspective,
        };
      })
      .sort((a, b) => a.depth - b.depth);
    const active = this.active();
    for (const point of points) {
      const selected = point.link.edge.id === active;
      ctx.globalAlpha = selected ? 0.86 : 0.28;
      ctx.strokeStyle = selected ? signal : ink;
      ctx.beginPath();
      ctx.moveTo(center.x, center.y);
      ctx.lineTo(point.x, point.y);
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.fillStyle = selected ? signal : ink;
      ctx.beginPath();
      ctx.arc(point.x, point.y, (selected ? 8 : 5) * point.perspective, 0, Math.PI * 2);
      ctx.fill();
      if (selected) {
        ctx.font = '600 13px system-ui';
        ctx.textAlign = point.x > width / 2 ? 'right' : 'left';
        ctx.fillText(
          point.link.other.title,
          point.x + (point.x > width / 2 ? -10 : 10),
          point.y - 9,
          width / 2 - 12,
        );
      }
    }
    ctx.fillStyle = signal;
    ctx.beginPath();
    ctx.arc(center.x, center.y, 9, 0, Math.PI * 2);
    ctx.fill();
  }
}
