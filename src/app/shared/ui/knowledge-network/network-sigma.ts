import type { NetworkShape } from '@core/content/queries/knowledge-network';
import { MultiDirectedGraph } from 'graphology';
import Sigma from 'sigma';
import { extremityArrow } from 'sigma/rendering';
import { DEFAULT_STYLES } from 'sigma/types';

// Each glyph evaluates a signed distance in the same normalized space as Sigma's circle.
const shapes: Record<NetworkShape, string> = {
  circle: 'length(p) - r',
  hexagon: 'max(abs(p.x), dot(abs(p), vec2(0.5, 0.866))) - r * 0.86',
  diamond: '(abs(p.x) + abs(p.y) - r) * 0.707',
  square: 'max(abs(p.x), abs(p.y)) - r * 0.72',
  ring: 'abs(length(p) - r * 0.73) - r * 0.23',
  triangle: 'max(dot(vec2(abs(p.x), p.y), vec2(0.866, 0.5)), -p.y) - r * 0.50',
  bar: 'max(abs(p.x) - r * 0.94, abs(p.y) - r * 0.36)',
  shield: 'max(max(abs(p.x) - r * 0.65, p.y - r * 0.65), abs(p.x) * 0.72 - p.y - r * 0.85)',
  cross:
    'min(max(abs(p.x) - r * 0.92, abs(p.y) - r * 0.31), max(abs(p.x) - r * 0.31, abs(p.y) - r * 0.92))',
  pin: 'min(length(p - vec2(0.0, r * 0.24)) - r * 0.62, max(abs(p.x) * 1.55 - p.y - r * 0.85, p.y))',
};
const nodeShapes = Object.entries(shapes).map(([shape, distance]) => ({
  name: 'atlas_' + shape,
  glsl: 'float sdf_atlas_' + shape + '(vec2 p, float r) { return ' + distance + '; }',
}));

interface Dimensions {
  width: number;
  height: number;
}
interface CameraView {
  x: number;
  y: number;
  k: number;
}
interface Node {
  id: string;
  shape: NetworkShape;
  x: number;
  y: number;
  size: number;
  color: string;
}
interface Edge {
  id: string;
  source: string;
  target: string;
  color: string;
  active: boolean;
  directed: boolean;
}

export function createNetworkSigma(container: HTMLElement, onContextLost: () => void) {
  const events = new AbortController();
  const renderer = new Sigma(new MultiDirectedGraph(), container, {
    settings: {
      renderLabels: false,
      renderEdgeLabels: false,
      stagePadding: 0,
      itemSizesReference: 'positions',
      zoomToSizeRatioFunction: () => 1,
    },
    primitives: { nodes: { shapes: nodeShapes }, edges: { extremities: [extremityArrow()] } },
    styles: {
      stage: { background: 'transparent' },
      nodes: {
        ...DEFAULT_STYLES.nodes,
        shape: { attribute: 'shape', defaultValue: 'atlas_circle' },
      },
      edges: { ...DEFAULT_STYLES.edges, head: { attribute: 'head', defaultValue: 'none' } },
    },
  });
  container.addEventListener('webglcontextlost', onContextLost, {
    capture: true,
    signal: events.signal,
  });

  let extent = 1;
  let width = 0;
  let height = 0;
  let origin = { x: 0, y: 1 };
  let unit = 1;
  let referenceRatio = 1;

  function calibrate() {
    renderer.resize();
    const viewportOrigin = renderer.graphToViewport({ x: 0, y: 1 });
    origin = renderer.viewportToFramedGraph(viewportOrigin);
    unit = renderer.graphToViewport({ x: 1, y: 1 }).x - viewportOrigin.x;
    referenceRatio = renderer.getCamera().getState().ratio;
  }

  return {
    update(nodes: readonly Node[], edges: readonly Edge[], world: Dimensions) {
      extent = Math.max(1, world.width, world.height);
      const graph = new MultiDirectedGraph();
      for (const node of nodes) {
        graph.addNode(node.id, {
          shape: 'atlas_' + node.shape,
          x: node.x / extent,
          y: 1 - node.y / extent,
          size: node.size / extent,
          color: node.color,
        });
      }
      for (const edge of edges) {
        if (!graph.hasNode(edge.source) || !graph.hasNode(edge.target)) continue;
        graph.addDirectedEdgeWithKey(edge.id, edge.source, edge.target, {
          head: edge.directed ? 'arrow' : 'none',
          size: (edge.active ? 2.6 : 0.95) / extent,
          color: edge.color,
        });
      }
      renderer.setCustomBBox({ x: [0, 1], y: [0, 1] });
      renderer.setGraph(graph);
      calibrate();
    },
    move(view: CameraView, size: Dimensions) {
      if (width !== size.width || height !== size.height) {
        ({ width, height } = size);
        calibrate();
      }
      renderer.getCamera().setState({
        x: origin.x + (width / 2 - view.x) / (extent * view.k),
        y: origin.y - (height / 2 - view.y) / (extent * view.k),
        ratio: (referenceRatio * unit) / (extent * view.k),
      });
    },
    destroy() {
      events.abort();
      renderer.kill();
    },
  };
}
