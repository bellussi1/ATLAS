/**
 * Builds a self-contained, minimal `readingBundle`-shaped package for a single reading route
 * (`/leitura/:slug`), so opening a reading does not download all 24 collections (~23 MB).
 */
/** Collections too large to bundle in full on a single reading route; scoped to used entities and 1-hop neighbors. */
const SHARED_LARGE_ATLAS_IDS = new Set(['atlas-verbetes-citados']);

export function buildReadingPackage({
  slug,
  page,
  supplement,
  graph,
  leanSearch,
  adjacency,
  layouts,
}) {
  const usesSharedLargeAtlas = SHARED_LARGE_ATLAS_IDS.has(page.atlasId);
  const requiredAtlasIds = new Set(usesSharedLargeAtlas ? [] : [page.atlasId]);
  if (
    slug === 'marxismo' ||
    page.chapters.some((chapter) => chapter.blocks.some((block) => block.type === 'value-debate'))
  ) {
    requiredAtlasIds.add('atlas-marx-valor');
  }

  const referencedEntityIds = new Set();
  const referencedSourceIds = new Set((supplement.sources ?? []).map((source) => source.id));
  const referencedEvidenceIds = new Set();
  const referencedAssetIds = new Set();

  if (page.portrait) {
    referencedEntityIds.add(page.portrait.entityId);
    referencedAssetIds.add(page.portrait.assetId);
  }
  for (const figure of page.poster.figures) {
    referencedEntityIds.add(figure.entityId);
    referencedAssetIds.add(figure.assetId);
  }
  for (const edge of supplement.edges ?? []) {
    referencedEntityIds.add(edge.from);
    referencedEntityIds.add(edge.to);
    for (const sourceId of edge.sources ?? []) referencedSourceIds.add(sourceId);
  }
  for (const position of supplement.positions ?? []) {
    referencedEntityIds.add(position.entityId);
    for (const sourceId of position.sourceIds ?? []) referencedSourceIds.add(sourceId);
  }

  for (const chapter of page.chapters) {
    for (const sourceId of chapter.sourceIds ?? []) referencedSourceIds.add(sourceId);
    if (chapter.review) {
      for (const sourceId of chapter.review.sourceIds ?? []) referencedSourceIds.add(sourceId);
      for (const item of chapter.review.revisit ?? []) referencedEntityIds.add(item.entityId);
    }
    for (const block of chapter.blocks) {
      for (const entityId of block.entityIds ?? []) referencedEntityIds.add(entityId);
      for (const sourceId of block.sourceIds ?? []) referencedSourceIds.add(sourceId);
      if (block.type === 'atlas') referencedEntityIds.add(block.rootEntityId);
      if (block.type === 'reading-path') {
        for (const work of block.works) {
          if (work.entityId) referencedEntityIds.add(work.entityId);
        }
      }
      if (block.type === 'chronology') {
        for (const markerId of block.markerIds) referencedEntityIds.add(markerId);
      }
      if (block.type === 'value-debate') {
        for (const id of [
          'work-wealth-of-nations',
          'person-adam-smith',
          'concept-trabalho-socialmente-necessario',
          'work-capital-volume-i',
          'person-karl-marx',
        ]) {
          referencedEntityIds.add(id);
        }
      }
      const items =
        block.type === 'explorations'
          ? block.items
          : block.type === 'debate'
            ? block.topics.flatMap((topic) => [
                topic.defence,
                topic.criticism,
                topic.response,
                topic.limits,
              ])
            : [];
      for (const item of items) {
        for (const entityId of item.entityIds) referencedEntityIds.add(entityId);
        for (const sourceId of item.sourceIds) referencedSourceIds.add(sourceId);
      }
    }
  }

  for (const atlas of graph.atlases) {
    if (!requiredAtlasIds.has(atlas.id)) continue;
    for (const entity of atlas.entities) referencedEntityIds.add(entity.id);
    for (const relation of atlas.relations) {
      referencedEntityIds.add(relation.fromEntityId);
      referencedEntityIds.add(relation.toEntityId);
      for (const evidenceId of relation.evidenceIds ?? []) referencedEvidenceIds.add(evidenceId);
      for (const evidence of relation.evidence ?? []) {
        if (evidence.sourceId) referencedSourceIds.add(evidence.sourceId);
      }
    }
  }

  const scopedRelations = [];
  const scopedRelationIds = new Set();
  if (usesSharedLargeAtlas) {
    const sharedAtlas = graph.atlases.find((atlas) => atlas.id === page.atlasId);
    if (sharedAtlas) {
      const seedEntityIds = new Set(referencedEntityIds);
      for (const relation of sharedAtlas.relations) {
        if (!seedEntityIds.has(relation.fromEntityId) && !seedEntityIds.has(relation.toEntityId)) {
          continue;
        }
        scopedRelations.push(relation);
        scopedRelationIds.add(relation.id);
        referencedEntityIds.add(relation.fromEntityId);
        referencedEntityIds.add(relation.toEntityId);
        for (const evidenceId of relation.evidenceIds ?? []) referencedEvidenceIds.add(evidenceId);
        for (const evidence of relation.evidence ?? []) {
          if (evidence.sourceId) referencedSourceIds.add(evidence.sourceId);
        }
      }
    }
  }

  // Entities matched only by title/alias in prose only need identity + summary for hover tooltips.
  const hoverEntityIds = new Set();
  const pageTextLower = JSON.stringify(page).toLocaleLowerCase('pt-BR');
  for (const atlas of graph.atlases) {
    if (requiredAtlasIds.has(atlas.id)) continue;
    for (const entity of atlas.entities) {
      if (referencedEntityIds.has(entity.id)) continue;
      if (
        entity.title.length >= 4 &&
        pageTextLower.includes(entity.title.toLocaleLowerCase('pt-BR'))
      ) {
        hoverEntityIds.add(entity.id);
        continue;
      }
      if (
        entity.aliases?.some(
          (alias) => alias.length >= 4 && pageTextLower.includes(alias.toLocaleLowerCase('pt-BR')),
        )
      ) {
        hoverEntityIds.add(entity.id);
      }
    }
  }

  const allEntityIds = new Set([...referencedEntityIds, ...hoverEntityIds]);

  for (const atlas of graph.atlases) {
    const includeAtlas = requiredAtlasIds.has(atlas.id);
    for (const entity of atlas.entities) {
      if (!includeAtlas && !allEntityIds.has(entity.id)) continue;
      for (const countryId of entity.regimeProfile?.countryIds ?? []) {
        allEntityIds.add(countryId);
      }
    }
  }

  const allProfileEvidenceIds = new Set();
  for (const atlas of graph.atlases) {
    const includeAtlas = requiredAtlasIds.has(atlas.id);
    for (const entity of atlas.entities) {
      if (!includeAtlas && !allEntityIds.has(entity.id)) continue;
      for (const evidenceId of entity.countryProfile?.evidenceIds ?? []) {
        allProfileEvidenceIds.add(evidenceId);
      }
      for (const classification of entity.regimeProfile?.classifications ?? []) {
        for (const evidenceId of classification.evidenceIds ?? []) {
          allProfileEvidenceIds.add(evidenceId);
        }
      }
    }
  }

  for (const atlas of graph.atlases) {
    for (const evidence of atlas.evidences ?? []) {
      if (allProfileEvidenceIds.has(evidence.id) || referencedEvidenceIds.has(evidence.id)) {
        referencedSourceIds.add(evidence.sourceId);
      }
    }
  }

  const atlases = [];
  for (const atlas of graph.atlases) {
    if (requiredAtlasIds.has(atlas.id)) {
      atlases.push(atlas);
      continue;
    }
    // A source cited by the reading can live in a collection none of whose entities the reading
    // names; keep one entity of that collection (lean, without claims), preferably the one whose
    // claims cite the source, so the collection stays valid and the bibliography resolves.
    const sourceOwnerIds = new Set();
    if (
      !atlas.entities.some((entity) => allEntityIds.has(entity.id)) &&
      atlas.sources.some((source) => referencedSourceIds.has(source.id))
    ) {
      const evidenceSource = new Map(
        (atlas.evidences ?? []).map((evidence) => [evidence.id, evidence.sourceId]),
      );
      const atlasEntityIds = new Set(atlas.entities.map((entity) => entity.id));
      const owner = atlas.claims.find(
        (claim) =>
          atlasEntityIds.has(claim.entityId) &&
          [
            ...(claim.sourceIds ?? []),
            ...(claim.evidenceIds ?? []).map((id) => evidenceSource.get(id)),
          ].some((id) => referencedSourceIds.has(id)),
      );
      const ownerId = owner?.entityId ?? atlas.entities[0]?.id;
      if (ownerId) sourceOwnerIds.add(ownerId);
    }
    const entities = atlas.entities
      .filter((entity) => allEntityIds.has(entity.id) || sourceOwnerIds.has(entity.id))
      .map((entity) => ({
        ...entity,
        sections: entity.sections.slice(0, 1).map((section) => ({
          ...section,
          body: section.title,
        })),
        ...(referencedEntityIds.has(entity.id) ? {} : { claimIds: [] }),
      }));
    const explicitClaimIds = new Set(
      entities.flatMap((entity) =>
        referencedEntityIds.has(entity.id) ? (entity.claimIds ?? []) : [],
      ),
    );
    const profileEvidenceIds = new Set(
      entities.flatMap((entity) => [
        ...(entity.countryProfile?.evidenceIds ?? []),
        ...(entity.regimeProfile?.classifications ?? []).flatMap(
          (classification) => classification.evidenceIds ?? [],
        ),
      ]),
    );
    const claims = atlas.claims.filter(
      (claim) =>
        explicitClaimIds.has(claim.id) ||
        (claim.evidenceIds ?? []).some((id) => profileEvidenceIds.has(id)),
    );
    const claimIds = new Set(claims.map((claim) => claim.id));
    const evidenceIds = new Set([
      ...claims.flatMap((claim) => claim.evidenceIds ?? []),
      ...profileEvidenceIds,
      ...allProfileEvidenceIds,
      ...referencedEvidenceIds,
    ]);
    const evidences = (atlas.evidences ?? []).filter((evidence) => evidenceIds.has(evidence.id));
    const citations = (atlas.citations ?? []).filter((citation) =>
      evidenceIds.has(citation.evidenceId),
    );
    const reviews = (atlas.reviews ?? []).filter((review) => claimIds.has(review.claimId));
    const claimSourceIds = new Set([
      ...claims.flatMap((claim) => claim.sourceIds),
      ...evidences.map((evidence) => evidence.sourceId),
    ]);
    const sources = atlas.sources.filter(
      (source) => referencedSourceIds.has(source.id) || claimSourceIds.has(source.id),
    );
    const assetLicenses = atlas.assetLicenses.filter(
      (asset) =>
        referencedAssetIds.has(asset.id) ||
        (asset.entityId ? referencedEntityIds.has(asset.entityId) : false),
    );
    const atlasRelations = usesSharedLargeAtlas && atlas.id === page.atlasId ? scopedRelations : [];
    // Without entities a collection is invalid; its cited sources are duplicated in another one.
    if (entities.length) {
      atlases.push({
        ...atlas,
        entities,
        entityIds: entities.map((entity) => entity.id),
        claims,
        evidences,
        citations,
        reviews,
        sources,
        assetLicenses,
        relations: atlasRelations,
      });
    }
  }

  const packageAdjacency = {};
  for (const [entityId, relations] of Object.entries(adjacency)) {
    if (!referencedEntityIds.has(entityId)) continue;
    const filtered = relations.filter(
      (relation) =>
        requiredAtlasIds.has(relation.atlasId) ||
        (usesSharedLargeAtlas &&
          relation.atlasId === page.atlasId &&
          scopedRelationIds.has(relation.relationId)),
    );
    if (filtered.length) packageAdjacency[entityId] = filtered;
  }

  const search = leanSearch.filter((entry) => referencedEntityIds.has(entry.id));

  return {
    graph: {
      id: graph.id,
      version: graph.version,
      updatedAt: graph.updatedAt,
      atlases,
    },
    search,
    adjacency: packageAdjacency,
    layouts,
    ideologies: { [slug]: { page, supplement } },
  };
}
