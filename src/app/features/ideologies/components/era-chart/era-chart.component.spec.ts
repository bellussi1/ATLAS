import { TestBed } from '@angular/core/testing';
import type { Entity } from '@core/content/models/content-schema';

import { EraChartComponent, type EraChartEpoch } from './era-chart.component';

const person = (id: string, startYear: number, endYear: number) =>
  ({
    id,
    title: id,
    kind: 'person',
    temporalExtent: { startYear, endYear, precision: 'year', label: null },
  }) as Entity;

const record = (
  id: string,
  kind: Entity['kind'],
  startYear: number | null,
  precision: 'year' | 'approximate' = 'year',
) =>
  ({
    id,
    title: id,
    kind,
    temporalExtent:
      startYear === null ? null : { startYear, endYear: startYear, precision, label: null },
  }) as Entity;

const epoch = (id: string, start: number, end: number): EraChartEpoch => ({
  id,
  title: id,
  kicker: id,
  summary: id,
  start,
  end,
  context: { title: id, kind: id, summary: id, paragraphs: [id], sources: [], connections: [] },
});

describe('EraChartComponent', () => {
  it('renders epochs in sequence with dated highlights and people in the disclosure', () => {
    const fixture = TestBed.createComponent(EraChartComponent);
    fixture.componentRef.setInput('epochs', [epoch('a', 1840, 1850), epoch('b', 1900, 1943)]);
    fixture.componentRef.setInput('people', [
      person('marx', 1818, 1883),
      person('gramsci', 1891, 1937),
    ]);
    fixture.componentRef.setInput('markers', [
      record('manifesto', 'work', 1848),
      record('cadernos', 'work', 1930),
    ]);
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    const epochs = root.querySelectorAll('.era-timeline > .era-epoch');
    expect(epochs).toHaveLength(2);
    expect(epochs[0].querySelector('.epoch-years')?.textContent).toContain('1840–1850');
    expect(epochs[0].querySelector('.epoch-highlights')?.textContent).toContain('manifesto');
    expect(epochs[0].querySelector('.epoch-more')?.textContent).toContain('marx');
    expect(epochs[0].querySelector('.epoch-more')?.textContent).not.toContain('gramsci');
    expect(epochs[1].querySelector('.epoch-highlights')?.textContent).toContain('cadernos');
    expect(epochs[1].querySelector('.epoch-more')?.textContent).toContain('gramsci');
  });

  it('counts undated records in the footer note without guessing dates', () => {
    const fixture = TestBed.createComponent(EraChartComponent);
    fixture.componentRef.setInput('epochs', [epoch('a', 1840, 1850)]);
    fixture.componentRef.setInput('people', [person('marx', 1818, 1883)]);
    fixture.componentRef.setInput('markers', [
      record('manifesto', 'work', 1848),
      record('undated', 'concept', null),
    ]);
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('.era-note')!.textContent).toContain('1 registro fica fora da lista');
  });

  it('marks approximate dates with "c." and dashed border class', () => {
    const fixture = TestBed.createComponent(EraChartComponent);
    fixture.componentRef.setInput('epochs', [epoch('a', 1840, 1850)]);
    fixture.componentRef.setInput('people', []);
    fixture.componentRef.setInput('markers', [
      record('exact', 'work', 1845, 'year'),
      record('circa', 'work', 1846, 'approximate'),
    ]);
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    const approx = root.querySelectorAll('.epoch-highlights li.is-approx');
    expect(approx).toHaveLength(1);
    expect(approx[0].textContent).toContain('c. 1846');
    expect(root.querySelector('.era-note')!.textContent).toContain('“c.” são aproximadas');
  });

  it('prioritizes curated markers with notes in highlights and moves remaining records to extra', () => {
    const fixture = TestBed.createComponent(EraChartComponent);
    fixture.componentRef.setInput('epochs', [epoch('a', 1840, 1900)]);
    fixture.componentRef.setInput('people', []);
    fixture.componentRef.setInput('markers', [
      record('manifesto', 'work', 1848),
      record('commune', 'event', 1871),
    ]);
    fixture.componentRef.setInput(
      'markerNotes',
      new Map([['manifesto', 'Deu ao programa comunista uma linguagem pública.']]),
    );
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('.epoch-highlights')!.textContent).toContain('manifesto');
    expect(root.querySelector('.milestone-note')!.textContent).toContain(
      'Deu ao programa comunista uma linguagem pública.',
    );
    expect(root.querySelector('.epoch-highlights')!.textContent).not.toContain('commune');
    expect(root.querySelector('.epoch-more')!.textContent).toContain('commune');
  });

  it('shows dated work and documented participation inside the epoch disclosure', () => {
    const fixture = TestBed.createComponent(EraChartComponent);
    fixture.componentRef.setInput('epochs', [epoch('a', 1840, 1900)]);
    fixture.componentRef.setInput('people', [person('marx', 1818, 1883)]);
    fixture.componentRef.setInput('markers', []);
    fixture.componentRef.setInput(
      'temporalNotes',
      new Map([
        [
          'marx',
          {
            activity: { from: 1848, to: 1867, titles: ['Manifesto', 'O capital'] },
            participation: [{ id: 'commune', title: 'Comuna de Paris', year: 1871 }],
          },
        ],
      ]),
    );
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    const notes = [...root.querySelectorAll('.era-temporal-note')].map((note) =>
      note.textContent!.trim(),
    );
    expect(notes).toContain('Obras datadas: 1848–1867 (2)');
    expect(notes).toContain('Participação documentada: Comuna de Paris (1871)');
  });

  it('labels a neutral century cut when there is no editorial periodization and handles empty state', () => {
    const fixture = TestBed.createComponent(EraChartComponent);
    fixture.componentRef.setInput('epochs', []);
    fixture.componentRef.setInput('people', []);
    fixture.componentRef.setInput('markers', []);
    fixture.componentRef.setInput('autoPeriods', true);
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('#era-chart-title')!.textContent).toContain('Cronologia por séculos');
    expect(root.querySelector('.era-empty')!.textContent).toContain('Ainda não há datas');
  });
});
