import { DOCUMENT } from '@angular/common';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, Scroll } from '@angular/router';
import { legacyChapterAnchors } from '@ideologies/models/ideology-chapters';
import type { IdeologyReadingSection } from '@ideologies/models/ideology-reading-section';
import { filter, take } from 'rxjs';

import { IdeologyReadingIndexComponent } from '../reading-index/reading-index.component';

@Component({
  selector: 'app-ideology-reading',
  imports: [IdeologyReadingIndexComponent],
  templateUrl: './ideology-reading.component.html',
  styleUrl: './ideology-reading.component.scss',
  host: { '[class.atlas-layout]': "layout() === 'atlas'", '[attr.data-tone]': 'tone()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IdeologyReadingComponent {
  private readonly document = inject(DOCUMENT);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly selected = signal('');
  /** A chapter the reader just picked: the scroll measure must not undo it before the router scrolls. */
  private pending: { anchor: string; scrollY: number } | null = null;
  readonly sections = input.required<readonly IdeologyReadingSection[]>();
  readonly layout = input<'narrative' | 'atlas'>('narrative');
  readonly activeOffset = input(150);
  readonly active = computed(() =>
    this.sections().some((s) => s.anchor === this.selected())
      ? this.selected()
      : (this.sections()[0]?.anchor ?? ''),
  );
  /** Each chapter tints the reading surface, so scrolling reads as moving between rooms. */
  readonly tone = computed(
    () =>
      Math.max(
        0,
        this.sections().findIndex((s) => s.anchor === this.active()),
      ) % 6,
  );
  readonly progress = signal(0);
  /** Previous chapter plus the exact scroll point the reader left it at. */
  readonly previous = signal<{ anchor: string; scrollY: number } | null>(null);
  readonly reduced = signal(false);

  constructor() {
    this.destroyRef.onDestroy(() => {
      this.document.documentElement.classList.remove('atlas-reduced-motion');
    });
    // Back and forward between chapter jumps change the fragment; the index follows it.
    this.route.fragment.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((fragment) => {
      if (fragment && this.sections().some((s) => s.anchor === fragment)) {
        this.pending = null;
        this.selected.set(fragment);
      }
    });
    afterNextRender(() => {
      const win = this.document.defaultView;
      if (!win || typeof win.requestAnimationFrame !== 'function') return;
      const legacy = legacyChapterAnchors[win.location.hash.slice(1)];
      if (legacy && this.section(legacy)) {
        this.go(legacy);
        this.section(legacy)?.scrollIntoView();
      }
      let frame = 0;
      const measure = () => {
        const sections = this.sections().flatMap(({ anchor }) => this.section(anchor) ?? []);
        if (!sections.length) return;
        const top = sections[0].getBoundingClientRect().top + win.scrollY;
        const bottom = sections.at(-1)!.getBoundingClientRect().bottom + win.scrollY;
        this.progress.set(
          Math.round(
            Math.max(
              0,
              Math.min(
                100,
                ((win.scrollY + win.innerHeight - top) / Math.max(1, bottom - top)) * 100,
              ),
            ),
          ),
        );
        let active = sections[0].id;
        for (const section of sections) {
          if (section.getBoundingClientRect().top < this.activeOffset()) active = section.id;
        }
        const pending = this.pending;
        if (pending) {
          if (active === pending.anchor) this.pending = null;
          // Still at the old position: the router has not scrolled to the picked chapter yet.
          else if (Math.abs(win.scrollY - pending.scrollY) < 4) return;
          else this.pending = null;
        }
        this.selected.set(active);
      };
      const schedule = () => {
        if (!frame)
          frame = win.requestAnimationFrame(() => {
            frame = 0;
            measure();
          });
      };
      win.addEventListener('scroll', schedule, { passive: true });
      win.addEventListener('resize', schedule);
      const observer =
        typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(schedule);
      observer?.observe(this.host.nativeElement);
      schedule();
      this.destroyRef.onDestroy(() => {
        win.removeEventListener('scroll', schedule);
        win.removeEventListener('resize', schedule);
        win.cancelAnimationFrame(frame);
        observer?.disconnect();
      });
    });
  }

  navigateChapter(event: MouseEvent, anchor: string): void {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return;
    event.preventDefault();
    this.go(anchor);
  }

  go(anchor: string): void {
    const section = this.section(anchor);
    if (!section) return;
    if (anchor !== this.active())
      this.previous.set({
        anchor: this.active(),
        scrollY: this.document.defaultView?.scrollY ?? 0,
      });
    this.openChapter(anchor);
  }

  returnToPrevious(): void {
    const previous = this.previous();
    if (!previous) return;
    this.previous.set({
      anchor: this.active(),
      scrollY: this.document.defaultView?.scrollY ?? 0,
    });
    this.openChapter(previous.anchor, previous.scrollY);
  }

  toggleMotion(): void {
    this.reduced.update((value) => !value);
    this.document.documentElement.classList.toggle('atlas-reduced-motion', this.reduced());
  }

  private openChapter(anchor: string, restore?: number): void {
    const section = this.section(anchor);
    if (!section) return;
    const win = this.document.defaultView;
    this.selected.set(anchor);
    this.pending = { anchor, scrollY: win?.scrollY ?? 0 };
    if (win && restore !== undefined) {
      // The router scrolls to the chapter first; restore the exact point after that scroll.
      const wait = this.router.events
        .pipe(
          filter((event) => event instanceof Scroll),
          take(1),
        )
        .subscribe(() => win.setTimeout(() => win.scrollTo({ top: restore, behavior: 'instant' })));
      win.setTimeout(() => wait.unsubscribe(), 1000);
    }
    void this.router.navigate([], {
      relativeTo: this.route,
      fragment: anchor,
      queryParamsHandling: 'preserve',
    });
    section.focus({ preventScroll: true });
  }

  private section(anchor: string): HTMLElement | undefined {
    if (!this.sections().some((section) => section.anchor === anchor)) return undefined;
    const section = this.document.getElementById(anchor);
    return section && this.host.nativeElement.contains(section) ? section : undefined;
  }
}
