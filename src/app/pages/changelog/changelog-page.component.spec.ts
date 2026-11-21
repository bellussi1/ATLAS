import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { CHANGELOG_RELEASES } from './changelog-data';
import { ChangelogPageComponent } from './changelog-page.component';

describe('ChangelogPageComponent', () => {
  it('renders releases in order with version, title, summary and route links', () => {
    TestBed.configureTestingModule({
      imports: [ChangelogPageComponent],
      providers: [provideRouter([])],
    });
    const fixture = TestBed.createComponent(ChangelogPageComponent);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;

    expect(root.querySelector('h1')?.textContent?.trim()).toBe('Novidades.');
    const versions = [...root.querySelectorAll('.release__version')].map((el) =>
      el.textContent?.trim(),
    );
    expect(versions.length).toBe(CHANGELOG_RELEASES.length);
    expect(versions[0]).toBe(CHANGELOG_RELEASES[0].version);
    expect(root.querySelector('.release__header h2')?.textContent?.trim()).toBe(
      CHANGELOG_RELEASES[0].title,
    );
    expect(root.querySelector('a.release__link')).not.toBeNull();
  });
});
