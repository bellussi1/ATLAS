import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { TranslatePipe } from '@core/i18n/translate.pipe';
import { AtlasIconComponent } from '@shared/ui/icon/icon.component';

/** Toggle that marks one stop of an itinerary as read; the page keeps the progress. */
@Component({
  selector: 'app-stop-mark',
  imports: [AtlasIconComponent, TranslatePipe],
  templateUrl: './stop-mark.component.html',
  styleUrl: './stop-mark.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StopMarkComponent {
  readonly read = input.required<boolean>();
  readonly toggled = output<void>();
}
