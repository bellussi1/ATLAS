import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { CHANGELOG_RELEASES, type ChangelogRelease } from './changelog-data';
import { ChangelogPageComponent } from './changelog-page.component';
import { ChangelogReleasesService } from './changelog-releases.service';

describe('ChangelogPageComponent', () => {
  it('renders fallback releases in order when GitHub returns null', async () => {
    const fetchReleases = vi.fn().mockResolvedValue(null);

    TestBed.configureTestingModule({
      imports: [ChangelogPageComponent],
      providers: [
        provideRouter([]),
        { provide: ChangelogReleasesService, useValue: { fetchReleases } },
      ],
    });
    const fixture = TestBed.createComponent(ChangelogPageComponent);
    fixture.detectChanges();
    await fixture.whenStable();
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

  it('updates releases dynamically from GitHub Releases when available', async () => {
    const remoteReleases: ChangelogRelease[] = [
      {
        version: 'v0.6.0',
        date: '25/11/2026',
        isoDate: '2026-11-25',
        title: 'Versão dinâmica do GitHub',
        summary: 'Carregada diretamente da API de releases.',
        githubUrl: 'https://github.com/bellussi1/ATLAS/releases/tag/v0.6.0',
        sections: [
          {
            title: 'Novidades',
            items: [
              {
                scope: 'Changelog',
                text: 'Atualização automática a partir do GitHub Releases.',
                route: '/changelog',
              },
            ],
          },
        ],
      },
    ];
    const fetchReleases = vi.fn().mockResolvedValue(remoteReleases);

    TestBed.configureTestingModule({
      imports: [ChangelogPageComponent],
      providers: [
        provideRouter([]),
        { provide: ChangelogReleasesService, useValue: { fetchReleases } },
      ],
    });
    const fixture = TestBed.createComponent(ChangelogPageComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    expect(fetchReleases).toHaveBeenCalledTimes(1);
    expect(root.querySelector('.changelog__seal')?.textContent).toContain('Versão atual · v0.6.0');
    expect(root.querySelector('.release__version')?.textContent?.trim()).toBe('v0.6.0');
    expect(root.querySelector('.release__header h2')?.textContent?.trim()).toBe(
      'Versão dinâmica do GitHub',
    );
    expect(root.querySelector('a.release__github-link')?.getAttribute('href')).toBe(
      'https://github.com/bellussi1/ATLAS/releases/tag/v0.6.0',
    );
  });

  it('preserves curated item routes when GitHub Releases omit markdown links', async () => {
    const latest = CHANGELOG_RELEASES[0];
    const remoteWithoutRoutes: ChangelogRelease[] = [
      {
        ...latest,
        sections: latest.sections.map((section) => ({
          ...section,
          items: section.items.map(({ scope, text }) => ({ scope, text })),
        })),
      },
    ];
    const fetchReleases = vi.fn().mockResolvedValue(remoteWithoutRoutes);

    TestBed.configureTestingModule({
      imports: [ChangelogPageComponent],
      providers: [
        provideRouter([]),
        { provide: ChangelogReleasesService, useValue: { fetchReleases } },
      ],
    });
    const fixture = TestBed.createComponent(ChangelogPageComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('a.release__link')).not.toBeNull();
  });
});
