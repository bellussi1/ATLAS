import { TestBed } from '@angular/core/testing';
import type { PositionClaim } from '@ideologies/models/ideology-page.schema';

import { PositionsEstimateComponent, type PositionSource } from './positions-estimate.component';

const claims: PositionClaim[] = [
  {
    id: 'a',
    entityId: 'person-bernstein',
    axisId: 'revolucao',
    value: 0.8,
    confidence: 'alta',
    classification: 'tese atribuída',
    statement: 'O movimento importa mais que o fim último.',
    sourceIds: ['s1'],
    editorialStatus: 'pending',
  },
  {
    id: 'b',
    entityId: 'person-bernstein',
    axisId: 'revolucao',
    value: 0.7,
    confidence: 'média',
    classification: 'interpretação',
    statement: 'A crítica lê as reformas como objetivo.',
    sourceIds: ['s2'],
    editorialStatus: 'pending',
  },
  {
    id: 'd',
    entityId: 'person-bernstein',
    axisId: 'poder',
    value: 0.5,
    confidence: 'média',
    classification: 'interpretação',
    statement: 'A democracia é governo dos trabalhadores na medida em que eles podem influir.',
    sourceIds: ['s1'],
    editorialStatus: 'pending',
  },
  {
    id: 'c',
    entityId: 'person-luxemburg',
    axisId: 'revolucao',
    value: -0.8,
    confidence: 'alta',
    classification: 'tese atribuída',
    statement: 'A luta por reformas é o meio; a revolução, o objetivo.',
    sourceIds: ['s1'],
    editorialStatus: 'pending',
  },
];

const sources: PositionSource[] = [
  {
    id: 's1',
    title: 'Prefácio de 1899',
    url: 'https://example.org/prefacio',
    edition: 'Prefácio da obra de 1899',
  },
  {
    id: 's2',
    title: 'Reforma ou revolução',
    url: 'https://example.org/reforma',
    edition: 'Introdução de 1900',
  },
];

const marxClaims: PositionClaim[] = [
  claim('m1', 'person-marx', 'poder', -0.7, 'média', ['s1']),
  claim('m2', 'person-marx', 'poder', 0.6, 'média', ['s2']),
  claim('m3', 'person-marx', 'propriedade', -0.8, 'alta', ['s1']),
  claim('m4', 'person-marx', 'propriedade', -0.9, 'média', ['s2']),
  claim('m5', 'person-marx', 'igualdade', -0.6, 'baixa', ['s1']),
];

function claim(
  id: string,
  entityId: string,
  axisId: PositionClaim['axisId'],
  value: number,
  confidence: PositionClaim['confidence'],
  sourceIds: string[],
): PositionClaim {
  return {
    id,
    entityId,
    axisId,
    value,
    confidence,
    classification: 'tese atribuída',
    statement: `Afirmação ${id}`,
    sourceIds,
    editorialStatus: 'pending',
  };
}

function render(
  entities: { id: string; title: string }[],
  claimsFor: PositionClaim[] = claims,
  sourcesFor: PositionSource[] = sources,
) {
  const fixture = TestBed.createComponent(PositionsEstimateComponent);
  fixture.componentRef.setInput('entities', entities);
  fixture.componentRef.setInput('claims', claimsFor);
  fixture.componentRef.setInput('sources', sourcesFor);
  fixture.detectChanges();
  return { fixture, root: fixture.nativeElement as HTMLElement };
}

function row(root: HTMLElement, title: string): HTMLElement {
  return [...root.querySelectorAll<HTMLElement>('.spectrum-row')].find((item) =>
    item.textContent?.includes(title),
  )!;
}

describe('PositionsEstimateComponent', () => {
  it('defaults to the richest axis and sorts records left-to-right on a shared scale', () => {
    const { root } = render([
      { id: 'person-bernstein', title: 'Eduard Bernstein' },
      { id: 'person-luxemburg', title: 'Rosa Luxemburgo' },
    ]);

    expect(root.querySelector('.axis-tab[aria-pressed="true"]')?.textContent).toContain(
      'Mudança social',
    );
    expect(root.querySelector('.spectrum-title')?.textContent).toBe('Método de mudança social');
    expect(root.querySelector('.spectrum-poles')?.textContent).toContain('ruptura revolucionária');
    expect(root.querySelector('.spectrum-poles')?.textContent).toContain('reforma gradual');

    const names = [...root.querySelectorAll('.spectrum-row .entity-name')].map((el) =>
      el.textContent?.trim(),
    );
    expect(names).toEqual(['Rosa Luxemburgo', 'Eduard Bernstein']);

    const bernstein = row(root, 'Eduard Bernstein');
    expect(bernstein.querySelector('.status-tag')?.textContent).toContain('Estimada · 2 fontes');
    expect(bernstein.querySelector('.spectrum-reading')?.textContent).toContain(
      'Mais perto de reforma gradual',
    );
    expect(bernstein.querySelectorAll('.marker')).toHaveLength(1);
    expect(bernstein.querySelectorAll('.end')).toHaveLength(0);
    expect(bernstein.querySelector('.track')?.getAttribute('aria-label')).toContain(
      'Eduard Bernstein, Método de mudança social: Estimada · 2 fontes',
    );
  });

  it('keeps claims and source links behind a disclosure inside each spectrum row', () => {
    const { root } = render([{ id: 'person-bernstein', title: 'Eduard Bernstein' }]);
    const details = root.querySelector<HTMLDetailsElement>('.claims')!;

    expect(details.open).toBe(false);
    expect(details.querySelector('summary')?.textContent).toContain('Evidências (2)');
    expect(details.textContent).toContain('O movimento importa mais que o fim último.');
    expect(details.textContent).toContain('confiança média');
    expect(details.textContent).toContain('posição atribuída: 0,8');
    expect(details.textContent).toContain('Confiança: alta (1), média (1)');
    expect(
      details.querySelector<HTMLAnchorElement>('a[href="https://example.org/prefacio"]')
        ?.textContent,
    ).toContain('Prefácio de 1899');
  });

  it('switches axes via tabs and lists records without claims on that axis without guessing', () => {
    const { fixture, root } = render([
      { id: 'person-bernstein', title: 'Eduard Bernstein' },
      { id: 'person-luxemburg', title: 'Rosa Luxemburgo' },
    ]);

    const powerTab = [...root.querySelectorAll<HTMLButtonElement>('.axis-tab')].find((btn) =>
      btn.textContent?.includes('Limites do Estado'),
    )!;
    powerTab.click();
    fixture.detectChanges();

    expect(powerTab.getAttribute('aria-pressed')).toBe('true');
    expect(root.querySelector('.spectrum-title')?.textContent).toBe('Limites ao poder do Estado');
    expect(root.querySelectorAll('.spectrum-row')).toHaveLength(1);
    expect(root.querySelector('.spectrum-missing')?.textContent).toContain('Rosa Luxemburgo');
    expect(root.querySelector('.spectrum-missing')?.textContent).toContain(
      'nenhum valor atribuído',
    );
  });

  it('does not draw a single centre marker when sources diverge', () => {
    const { fixture, root } = render([{ id: 'person-marx', title: 'Karl Marx' }], marxClaims);

    const powerTab = [...root.querySelectorAll<HTMLButtonElement>('.axis-tab')].find((btn) =>
      btn.textContent?.includes('Limites do Estado'),
    )!;
    powerTab.click();
    fixture.detectChanges();

    const marx = row(root, 'Karl Marx');
    expect(marx.getAttribute('data-status')).toBe('divergente');
    expect(marx.querySelector('.status-tag')?.textContent).toContain('Divergente · 2 fontes');
    expect(marx.querySelectorAll('.end')).toHaveLength(2);
    expect(marx.querySelectorAll('.marker')).toHaveLength(0);
    expect(marx.querySelector('.claims-method')?.textContent).toContain('As fontes se dividem');
  });

  it('labels a single claim as indicative, never as an estimate', () => {
    const { root } = render(
      [{ id: 'person-lenin', title: 'Vladimir Lenin' }],
      [claim('l1', 'person-lenin', 'poder', -0.7, 'alta', ['s1'])],
    );
    const lenin = row(root, 'Vladimir Lenin');

    expect(lenin.getAttribute('data-status')).toBe('indicativa');
    expect(lenin.querySelector('.status-tag')?.textContent).toContain('Indicativa · 1 afirmação');
    expect(lenin.querySelectorAll('.marker')).toHaveLength(1);
    expect(lenin.querySelector('.claims-method')?.textContent).toContain('pista de leitura');
  });

  it('shows an explicit empty message when no sourced claims exist', () => {
    const { root } = render([{ id: 'person-none', title: 'Sem registros' }], []);

    expect(root.querySelector('.spectrum')).toBeNull();
    expect(root.querySelector('.no-evidence')?.textContent).toContain('Nenhum valor foi atribuído');
  });

  it('explains statuses, center meaning and claim classifications in the scale legend', () => {
    const { root } = render(
      [{ id: 'person-luxemburg', title: 'Rosa Luxemburgo' }],
      [claim('x', 'person-luxemburg', 'revolucao', -0.8, 'alta', ['s1'])],
    );

    expect(root.querySelector('.how-to-read__scale')?.textContent).toContain('centro');
    expect(root.querySelector('.how-to-read__scale')?.textContent).toContain('nunca neutralidade');
    expect(root.querySelector('.how-to-read__kinds')?.textContent).toContain('Tese atribuída');
  });
});
