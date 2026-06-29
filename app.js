// Channels are decoded lazily on first interaction: AudioContext must be created
// after a user gesture to satisfy browser autoplay policies.

const CHANNELS = {
  left: { pan: -1, b64: LEFT_WAV_B64, el: document.getElementById("left") },
  right: { pan: 1, b64: RIGHT_WAV_B64, el: document.getElementById("right") },
};

const statusEl = document.getElementById("status");

let ctx = null;
const buffers = {}; // side -> decoded AudioBuffer

function base64ToArrayBuffer(b64) {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes.buffer;
}

async function ensureReady() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === "suspended") await ctx.resume();

  await Promise.all(
    Object.entries(CHANNELS).map(async ([side, { b64 }]) => {
      if (buffers[side]) return;
      // decodeAudioData's promise form is unsupported on older Safari, so wrap the callback form.
      buffers[side] = await new Promise((resolve, reject) =>
        ctx.decodeAudioData(base64ToArrayBuffer(b64), resolve, reject)
      );
    })
  );
}

async function play(side) {
  const channel = CHANNELS[side];
  try {
    await ensureReady();
  } catch (err) {
    statusEl.textContent = "Could not start audio: " + err.message;
    return;
  }

  const source = ctx.createBufferSource();
  source.buffer = buffers[side];

  const panner = ctx.createStereoPanner();
  panner.pan.value = channel.pan;

  source.connect(panner).connect(ctx.destination);

  channel.el.classList.add("is-playing");
  statusEl.textContent = `Playing in your ${side} ear…`;
  source.onended = () => {
    channel.el.classList.remove("is-playing");
    statusEl.textContent = "Ready";
  };

  source.start();
}

for (const side of Object.keys(CHANNELS)) {
  CHANNELS[side].el.addEventListener("click", () => play(side));
}
