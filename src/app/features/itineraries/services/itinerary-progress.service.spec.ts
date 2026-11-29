import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { ITINERARY_PROGRESS_KEY, ItineraryProgressService } from './itinerary-progress.service';

describe('ItineraryProgressService', () => {
  beforeEach(() => sessionStorage.clear());

  function create(platform = 'browser'): ItineraryProgressService {
    TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: platform }] });
    return TestBed.inject(ItineraryProgressService);
  }

  it('marks, unmarks and persists stops per itinerary in sessionStorage', () => {
    const progress = create();
    progress.toggle('guerra-fria', 'stop-a');
    progress.set('guerra-fria', 'stop-b', true);
    progress.set('outro', 'stop-a', true);
    expect([...progress.readStops('guerra-fria')]).toEqual(['stop-a', 'stop-b']);
    progress.toggle('guerra-fria', 'stop-a');
    expect(progress.isRead('guerra-fria', 'stop-a')).toBe(false);
    expect(JSON.parse(sessionStorage.getItem(ITINERARY_PROGRESS_KEY) ?? '{}')).toEqual({
      'guerra-fria': ['stop-b'],
      outro: ['stop-a'],
    });
  });

  it('restores stored progress and ignores malformed entries', () => {
    sessionStorage.setItem(ITINERARY_PROGRESS_KEY, JSON.stringify({ ok: ['x', 3], bad: 'nope' }));
    const progress = create();
    expect([...progress.readStops('ok')]).toEqual(['x']);
    expect(progress.readStops('bad').size).toBe(0);
  });

  it('resets one itinerary and keeps the others', () => {
    const progress = create();
    progress.set('a', '1', true);
    progress.set('b', '1', true);
    progress.reset('a');
    expect(progress.readStops('a').size).toBe(0);
    expect(progress.isRead('b', '1')).toBe(true);
  });

  it('keeps state in memory on the server', () => {
    const progress = create('server');
    progress.set('a', '1', true);
    expect(progress.isRead('a', '1')).toBe(true);
    expect(sessionStorage.getItem(ITINERARY_PROGRESS_KEY)).toBeNull();
  });
});
