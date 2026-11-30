import type { AssetLicense, KnowledgeGraph } from '@core/content/models/content-schema';
import type { IdeologyPage } from '@ideologies/models/ideology-page.schema';

/** Same contract used by record cards and the context sheet. */
function reproducible(asset: AssetLicense): boolean {
  return (
    asset.status === 'known' &&
    asset.reproduction === 'allowed' &&
    !!asset.license &&
    !!asset.licenseUrl &&
    !!asset.attribution &&
    !!asset.filePageUrl
  );
}

/** Opening assets reserved before chapter cards, so the same picture is not used twice by accident. */
export function curatedOpeningAssets(page: IdeologyPage, graph: KnowledgeGraph): Set<string> {
  const entries = page.poster?.figures ?? [];
  const entities = new Set(graph.atlases.flatMap((atlas) => atlas.entities.map((e) => e.id)));
  const assets = new Map(
    graph.atlases.flatMap((atlas) => atlas.assetLicenses.map((asset) => [asset.id, asset])),
  );
  const used = new Set<string>();
  for (const entry of entries) {
    const asset = assets.get(entry.assetId);
    if (!entities.has(entry.entityId) || asset?.entityId !== entry.entityId) continue;
    if (reproducible(asset)) used.add(asset.assetPath);
  }
  return used;
}
