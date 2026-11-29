import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { TranslatePipe } from '@core/i18n/translate.pipe';

/**
 * Reading progress of an itinerary: a perforated strip with one cell per stop, filled in moss as
 * the reader marks stops, plus the reset action. The page owns the state; this only shows it.
 */
@Component({
  selector: 'app-itinerary-progress',
  imports: [TranslatePipe],
  templateUrl: './itinerary-progress.component.html',
  styleUrl: './itinerary-progress.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ItineraryProgressComponent {
  /** One entry per stop, in order: whether it is marked as read. */
  readonly marks = input.required<readonly boolean[]>();
  readonly resetProgress = output<void>();

  readonly readCount = computed(() => this.marks().filter(Boolean).length);
  readonly complete = computed(
    () => this.marks().length > 0 && this.readCount() === this.marks().length,
  );
}
