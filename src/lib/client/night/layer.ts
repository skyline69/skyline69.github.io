import { FLOATS_PER_POINT, buildPoints, parseLamps, strengthFor } from './points';
import { SHADER } from './shader';

// ── Night layer: glowing lamps, fireflies and twinkling stars, drawn with WebGPU ──
// An enhancement only. Browsers without WebGPU keep the plain drawing, which already has
// lit windows, halos and a few fireflies of its own.

/** Everything needed to draw a frame. */
interface Night {
  readonly canvas: HTMLCanvasElement;
  readonly context: GPUCanvasContext;
  readonly device: GPUDevice;
  readonly pipeline: GPURenderPipeline;
  readonly uniforms: GPUBuffer;
  readonly bindGroup: GPUBindGroup;
  readonly points: GPUBuffer;
  readonly count: number;
  /** Reused every frame: viewport, origin, time, strength, padding. */
  readonly globals: Float32Array<ArrayBuffer>;
}

const BYTES_PER_POINT: number = FLOATS_PER_POINT * 4;
/** Sharper than this buys nothing for soft glows and costs fill rate. */
const MAX_PIXEL_RATIO: number = 2;

function createPipeline(device: GPUDevice, format: GPUTextureFormat): GPURenderPipeline {
  const module: GPUShaderModule = device.createShaderModule({ code: SHADER });
  // Light adds up: where glows overlap, the result is brighter.
  const add: GPUBlendComponent = { srcFactor: 'one', dstFactor: 'one', operation: 'add' };
  return device.createRenderPipeline({
    layout: 'auto',
    vertex: {
      module,
      entryPoint: 'vs',
      buffers: [
        {
          arrayStride: BYTES_PER_POINT,
          stepMode: 'instance',
          attributes: [
            { shaderLocation: 0, offset: 0, format: 'float32x2' },
            { shaderLocation: 1, offset: 8, format: 'float32' },
            { shaderLocation: 2, offset: 12, format: 'float32' },
            { shaderLocation: 3, offset: 16, format: 'float32x3' },
            { shaderLocation: 4, offset: 28, format: 'float32' },
          ],
        },
      ],
    },
    fragment: {
      module,
      entryPoint: 'fs',
      targets: [{ format, blend: { color: add, alpha: add } }],
    },
    primitive: { topology: 'triangle-list' },
  });
}

/**
 * Set up WebGPU on the canvas. Resolves to null when no adapter or context is available.
 */
async function create(canvas: HTMLCanvasElement): Promise<Night | null> {
  const adapter: GPUAdapter | null = await navigator.gpu.requestAdapter();
  const context: GPUCanvasContext | null = canvas.getContext('webgpu');
  if (adapter === null || context === null) {
    return null;
  }
  const device: GPUDevice = await adapter.requestDevice();
  const format: GPUTextureFormat = navigator.gpu.getPreferredCanvasFormat();
  context.configure({ device, format, alphaMode: 'premultiplied' });

  const pipeline: GPURenderPipeline = createPipeline(device, format);
  const data: Float32Array<ArrayBuffer> = new Float32Array(
    buildPoints(parseLamps(canvas.dataset['lamps']), 303),
  );
  const points: GPUBuffer = device.createBuffer({
    size: data.byteLength,
    usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST,
  });
  device.queue.writeBuffer(points, 0, data);
  const globals: Float32Array<ArrayBuffer> = new Float32Array(8);
  const uniforms: GPUBuffer = device.createBuffer({
    size: globals.byteLength,
    usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
  });
  const bindGroup: GPUBindGroup = device.createBindGroup({
    layout: pipeline.getBindGroupLayout(0),
    entries: [{ binding: 0, resource: { buffer: uniforms } }],
  });
  return {
    canvas,
    context,
    device,
    pipeline,
    uniforms,
    bindGroup,
    points,
    count: data.length / FLOATS_PER_POINT,
    globals,
  };
}

/**
 * Draw one frame. The canvas covers the window; `art` tells where the sheet currently sits
 * in it, so the points stay glued to the drawing while the page scrolls.
 */
function draw(night: Night, art: HTMLElement, time: number, strength: number): void {
  const { canvas, device, globals }: Night = night;
  const ratio: number = Math.min(MAX_PIXEL_RATIO, window.devicePixelRatio);
  const width: number = Math.max(1, Math.round(canvas.clientWidth * ratio));
  const height: number = Math.max(1, Math.round(canvas.clientHeight * ratio));
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  const sheet: DOMRect = art.getBoundingClientRect();
  globals.set([
    canvas.clientWidth,
    canvas.clientHeight,
    sheet.left,
    sheet.top,
    time / 1000,
    strength,
  ]);
  device.queue.writeBuffer(night.uniforms, 0, globals);

  const encoder: GPUCommandEncoder = device.createCommandEncoder();
  const pass: GPURenderPassEncoder = encoder.beginRenderPass({
    colorAttachments: [
      {
        view: night.context.getCurrentTexture().createView(),
        clearValue: { r: 0, g: 0, b: 0, a: 0 },
        loadOp: 'clear',
        storeOp: 'store',
      },
    ],
  });
  pass.setPipeline(night.pipeline);
  pass.setBindGroup(0, night.bindGroup);
  pass.setVertexBuffer(0, night.points);
  pass.draw(6, night.count);
  pass.end();
  device.queue.submit([encoder.finish()]);
}

/**
 * Keep the layer running while it is dusk or night and the tab is visible. By day, and in a
 * hidden tab, no frames are drawn at all.
 */
function run(night: Night, art: HTMLElement): void {
  const root: HTMLElement = document.documentElement;
  let running: boolean = false;
  let lost: boolean = false;

  const frame = (time: number): void => {
    const strength: number = strengthFor(root.dataset['light']);
    if (lost || strength === 0 || document.hidden) {
      running = false;
      return;
    }
    draw(night, art, time, strength);
    requestAnimationFrame(frame);
  };
  const wake = (): void => {
    const on: boolean = !lost && strengthFor(root.dataset['light']) > 0;
    root.classList.toggle('night-layer-on', on);
    if (on && !running && !document.hidden) {
      running = true;
      requestAnimationFrame(frame);
    }
  };

  new MutationObserver(wake).observe(root, { attributes: true, attributeFilter: ['data-light'] });
  document.addEventListener('visibilitychange', wake);
  void night.device.lost.then((): void => {
    lost = true;
    wake();
  });
  wake();
}

/**
 * Start the night layer where WebGPU exists and motion is welcome. Everywhere else this
 * does nothing, and the page keeps its plain night look.
 */
export function initNight(): void {
  const canvas: HTMLCanvasElement | null =
    document.querySelector<HTMLCanvasElement>('[data-night]');
  const art: HTMLElement | null = document.querySelector<HTMLElement>('[data-art]');
  const still: boolean = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!canvas || !art || still || !('gpu' in navigator)) {
    return;
  }
  create(canvas).then(
    (night: Night | null): void => {
      if (night !== null) {
        run(night, art);
      }
    },
    (): void => {
      // No device after all: the plain drawing stays as it is.
    },
  );
}
