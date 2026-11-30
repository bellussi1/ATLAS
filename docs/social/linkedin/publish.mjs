#!/usr/bin/env node
/**
 * Publicação de um post da série no LinkedIn, via API oficial (Posts + Documents).
 *
 *   node docs/social/linkedin/publish.mjs --post 01-itinerarios --dry-run
 *   node docs/social/linkedin/publish.mjs --post 01-itinerarios --publish
 *
 * Requer um app aprovado no LinkedIn com o escopo `w_member_social` (perfil) ou
 * `w_organization_social` (página) e as variáveis:
 *
 *   LINKEDIN_ACCESS_TOKEN   token OAuth do autor
 *   LINKEDIN_AUTHOR_URN     urn:li:person:... ou urn:li:organization:...
 *   LINKEDIN_VERSION        opcional, padrão 202611 (formato AAAAMM)
 *
 * Vídeo MP4 no lugar do PDF (a pasta do post só precisa do `post.txt`):
 *
 *   node docs/social/linkedin/publish.mjs --post 15-video-atlas-geral --video <arquivo.mp4> --dry-run
 *   node docs/social/linkedin/publish.mjs --post 15-video-atlas-geral --video <arquivo.mp4> --publish
 *
 * Sem `--publish`, nada sai da máquina: o padrão é `--dry-run`, que valida o texto,
 * o carrossel e monta o payload. O token nunca é gravado em disco nem impresso.
 */
import { execFile } from 'node:child_process';
import { open, readFile, stat, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { promisify } from 'node:util';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

import { parsePostFile, validateNaturalText, validatePostText } from './schedule.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const API = 'https://api.linkedin.com/rest';
const DEFAULT_VERSION = '202611';
const MAX_COMMENTARY = 3000;
const execFileAsync = promisify(execFile);

const headers = (token, version) => ({
  authorization: `Bearer ${token}`,
  'content-type': 'application/json',
  'x-restli-protocol-version': '2.0.0',
  'linkedin-version': version,
});

async function readPost(folder) {
  const postDir = resolve(here, 'posts', folder);
  const postPath = join(postDir, 'post.txt');
  const post = parsePostFile(await readFile(postPath, 'utf8'));
  const validation = validatePostText(post.text);
  const pdfPath = join(postDir, 'carrossel.pdf');
  let pdf = null;
  try {
    const info = await stat(pdfPath);
    pdf = { path: pdfPath, bytes: info.size };
  } catch {
    pdf = null;
  }
  return { postDir, post, validation, pdf };
}

/**
 * A API de Posts interpreta `commentary` como "little text format": caracteres
 * reservados sem escape (como "(" ou "_") truncam o texto ali, e tudo depois some
 * (links e hashtags inclusive). Por isso o texto vai escapado e as hashtags viram
 * o template `{hashtag|\#|Nome}`.
 */
export function escapeLittleText(text) {
  return text.replace(/[\\|{}@[\]()<>#*_~]/g, (char) => `\\${char}`);
}

function formatHashtags(hashtags) {
  return hashtags
    .split(/\s+/)
    .filter(Boolean)
    .map((tag) => `{hashtag|\\#|${tag.replace(/^#/, '')}}`)
    .join(' ');
}

export function buildCommentary(post, includeHashtags = true) {
  const hashtags = includeHashtags ? formatHashtags(post.hashtags.trim()) : '';
  return [escapeLittleText(post.text.trim()), hashtags].filter(Boolean).join('\n\n');
}

/** Corrige o texto de um post já publicado (PARTIAL_UPDATE do commentary). */
export async function updateCommentary({ token, version, postUrn, commentary }) {
  const response = await fetch(`${API}/posts/${encodeURIComponent(postUrn)}`, {
    method: 'POST',
    headers: { ...headers(token, version), 'x-restli-method': 'PARTIAL_UPDATE' },
    body: JSON.stringify({ patch: { $set: { commentary } } }),
  });
  if (!response.ok) throw new Error(await linkedinError(response));
}

async function linkedinError(response) {
  const body = await response.text().catch(() => '');
  return `LinkedIn ${response.status}: ${body.slice(0, 600) || response.statusText}`;
}

/** Sobe o PDF como Documento e devolve o URN pronto para o post. */
export async function uploadDocument({ token, owner, version, pdfPath }) {
  const init = await fetch(`${API}/documents?action=initializeUpload`, {
    method: 'POST',
    headers: headers(token, version),
    body: JSON.stringify({ initializeUploadRequest: { owner } }),
  });
  if (!init.ok) throw new Error(await linkedinError(init));
  const initialized = await init.json();
  const uploadUrl = initialized.value?.uploadUrl;
  const documentUrn = initialized.value?.document;
  if (!uploadUrl || !documentUrn) throw new Error('LinkedIn não devolveu uploadUrl/document');

  const binary = await readFile(pdfPath);
  const upload = await fetch(uploadUrl, {
    method: 'PUT',
    headers: {
      authorization: `Bearer ${token}`,
      'content-type': 'application/pdf',
    },
    body: binary,
  });
  if (!upload.ok) throw new Error(await linkedinError(upload));

  // O processamento é assíncrono; espera o documento ficar AVAILABLE.
  for (let attempt = 0; attempt < 20; attempt += 1) {
    const check = await fetch(`${API}/documents/${encodeURIComponent(documentUrn)}`, {
      headers: headers(token, version),
    });
    if (check.ok) {
      const document = await check.json();
      if (document.status === 'AVAILABLE') return { documentUrn, status: document.status };
      if (document.status === 'PROCESSING_FAILED') {
        throw new Error('LinkedIn recusou o PDF (PROCESSING_FAILED)');
      }
    }
    await new Promise((resolveWait) => setTimeout(resolveWait, 1500));
  }
  throw new Error('Documento ainda em processamento após 30 s; publique manualmente ou repita');
}

const MAX_VIDEO_BYTES = 500 * 1024 * 1024;
const MIN_VIDEO_SECONDS = 3;
const MAX_VIDEO_SECONDS = 30 * 60;

/**
 * Confere o MP4 sem enviar nada: extensão, assinatura `ftyp`, tamanho e, se o
 * `ffprobe` existir, dimensões e duração. Sem `ffprobe` a checagem fica como aviso.
 */
export async function inspectVideo(videoPath) {
  const issues = [];
  const warnings = [];
  const path = resolve(videoPath);
  if (!/\.mp4$/i.test(path)) issues.push('o vídeo precisa ter extensão .mp4');
  let info;
  try {
    info = await stat(path);
  } catch {
    return { path, issues: [...issues, `vídeo não encontrado: ${path}`], warnings, bytes: 0 };
  }
  if (!info.isFile()) issues.push('o caminho do vídeo não é um arquivo');
  if (info.size < 75 * 1024) issues.push('vídeo menor que 75 KB');
  if (info.size > MAX_VIDEO_BYTES) issues.push('vídeo acima de 500 MB (limite adotado aqui)');

  const handle = await open(path, 'r');
  try {
    const head = Buffer.alloc(12);
    await handle.read(head, 0, 12, 0);
    if (head.subarray(4, 8).toString('latin1') !== 'ftyp') {
      issues.push('o arquivo não tem a assinatura de um MP4 (ftyp)');
    }
  } finally {
    await handle.close();
  }

  let probe = null;
  try {
    const { stdout } = await execFileAsync(
      'ffprobe',
      [
        '-v',
        'error',
        '-select_streams',
        'v:0',
        '-show_entries',
        'stream=codec_name,width,height:format=duration',
        '-of',
        'json',
        path,
      ],
      { timeout: 20_000 },
    );
    const parsed = JSON.parse(stdout);
    const stream = parsed.streams?.[0];
    const duration = Number(parsed.format?.duration);
    if (stream && Number.isFinite(duration)) {
      probe = {
        codec: stream.codec_name,
        width: stream.width,
        height: stream.height,
        seconds: Math.round(duration * 10) / 10,
      };
    }
  } catch {
    warnings.push('ffprobe indisponível: dimensões e duração não conferidas');
  }
  if (probe) {
    if (probe.codec !== 'h264') warnings.push(`codec ${probe.codec} (esperado h264)`);
    if (probe.seconds < MIN_VIDEO_SECONDS || probe.seconds > MAX_VIDEO_SECONDS) {
      issues.push(`duração ${probe.seconds}s fora de ${MIN_VIDEO_SECONDS}s a 30 min`);
    }
    if (probe.width < 256 || probe.height < 144) issues.push('resolução abaixo de 256x144');
  }
  return { path, bytes: info.size, probe, issues, warnings };
}

/** Corpo do `initializeUpload` de vídeo (também mostrado no dry-run). */
export function buildVideoInitBody({ owner, bytes }) {
  return {
    initializeUploadRequest: {
      owner,
      fileSizeBytes: bytes,
      uploadCaptions: false,
      uploadThumbnail: false,
    },
  };
}

/**
 * Sobe o MP4 pela API de Vídeos: initializeUpload, PUT de cada parte (4 MB),
 * finalizeUpload com os ETags e espera o status AVAILABLE.
 */
export async function uploadVideo({ token, owner, version, videoPath, bytes }) {
  const init = await fetch(`${API}/videos?action=initializeUpload`, {
    method: 'POST',
    headers: headers(token, version),
    body: JSON.stringify(buildVideoInitBody({ owner, bytes })),
  });
  if (!init.ok) throw new Error(await linkedinError(init));
  const value = (await init.json()).value ?? {};
  const { video: videoUrn, uploadToken = '', uploadInstructions } = value;
  if (!videoUrn || !Array.isArray(uploadInstructions) || uploadInstructions.length === 0) {
    throw new Error('LinkedIn não devolveu video/uploadInstructions');
  }

  const binary = await readFile(videoPath);
  const partIds = [];
  for (const part of uploadInstructions) {
    const chunk = binary.subarray(part.firstByte, part.lastByte + 1);
    const upload = await fetch(part.uploadUrl, {
      method: 'PUT',
      headers: { 'content-type': 'application/octet-stream' },
      body: chunk,
    });
    if (!upload.ok) throw new Error(await linkedinError(upload));
    const etag = upload.headers.get('etag');
    if (!etag) throw new Error('LinkedIn não devolveu ETag para uma parte do vídeo');
    partIds.push(etag.replace(/^"|"$/g, ''));
  }

  const finalize = await fetch(`${API}/videos?action=finalizeUpload`, {
    method: 'POST',
    headers: headers(token, version),
    body: JSON.stringify({
      finalizeUploadRequest: { video: videoUrn, uploadToken, uploadedPartIds: partIds },
    }),
  });
  if (!finalize.ok) throw new Error(await linkedinError(finalize));

  for (let attempt = 0; attempt < 60; attempt += 1) {
    const check = await fetch(`${API}/videos/${encodeURIComponent(videoUrn)}`, {
      headers: headers(token, version),
    });
    if (check.ok) {
      const video = await check.json();
      if (video.status === 'AVAILABLE') return { videoUrn, status: video.status };
      if (video.status === 'PROCESSING_FAILED') {
        throw new Error('LinkedIn recusou o vídeo (PROCESSING_FAILED)');
      }
    }
    await new Promise((resolveWait) => setTimeout(resolveWait, 3000));
  }
  throw new Error('Vídeo ainda em processamento após 3 min; confira no LinkedIn e repita');
}

/** Validação do perfil Acervo USP: outro site, sem exigir GitHub. */
export function validateAcervoText(text, hashtags) {
  const issues = [];
  const site = /https:\/\/acervousp\.bellussi\.dev\/\S*/.exec(text)?.[0] ?? '';
  if (!site) issues.push('falta o link do Acervo USP');
  else {
    let url = null;
    try {
      url = new URL(site);
    } catch {
      issues.push('link do Acervo USP inválido');
    }
    if (url) {
      if (url.origin !== 'https://acervousp.bellussi.dev') issues.push('origem do link inesperada');
      if (!url.pathname.endsWith('/')) issues.push('o link precisa de barra final antes do UTM');
      if (url.searchParams.get('utm_source') !== 'linkedin')
        issues.push('falta utm_source=linkedin');
    }
  }
  const atlas = /https:\/\/atlas\.bellussi\.dev\/\S*/.exec(text)?.[0] ?? '';
  if (!atlas || atlas.includes('?')) issues.push('link do ATLAS ausente ou com parâmetros');
  const portfolio = /https:\/\/bellussi\.dev\/\S*/.exec(text)?.[0] ?? '';
  if (!portfolio || portfolio.includes('?')) issues.push('link do portfólio ausente ou com parâmetros');
  if (/[—–]/.test(text)) issues.push('travessão no texto');
  if (/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(text)) issues.push('emoji no texto');
  if (/\bissues?\b/i.test(text)) issues.push('menção a issue');
  const tags = hashtags.split(/\s+/).filter(Boolean);
  if (tags.length < 3 || tags.length > 5) issues.push(`${tags.length} hashtags (precisa de 3 a 5)`);
  return { issues, links: { site, atlas, portfolio } };
}

/** Perfil atlas-link-unico: só o link do ATLAS com UTM é obrigatório; GitHub é opcional e limpo. */
export function validateAtlasSingleLink(text, hashtags) {
  const issues = [];
  const site = /https:\/\/atlas\.bellussi\.dev\/\S*/.exec(text)?.[0] ?? '';
  if (!site) issues.push('falta o link do ATLAS com UTM');
  else {
    let url = null;
    try {
      url = new URL(site);
    } catch {
      issues.push('link do ATLAS inválido');
    }
    if (url) {
      if (!url.pathname.endsWith('/')) issues.push('o link precisa de barra final antes do UTM');
      if (url.searchParams.get('utm_source') !== 'linkedin')
        issues.push('falta utm_source=linkedin');
    }
  }
  const github = /https:\/\/github\.com\/bellussi1\/ATLAS\S*/.exec(text)?.[0] ?? '';
  if (github.includes('?')) issues.push('link do GitHub com parâmetros');
  const urls = text.match(/https?:\/\/\S+/g) ?? [];
  if (urls.length > 2) issues.push(`${urls.length} links (máximo 2: ATLAS e, opcional, GitHub)`);
  if (/[—–]/.test(text)) issues.push('travessão no texto');
  if (/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(text)) issues.push('emoji no texto');
  if (/\bissues?\b/i.test(text)) issues.push('menção a issue');
  const tags = hashtags.split(/\s+/).filter(Boolean);
  if (tags.length < 3 || tags.length > 5) issues.push(`${tags.length} hashtags (precisa de 3 a 5)`);
  return { issues, links: { site, ...(github ? { github } : {}) } };
}

/** Confere os PNG/JPEG de um post com várias imagens. */
export async function inspectImages(paths) {
  const issues = [];
  const files = [];
  if (paths.length < 2 || paths.length > 20)
    issues.push(`${paths.length} imagens (precisa de 2 a 20)`);
  for (const raw of paths) {
    const path = resolve(raw);
    let info;
    try {
      info = await stat(path);
    } catch {
      issues.push(`imagem não encontrada: ${path}`);
      continue;
    }
    const buf = await readFile(path);
    const isPng = buf.subarray(0, 8).toString('hex') === '89504e470d0a1a0a';
    const isJpg = buf[0] === 0xff && buf[1] === 0xd8;
    if (!isPng && !isJpg) issues.push(`formato inválido (não é PNG/JPEG): ${path}`);
    if (info.size > 8 * 1024 * 1024) issues.push(`imagem acima de 8 MB: ${path}`);
    files.push({
      path,
      bytes: info.size,
      width: isPng ? buf.readUInt32BE(16) : null,
      height: isPng ? buf.readUInt32BE(20) : null,
      type: isPng ? 'image/png' : 'image/jpeg',
    });
  }
  return { files, issues };
}

/** Sobe uma imagem pela API de Imagens e devolve o URN pronto. */
export async function uploadImage({ token, owner, version, file }) {
  const init = await fetch(`${API}/images?action=initializeUpload`, {
    method: 'POST',
    headers: headers(token, version),
    body: JSON.stringify({ initializeUploadRequest: { owner } }),
  });
  if (!init.ok) throw new Error(await linkedinError(init));
  const value = (await init.json()).value ?? {};
  if (!value.uploadUrl || !value.image) throw new Error('LinkedIn não devolveu uploadUrl/image');
  const upload = await fetch(value.uploadUrl, {
    method: 'PUT',
    headers: { authorization: `Bearer ${token}`, 'content-type': file.type },
    body: await readFile(file.path),
  });
  if (!upload.ok) throw new Error(await linkedinError(upload));
  for (let attempt = 0; attempt < 20; attempt += 1) {
    const check = await fetch(`${API}/images/${encodeURIComponent(value.image)}`, {
      headers: headers(token, version),
    });
    if (check.ok) {
      const status = (await check.json()).status;
      if (status === 'AVAILABLE') return value.image;
      if (status === 'PROCESSING_FAILED') throw new Error('LinkedIn recusou a imagem');
    } else if (check.status === 403) {
      await new Promise((r) => setTimeout(r, 4000)); // sem permissão de leitura: espera e segue
      return value.image;
    }
    await new Promise((r) => setTimeout(r, 1500));
  }
  throw new Error('Imagem ainda em processamento após 30 s');
}

/** Cria o post; devolve o URN retornado em `x-restli-id`. */
export async function createPost({
  token,
  author,
  version,
  commentary,
  documentUrn,
  title,
  content,
}) {
  const payload = {
    author,
    commentary,
    visibility: 'PUBLIC',
    distribution: {
      feedDistribution: 'MAIN_FEED',
      targetEntities: [],
      thirdPartyDistributionChannels: [],
    },
    lifecycleState: 'PUBLISHED',
    isReshareDisabledByAuthor: false,
    ...(content
      ? { content }
      : documentUrn
        ? { content: { media: { title: title.slice(0, 100), id: documentUrn } } }
        : {}),
  };
  const response = await fetch(`${API}/posts`, {
    method: 'POST',
    headers: headers(token, version),
    body: JSON.stringify(payload),
  });
  if (!response.ok) throw new Error(await linkedinError(response));
  return {
    postUrn: response.headers.get('x-restli-id') ?? null,
    payload,
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const { values } = parseArgs({
    options: {
      post: { type: 'string' },
      publish: { type: 'boolean', default: false },
      'dry-run': { type: 'boolean', default: false },
      video: { type: 'string' },
      images: { type: 'string' },
      profile: { type: 'string' },
      'text-only': { type: 'boolean', default: false },
      'no-hashtags': { type: 'boolean', default: false },
      'fix-published': { type: 'boolean', default: false },
    },
  });

  try {
    if (!values.post) throw new Error('informe --post <pasta>, por exemplo 10-mapa');
    const { postDir, post, validation, pdf } = await readPost(values.post);
    const commentary = buildCommentary(post, !values['no-hashtags']);
    if (values.profile === 'acervo-usp') {
      const acervo = validateAcervoText(post.text, post.hashtags);
      validation.issues = acervo.issues;
      validation.links = acervo.links;
    } else if (values.profile === 'atlas-natural') {
      const natural = validateNaturalText(post.text, post.hashtags);
      validation.issues = natural.issues;
      validation.links = natural.links;
      if (!pdf) validation.issues.push('carrossel.pdf ausente');
      else {
        const head = (await readFile(pdf.path)).toString('latin1');
        if (!head.startsWith('%PDF')) validation.issues.push('carrossel.pdf inválido (sem cabeçalho %PDF)');
        if (!/\/Count 4\b/.test(head)) validation.issues.push('carrossel.pdf sem 4 páginas');
        if (pdf.bytes > 20 * 1024 * 1024) validation.issues.push('carrossel.pdf acima de 20 MB');
      }
    } else if (values.profile === 'atlas-link-unico') {
      const single = validateAtlasSingleLink(post.text, post.hashtags);
      validation.issues = single.issues;
      validation.links = single.links;
    } else if (values.profile) {
      throw new Error(`perfil desconhecido: ${values.profile}`);
    }

    if (validation.issues.length > 0) {
      throw new Error(`post reprovado na checagem: ${validation.issues.join('; ')}`);
    }
    if (!commentary) throw new Error('texto do post vazio');
    if (commentary.length > MAX_COMMENTARY) {
      throw new Error(`texto com ${commentary.length} caracteres; limite ${MAX_COMMENTARY}`);
    }
    if (values.video && values['text-only']) {
      throw new Error('--video e --text-only não combinam');
    }
    let images = null;
    if (values.images) {
      if (values.video) throw new Error('--images e --video não combinam');
      images = await inspectImages(values.images.split(',').map((x) => x.trim()));
      if (images.issues.length > 0) {
        throw new Error(`imagens reprovadas na checagem: ${images.issues.join('; ')}`);
      }
    }
    let video = null;
    if (images) {
      // post com imagens não usa PDF
    } else if (values.video) {
      video = await inspectVideo(values.video);
      if (video.issues.length > 0) {
        throw new Error(`vídeo reprovado na checagem: ${video.issues.join('; ')}`);
      }
    } else if (!values['text-only'] && !pdf) {
      throw new Error('carrossel.pdf ausente; rode render-carousels.mjs ou use --text-only');
    }

    const token = process.env.LINKEDIN_ACCESS_TOKEN;
    const author = process.env.LINKEDIN_AUTHOR_URN;
    const version = process.env.LINKEDIN_VERSION || DEFAULT_VERSION;
    const dryRun = !values.publish;

    console.log(`[linkedin] ${values.post} — ${post.title}`);
    console.log(`  texto: ${commentary.length}/${MAX_COMMENTARY} caracteres`);
    console.log(`  links: ${JSON.stringify(validation.links)}`);
    if (images) {
      for (const f of images.files) {
        console.log(`  imagem: ${f.path} (${f.bytes} bytes, ${f.width}x${f.height}, ${f.type})`);
      }
    } else if (video) {
      const { probe } = video;
      console.log(
        `  vídeo: ${video.path} (${video.bytes} bytes${
          probe ? `, ${probe.width}x${probe.height}, ${probe.seconds}s, ${probe.codec}` : ''
        })`,
      );
      for (const warning of video.warnings) console.log(`  aviso: ${warning}`);
    } else {
      console.log(
        `  documento: ${values['text-only'] ? 'não' : pdf ? `${pdf.bytes} bytes` : 'ausente'}`,
      );
    }
    console.log(`  author: ${author ?? '(LINKEDIN_AUTHOR_URN não definido)'}`);
    console.log(`  versão da API: ${version}`);

    if (values['fix-published']) {
      if (!token) throw new Error('defina LINKEDIN_ACCESS_TOKEN para corrigir o post publicado');
      const record = JSON.parse(await readFile(join(postDir, 'publicacao.json'), 'utf8'));
      if (!record.postUrn) throw new Error('publicacao.json sem postUrn');
      await updateCommentary({ token, version, postUrn: record.postUrn, commentary });
      await writeFile(
        join(postDir, 'publicacao.json'),
        `${JSON.stringify({ ...record, textoCorrigidoEm: new Date().toISOString() }, null, 2)}\n`,
        'utf8',
      );
      console.log(`\n[linkedin] texto corrigido em ${record.postUrn}`);
    } else if (dryRun) {
      if (images) {
        console.log('\n  payload do post (POST /rest/posts), imagens vêm do upload (/rest/images):');
        console.log(
          JSON.stringify({
            author: author ?? 'urn:li:person:<LINKEDIN_AUTHOR_URN>',
            commentary: `${commentary.slice(0, 80)}... (${commentary.length} caracteres)`,
            visibility: 'PUBLIC',
            lifecycleState: 'PUBLISHED',
            content: {
              multiImage: {
                images: images.files.map((_, i) => ({
                  id: `urn:li:image:<upload ${i + 1}>`,
                  altText: `Tela ${i + 1} de ${images.files.length}`,
                })),
              },
            },
          }),
        );
      }
      if (video) {
        const owner = author ?? 'urn:li:person:<LINKEDIN_AUTHOR_URN>';
        console.log('\n  payload initializeUpload (POST /rest/videos?action=initializeUpload):');
        console.log(JSON.stringify(buildVideoInitBody({ owner, bytes: video.bytes })));
        console.log(`  partes previstas (4 MB): ${Math.ceil(video.bytes / (4 * 1024 * 1024))}`);
        console.log('  payload do post (POST /rest/posts), content.media.id vem do upload:');
        console.log(
          JSON.stringify({
            author: owner,
            commentary: `${commentary.slice(0, 80)}... (${commentary.length} caracteres)`,
            visibility: 'PUBLIC',
            lifecycleState: 'PUBLISHED',
            content: {
              media: {
                title: (post.title || values.post).slice(0, 100),
                id: 'urn:li:video:<upload>',
              },
            },
          }),
        );
      }
      console.log('\n[dry-run] Nada foi enviado. Use --publish com as credenciais para publicar.');
      process.exitCode = 0;
    } else {
      if (!token || !author) {
        throw new Error(
          'defina LINKEDIN_ACCESS_TOKEN e LINKEDIN_AUTHOR_URN; sem eles não há publicação',
        );
      }
      let documentUrn = null;
      let videoUrn = null;
      let content;
      const imageUrns = [];
      if (images) {
        for (const [i, file] of images.files.entries()) {
          console.log(`[linkedin] enviando imagem ${i + 1}/${images.files.length}...`);
          imageUrns.push(await uploadImage({ token, owner: author, version, file }));
        }
        content = {
          multiImage: {
            images: imageUrns.map((id, i) => ({
              id,
              altText: (post.meta['alt'] ?? `Tela ${i + 1} de ${imageUrns.length}`).slice(0, 4086),
            })),
          },
        };
      } else if (video) {
        console.log('[linkedin] enviando vídeo...');
        const uploaded = await uploadVideo({
          token,
          owner: author,
          version,
          videoPath: video.path,
          bytes: video.bytes,
        });
        videoUrn = uploaded.videoUrn;
        console.log(`[linkedin] vídeo pronto: ${videoUrn}`);
      } else if (!values['text-only']) {
        console.log('[linkedin] enviando documento...');
        const uploaded = await uploadDocument({
          token,
          owner: author,
          version,
          pdfPath: pdf.path,
        });
        documentUrn = uploaded.documentUrn;
        console.log(`[linkedin] documento pronto: ${documentUrn}`);
      }
      const created = await createPost({
        token,
        author,
        version,
        commentary,
        documentUrn: videoUrn ?? documentUrn, // content.media.id serve para documento e vídeo
        title: post.title || values.post,
        content,
      });
      const record = {
        folder: values.post,
        title: post.title,
        postUrn: created.postUrn,
        documentUrn,
        ...(videoUrn ? { videoUrn } : {}),
        ...(imageUrns.length ? { imageUrns } : {}),
        author,
        version,
        publishedAt: new Date().toISOString(),
        campaign: post.meta.campanha ?? null,
      };
      await writeFile(
        join(postDir, 'publicacao.json'),
        `${JSON.stringify(record, null, 2)}\n`,
        'utf8',
      );
      console.log(`\n[linkedin] publicado: ${created.postUrn ?? 'sem URN retornado'}`);
      console.log(`  registro local: ${join(postDir, 'publicacao.json')}`);
    }
  } catch (error) {
    console.error(`[linkedin] Falhou: ${error.message}`);
    process.exitCode = 1;
  }
}
