const width = 790;
const height = 348;
const center = width / 2;

const projector = ([x, y, z]) => [Math.round((x - y) * .866), Math.round((x + y) * .5 - z)];
const points = (vertices) => vertices.map((vertex) => projector(vertex).join(',')).join(' ');
const face = (vertices, tone) => `<polygon class="${tone}" points="${points(vertices)}"/>`;
const stroke = (vertices, tone = 'model-detail') => `<polyline class="${tone}" points="${points(vertices)}"/>`;

function box(x, y, z, w, d, h, tone = '') {
  const a = [x, y, z + h];
  const b = [x + w, y, z + h];
  const c = [x + w, y + d, z + h];
  const e = [x, y + d, z + h];
  return `<g class="${tone}">
    ${face([b, c, [x + w, y + d, z], [x + w, y, z]], 'model-right')}
    ${face([e, c, [x + w, y + d, z], [x, y + d, z]], 'model-front')}
    ${face([a, b, c, e], 'model-top')}
  </g>`;
}

function light(vertex, radius = 2.5) {
  const [x, y] = projector(vertex);
  return `<circle class="model-light" cx="${x}" cy="${y}" r="${radius}"/>`;
}

function laptop() {
  const keys = [-7, 5, 17].map((y) => stroke([[-37, y, 20], [36, y, 20]]));
  return `<g class="laptop">
    ${box(-48, -30, 11, 96, 64, 8)}
    ${face([[-47, -30, 19], [47, -30, 19], [47, -45, 84], [-47, -45, 84]], 'model-screen-frame')}
    ${face([[-39, -31, 28], [39, -31, 28], [39, -43, 76], [-39, -43, 76]], 'model-screen')}
    ${stroke([[-25, -40, 65], [23, -40, 65], [23, -34, 42], [-25, -34, 42], [-25, -40, 65]])}
    ${stroke([[-25, -39, 59], [23, -39, 59]])}
    ${stroke([[-13, -37, 54], [-5, -36, 49], [-13, -35, 44]], 'model-signal')}
    ${stroke([[0, -36, 48], [12, -36, 48]], 'model-signal')}
    ${keys.join('')}
    ${stroke([[-11, 22, 20], [11, 22, 20], [11, 30, 20], [-11, 30, 20], [-11, 22, 20]])}
  </g>`;
}

function server() {
  const drives = [17, 40, 63].map((z) => `${box(-33, -27, z, 66, 54, 19)}
    ${stroke([[-25, 27, z + 10], [8, 27, z + 10]])}
    ${light([19, 27, z + 10])}${light([26, 27, z + 10], 1.5)}
    ${stroke([[33, -18, z + 10], [33, 12, z + 10]])}`);
  return `<g class="rack">${drives.join('')}${box(-34, -28, 83, 68, 56, 5, 'model-cover')}</g>`;
}

function router(gateway = false) {
  const top = gateway ? 37 : 28;
  const frontPorts = [-25, -12, 1, 14].map((x) => stroke([[x, 27, top - 6], [x + 6, 27, top - 6], [x + 6, 27, top - 12], [x, 27, top - 12], [x, 27, top - 6]]));
  return `<g class="router">
    ${box(-39, -27, 11, 78, 54, top - 11)}
    ${frontPorts.join('')}${light([30, 27, top - 9])}
    ${stroke([[-17, -6, top], [15, -6, top], [9, -13, top]], 'model-signal')}
    ${stroke([[17, 7, top], [-15, 7, top], [-8, 14, top]], 'model-signal')}
    ${gateway ? '' : `${stroke([[-30, -21, top], [-34, -25, top + 32]], 'model-antenna')}
    ${stroke([[30, -21, top], [34, -25, top + 32]], 'model-antenna')}`}
  </g>`;
}

function phone() {
  return `<g class="phone">
    ${box(-25, -8, 12, 50, 16, 80)}
    ${face([[-21, 8, 21], [21, 8, 21], [21, 8, 84], [-21, 8, 84]], 'model-screen')}
    ${stroke([[-8, 8, 76], [8, 8, 76]])}
    ${stroke([[-10, 8, 40], [0, 8, 33], [10, 8, 40], [10, 8, 51], [0, 8, 57], [-10, 8, 51], [-10, 8, 40]], 'model-signal')}
    ${light([0, 8, 16], 2)}
  </g>`;
}

function observer() {
  return `<g class="observer">
    ${box(-25, -21, 12, 50, 42, 12)}
    ${box(-7, -6, 25, 14, 12, 23)}
    ${box(-26, -17, 48, 52, 34, 24)}
    ${face([[-21, 17, 52], [21, 17, 52], [21, 17, 68], [-21, 17, 68]], 'model-screen')}
    ${stroke([[-16, 17, 60], [-5, 17, 66], [5, 17, 66], [16, 17, 60], [5, 17, 54], [-5, 17, 54], [-16, 17, 60]], 'model-signal')}
    ${light([0, 17, 60], 3)}
  </g>`;
}

const models = {
  laptop, server, phone, observer,
  router: () => router(),
  gateway: () => router(true),
};

const layout = {
  tls: ['laptop', 'router', 'server'],
  e2ee: ['phone', 'server', 'phone'],
  ipsec: ['gateway', 'router', 'gateway'],
  link: ['gateway', 'observer', 'gateway'],
};

const positions = [[135, 244], [395, 161], [655, 244]];
const linkPositions = [[135, 244], [395, 153], [655, 244]];
const standardRoutes = {
  left: 'M 198 230 C 258 222 289 178 343 159',
  rightbound: 'M 448 159 C 503 178 533 222 592 230',
  forward: 'M 198 230 C 258 222 289 178 343 159 Q 395 140 448 159 C 503 178 533 222 592 230',
  backward: 'M 592 230 C 533 222 503 178 448 159 Q 395 140 343 159 C 289 178 258 222 198 230',
};
const localPaths = {
  start: 'M 94 238 Q 102 225 132 210',
  right: 'M 644 207 Q 665 211 686 222',
};

function movement(scenario, direction) {
  if (localPaths[direction]) return localPaths[direction];
  if (scenario !== 'link') return standardRoutes[direction];
  return direction === 'backward' ? 'M 592 230 H 198' : 'M 198 230 H 592';
}

function device(kind, position, label, index) {
  const [x, y] = position;
  return `<g class="scene-device" data-scene-node="${index}" transform="translate(${x} ${y})">
    <ellipse class="device-shadow" cx="0" cy="13" rx="74" ry="18"/>
    ${box(-50, -42, 2, 100, 84, 8, 'device-plinth')}
    ${models[kind]()}
    <text class="scene-node-label" x="0" y="55" text-anchor="middle">${label}</text>
  </g>`;
}

function packet(step, fieldLabel) {
  return `<g class="scene-packet" data-scene-packet>
    <ellipse class="packet-shadow" cx="0" cy="7" rx="15" ry="6"/>
    <circle class="packet-halo" r="13"/>
    <path class="packet-front" d="M-9-3 0 2 9-3 9 4 0 9-9 4Z"/>
    <path class="packet-top" d="M-9-3 0-8 9-3 0 2Z"/>
  </g>
  <g class="scene-packet-label" data-scene-label>
    <path d="M-6 16 0 23 6 16"/>
    <rect x="-133" y="-34" width="266" height="50" rx="7"/>
    <text text-anchor="middle" y="-14" direction="ltr">${step.packet}</text>
    <text class="scene-field-label" text-anchor="middle" y="5" direction="ltr">${fieldLabel}</text>
  </g>`;
}

export function networkScene(scenario, step, labels, title, fieldLabel) {
  const isLink = scenario.id === 'link';
  const points = isLink ? linkPositions : positions;
  const types = layout[scenario.id];
  const baseRoute = isLink ? 'M 198 230 H 592' : standardRoutes.forward;
  const local = step.direction in localPaths;
  const order = [1, 0, 2];
  return `<svg class="network-scene" direction="ltr" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="network-scene-title">
    <title id="network-scene-title">${title} · ${labels.join(' · ')}</title>
    <defs>
      <pattern id="scene-grid" width="52" height="30" patternUnits="userSpaceOnUse">
        <path d="M-26 15 26 45 M0 0 52 30 M26-15 78 15 M-26 15 26-15 M0 30 52 0 M26 45 78 15" class="scene-grid-lines"/>
      </pattern>
      <radialGradient id="scene-light">
        <stop offset="0%" stop-color="#294d61" stop-opacity=".68"/>
        <stop offset="100%" stop-color="#101c2a" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <g data-scene-camera>
      <rect class="scene-ground" x="-100" y="-85" width="990" height="540" fill="url(#scene-grid)"/>
      <ellipse cx="395" cy="202" rx="390" ry="181" fill="url(#scene-light)"/>
      <path class="scene-wire-shadow" d="${baseRoute}"/>
      <path class="scene-wire" d="${baseRoute}"/>
      ${isLink ? '<path class="scene-observation" d="M 395 229 V 188"/>' : ''}
      ${order.map((i) => device(types[i], points[i], labels[i], i)).join('')}
      <path class="scene-route" data-scene-route d="${movement(scenario.id, step.direction)}" ${local ? 'data-local="true"' : ''}/>
      ${packet(step, fieldLabel)}
    </g>
  </svg>`;
}

export function connectNetworkScene(diagram) {
  const path = diagram?.querySelector('[data-scene-route]');
  if (!path) return null;
  const length = path.getTotalLength();
  const camera = diagram.querySelector('[data-scene-camera]');
  const packet = diagram.querySelector('[data-scene-packet]');
  const label = diagram.querySelector('[data-scene-label]');
  const nodes = Array.from(diagram.querySelectorAll('[data-scene-node]'));
  const origin = diagram.dataset.direction === 'backward' || diagram.dataset.direction === 'right' ? 2 : diagram.dataset.direction === 'rightbound' ? 1 : 0;
  const target = diagram.dataset.direction === 'left' ? 1 : diagram.dataset.direction === 'backward' || diagram.dataset.direction === 'start' ? 0 : 2;
  const local = path.hasAttribute('data-local');
  let active;
  return (progress, reduced) => {
    const travel = reduced ? (progress >= 1 ? 1 : .55) : Math.min(progress / .84, 1);
    const at = path.getPointAtLength(length * travel);
    const arrived = travel >= 1;
    packet.setAttribute('transform', `translate(${at.x.toFixed(2)} ${at.y.toFixed(2)})`);
    const labelX = Math.max(143, Math.min(width - 143, at.x));
    label.setAttribute('transform', `translate(${labelX.toFixed(2)} ${Math.max(41, at.y - 31).toFixed(2)})`);
    path.setAttribute('stroke-dasharray', `${Math.max(length * travel, 3)} ${length + 2}`);
    const focus = reduced ? 0 : Math.sin(Math.PI * progress) ** 2;
    const zoom = 1 + focus * .065;
    const offsetX = center * (1 - zoom) + (center - at.x) * focus * .047;
    const offsetY = height / 2 * (1 - zoom) + (height / 2 - at.y) * focus * .065;
    camera.setAttribute('transform', `translate(${offsetX.toFixed(2)} ${offsetY.toFixed(2)}) scale(${zoom.toFixed(4)})`);
    const highlight = arrived || local ? target : origin;
    if (highlight !== active) {
      active = highlight;
      nodes.forEach((node) => node.classList.toggle('scene-node-active', Number(node.dataset.sceneNode) === active));
    }
  };
}
