import { TestBed } from '@angular/core/testing';

import { ItineraryProgressComponent } from './itinerary-progress.component';

describe('ItineraryProgressComponent', () => {
  function render(marks: boolean[]) {
    const fixture = TestBed.createComponent(ItineraryProgressComponent);
    fixture.componentRef.setInput('marks', marks);
    fixture.detectChanges();
    return fixture;
  }

  it('fills one cell per read stop and offers reset only after a mark', () => {
    const fixture = render([true, false, true]);
    const host: HTMLElement = fixture.nativeElement;
    expect(host.querySelectorAll('.progress__bar .is-read')).toHaveLength(2);
    expect(host.querySelector('.progress')?.hasAttribute('data-complete')).toBe(false);
    let resets = 0;
    fixture.componentInstance.resetProgress.subscribe(() => resets++);
    host.querySelector<HTMLButtonElement>('.progress__reset')?.click();
    expect(resets).toBe(1);
    expect(render([false, false]).nativeElement.querySelector('.progress__reset')).toBeNull();
  });

  it('marks the strip complete when every stop is read', () => {
    const host: HTMLElement = render([true, true]).nativeElement;
    expect(host.querySelector('.progress')?.getAttribute('data-complete')).toBe('true');
  });
});
