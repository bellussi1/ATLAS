import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { entityMedia } from '@core/content/media/asset-license';
import { methodologyKnowledgeGraph, provideContentFixture } from '@testing/content-fixture';

import { RecordCardComponent } from './record-card.component';

describe('RecordCardComponent', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({ providers: [provideRouter([]), ...provideContentFixture()] }),
  );

  // 11c41ab3: pictures are opt-in, so a licensed image appears once in the reading.
  it('does not fill the picture from the graph; only an explicit picture shows', () => {
    const illustrated = methodologyKnowledgeGraph.atlases
      .flatMap((atlas) => atlas.entities)
      .find((entity) => entityMedia(methodologyKnowledgeGraph, { id: entity.id })?.assetPath);
    expect(illustrated).toBeDefined();
    const fixture = TestBed.createComponent(RecordCardComponent);
    fixture.componentRef.setInput('entityId', illustrated!.id);
    fixture.detectChanges();
    expect(fixture.componentInstance.shownPicture()).toBeNull();
    fixture.componentRef.setInput('picture', '/media/retrato.jpg');
    fixture.detectChanges();
    expect(fixture.componentInstance.shownPicture()).toBe('/media/retrato.jpg');
  });
});
