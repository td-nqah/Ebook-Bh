const { MsEdgeTTS, OUTPUT_FORMAT } = require('msedge-tts');

const ALLOWED_VOICES = new Set([
  'vi-VN-NamMinhNeural',
  'vi-VN-HoaiMyNeural'
]);
const MAX_AUDIO_BYTES = 2 * 1024 * 1024;

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'OPTIONS,POST');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch (e) { body = {}; }
  }
  let text = String(body?.text || '').replace(/\s+/g, ' ').trim();
  const reqVoice = String(body?.voice || 'vi-VN-NamMinhNeural').trim();
  const voice = ALLOWED_VOICES.has(reqVoice) ? reqVoice : 'vi-VN-NamMinhNeural';

  if (!text) {
    return res.status(400).json({ error: 'Text is required' });
  }
  if (text.length > 500) {
    text = text.slice(0, 500);
  }

  let tts = null;
  let settled = false;
  let timeoutId = null;

  const cleanup = () => {
    clearTimeout(timeoutId);
    try { tts?.close(); } catch (e) {}
  };

  res.on('close', () => {
    if (!settled && !res.writableEnded) {
      settled = true;
      cleanup();
    }
  });

  try {
    tts = new MsEdgeTTS();
    await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
    const { audioStream } = tts.toStream(text);

    const audioBuffer = await new Promise((resolve, reject) => {
      const chunks = [];
      let totalBytes = 0;

      timeoutId = setTimeout(() => {
        reject(new Error('TTS_TIMEOUT'));
      }, 15000);

      audioStream.on('data', chunk => {
        totalBytes += chunk.length;
        if (totalBytes > MAX_AUDIO_BYTES) {
          reject(new Error('TTS_TOO_LARGE'));
          return;
        }
        chunks.push(chunk);
      });

      audioStream.on('end', () => {
        resolve(Buffer.concat(chunks));
      });

      audioStream.on('error', err => {
        reject(err);
      });
    });

    if (settled) return;
    settled = true;
    cleanup();

    if (!audioBuffer.length) {
      if (!res.headersSent) res.status(502).json({ error: 'Empty audio' });
      return;
    }
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Content-Length', audioBuffer.length);
    res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=86400');
    res.status(200).send ? res.status(200).send(audioBuffer) : res.end(audioBuffer);
  } catch (error) {
    if (settled) return;
    settled = true;
    cleanup();
    console.error('TTS handler error:', error?.message || error);
    if (!res.headersSent) {
      const code = error?.message === 'TTS_TIMEOUT' ? 504 : 500;
      res.status(code).json({ error: 'TTS service unavailable' });
    }
  }
};
