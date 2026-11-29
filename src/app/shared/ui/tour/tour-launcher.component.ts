import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

import { AtlasIconComponent } from '../icon/icon.component';

/**
 * The Tour corner. Usually a small fixed button (on pages with no toolbar of their own); on the
 * first visit to a page it becomes an invitation card instead. The card never takes focus, never
 * covers the page and never scrolls it: the reader decides whether the tour starts.
 */
@Component({
  selector: 'app-tour-launcher',
  imports: [AtlasIconComponent],
  template: `
    <div class="live" aria-live="polite">
      @if (invite(); as place) {
        <section class="invite" aria-labelledby="atlas-tour-invite-title">
          <p id="atlas-tour-invite-title" class="invite__title">
            <app-icon name="help" />Primeira vez {{ place }}?
          </p>
          <p class="invite__text">Um tour curto mostra o que cada parte da página faz.</p>
          <div class="invite__actions">
            <button type="button" class="invite__go" (click)="pressed.emit()">Fazer o tour</button>
            <button type="button" (click)="dismissed.emit()">Agora não</button>
          </div>
        </section>
      }
    </div>
    @if (!invite() && visible()) {
      <button type="button" class="launcher" (click)="pressed.emit()">
        <app-icon name="help" />Tour guiado
      </button>
    }
  `,
  styles: `
    :host {
      display: contents;
    }

    .launcher,
    .invite {
      position: fixed;
      z-index: 60;
      inset-block-end: max(1rem, env(safe-area-inset-bottom));
      inset-inline-start: 1rem;
      border: 2px solid var(--color-ink);
      border-radius: var(--radius-tight);
      background: var(--color-surface-raised);
      color: var(--color-ink);
      box-shadow: 3px 3px 0 var(--color-ink);
    }

    .launcher,
    .invite button {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      min-height: 2.75rem;
      padding: 0 0.9rem;
      font: 650 var(--text-small) / 1 var(--font-primary);
      cursor: pointer;
    }

    .launcher:hover,
    .invite button:hover {
      background: var(--color-surface-subtle);
    }

    .invite {
      width: min(20rem, calc(100vw - 2rem));
      padding: 0.85rem 0.95rem 0.9rem;
      animation: invite-in 220ms cubic-bezier(0.2, 0.8, 0.2, 1);
    }

    .invite__title {
      display: flex;
      align-items: center;
      gap: 0.4rem;
      margin: 0 0 0.3rem;
      font: 700 var(--text-body) / 1.25 var(--font-primary);
    }

    .invite__text {
      margin: 0 0 0.75rem;
      font: 400 var(--text-small) / 1.5 var(--font-primary);
    }

    .invite__actions {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
    }

    .invite button {
      border: 2px solid var(--color-ink);
      border-radius: var(--radius-tight);
      background: var(--color-surface-raised);
      color: var(--color-ink);
    }

    .invite .invite__go {
      background: var(--color-accent);
      color: var(--color-accent-contrast);
      &:hover {
        background: var(--color-accent-hover);
      }
    }

    @keyframes invite-in {
      from {
        opacity: 0;
        transform: translateY(0.5rem);
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .invite {
        animation: none;
      }
    }

    :host-context(.atlas-reduced-motion) .invite {
      animation: none;
    }

    @media print {
      .launcher,
      .invite {
        display: none;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TourLauncherComponent {
  readonly visible = input(false);
  /** Where the reader is ("nas leituras") while the first-visit invitation is up, else null. */
  readonly invite = input<string | null>(null);
  readonly pressed = output<void>();
  readonly dismissed = output<void>();
}
