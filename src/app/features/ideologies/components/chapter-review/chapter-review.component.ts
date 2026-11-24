import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import type { StudyStatus } from '@ideologies/models/ideology-reading-section';
import type { ChapterReview } from '@ideologies/utils/chapter-review';
import { KnowledgeContextDirective } from '@shared/directives/knowledge-context/knowledge-context.directive';
import { AtlasIconComponent } from '@shared/ui/icon/icon.component';

let nextReviewId = 0;

/**
 * End-of-chapter review: one retrieval question and up to three records met two chapters
 * earlier. The answer stays hidden until the reader asks for it, so the question works as
 * recall instead of a summary.
 */
@Component({
  selector: 'app-chapter-review',
  imports: [AtlasIconComponent, KnowledgeContextDirective],
  templateUrl: './chapter-review.component.html',
  styleUrl: './chapter-review.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChapterReviewComponent {
  readonly review = input.required<ChapterReview>();
  readonly chapterTitle = input.required<string>();
  readonly status = input<StudyStatus>('unmarked');
  readonly statusChanged = output<StudyStatus>();
  readonly revealed = signal(false);
  readonly uid = nextReviewId++;
  readonly answerId = `chapter-review-answer-${this.uid}`;
  readonly hasRevisit = computed(() => this.review().revisit.length > 0);

  toggle(): void {
    this.revealed.update((value) => !value);
  }

  mark(next: 'mastered' | 'review'): void {
    this.statusChanged.emit(this.status() === next ? 'unmarked' : next);
  }
}
