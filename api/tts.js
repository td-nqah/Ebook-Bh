const { MsEdgeTTS, OUTPUT_FORMAT } = require('msedge-tts');

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,POST');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  let text = '';
  let voice = 'vi-VN-NamMinhNeural';

  if (req.method === 'POST') {
    let body = req.body;
    if (typeof body === 'string') {
      try { body = JSON.parse(body); } catch (e) { body = {}; }
    }
    text = body?.text || '';
    if (body?.voice) voice = body.voice;
  } else {
    text = req.query?.text || '';
    if (req.query?.voice) voice = req.query.voice;
  }

  text = String(text || '').replace(/\s+/g, ' ').trim();
  if (!text) {
    return res.status(400).json({ error: 'Text is required' });
  }

  if (text.length > 500) {
    text = text.slice(0, 500);
  }

  try {
    const tts = new MsEdgeTTS();
    await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);

    const { audioStream } = tts.toStream(text);
    const chunks = [];
    let finished = false;

    const timeoutId = setTimeout(() => {
      if (!finished && !res.headersSent) {
        finished = true;
        try { tts.close(); } catch (e) {}
        res.status(504).json({ error: 'TTS timeout' });
      }
    }, 15000);

    audioStream.on('data', chunk => {
      chunks.push(chunk);
    });

    audioStream.on('end', () => {
      if (finished) return;
      finished = true;
      clearTimeout(timeoutId);
      try { tts.close(); } catch (e) {}
      const audioBuffer = Buffer.concat(chunks);
      if (!audioBuffer.length) {
        if (!res.headersSent) res.status(502).json({ error: 'Empty audio from Edge TTS' });
        return;
      }
      res.setHeader('Content-Type', 'audio/mpeg');
      res.setHeader('Content-Length', audioBuffer.length);
      res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=86400');
      res.status(200).send ? res.status(200).send(audioBuffer) : res.end(audioBuffer);
    });

    audioStream.on('error', err => {
      if (finished) return;
      finished = true;
      clearTimeout(timeoutId);
      try { tts.close(); } catch (e) {}
      console.error('EdgeTTS stream error:', err);
      if (!res.headersSent) {
        res.status(500).json({ error: 'TTS stream error', details: err.message });
      }
    });
  } catch (error) {
    console.error('TTS handler error:', error);
    if (!res.headersSent) {
      res.status(500).json({ error: 'TTS internal error', details: error.message });
    }
  }
};
