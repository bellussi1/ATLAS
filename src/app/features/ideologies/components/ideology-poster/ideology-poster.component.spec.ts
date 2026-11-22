import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import type { KnowledgeGraph } from '@core/content/models/content-schema';
import { ContentRepository } from '@core/content/repositories/content-repository.service';
import type { IdeologyPage } from '@ideologies/models/ideology-page.schema';

import { IdeologyPosterComponent } from './ideology-poster.component';

describe('IdeologyPosterComponent', () => {
  it('renders decorative geometric mosaics instead of images in poster-figures', () => {
    const knowledgeGraph = {
      atlases: [
        {
          id: 'atlas-test',
          entities: [
            {
              id: 'person-karl-marx',
              kind: 'person',
              title: 'Karl Marx',
              slug: 'karl-marx',
            },
          ],
          assetLicenses: [
            {
              id: 'marxism-asset-person-karl-marx',
              entityId: 'person-karl-marx',
              assetPath: 'https://upload.wikimedia.org/karl-marx.jpg',
              status: 'known',
              reproduction: 'allowed',
              license: 'Public domain',
              licenseUrl: 'https://creativecommons.org/publicdomain/',
              attribution: 'Autor',
              filePageUrl: 'https://commons.wikimedia.org/wiki/File:karl-marx.jpg',
              creator: 'Autor',
            },
          ],
          relations: [],
        },
      ],
    } as unknown as KnowledgeGraph;

    const page = {
      slug: 'marxismo',
      title: 'Marxismo',
      kicker: 'Tradição político-intelectual',
      summary: 'Resumo de teste.',
      atlasId: 'atlas-test',
      identity: { accent: 'red' },
      portrait: null,
      poster: {
        figures: [
          {
            entityId: 'person-karl-marx',
            assetId: 'marxism-asset-person-karl-marx',
            note: 'Formulou a crítica da economia política.',
            frame: 'disc',
          },
        ],
      },
      chapters: [],
    } as unknown as IdeologyPage;

    TestBed.configureTestingModule({
      imports: [IdeologyPosterComponent],
      providers: [provideRouter([]), { provide: ContentRepository, useValue: { knowledgeGraph } }],
    });

    const fixture = TestBed.createComponent(IdeologyPosterComponent);
    fixture.componentRef.setInput('page', page);
    fixture.componentRef.setInput('basePath', '/leitura/marxismo');
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    const figuresList = root.querySelector('ul.poster-figures');
    expect(figuresList).not.toBeNull();
    expect(figuresList?.querySelectorAll('img')).toHaveLength(0);
    expect(root.querySelector('.poster-credits')).toBeNull();

    const motifs = figuresList?.querySelectorAll('.figure-motif app-geometric-mosaic');
    expect(motifs?.length).toBe(1);
    expect(figuresList?.querySelector('.figure-motif')?.getAttribute('aria-hidden')).toBe('true');

    const link = figuresList?.querySelector('a.figure-link');
    expect(link?.getAttribute('href')).toBe('/verbete/karl-marx');
    expect(link?.querySelector('.figure-name')?.textContent?.trim()).toBe('Karl Marx');
    expect(figuresList?.querySelector('li')?.getAttribute('data-frame')).toBe('disc');
  });
});
