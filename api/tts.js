const { MsEdgeTTS, OUTPUT_FORMAT } = require('msedge-tts');

module.exports = async function handler(req, res) {
  // Cho phép CORS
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
    text = req.body?.text || '';
    if (req.body?.voice) voice = req.body.voice;
  } else {
    text = req.query?.text || '';
    if (req.query?.voice) voice = req.query.voice;
  }

  text = (text || '').trim();
  if (!text) {
    return res.status(400).json({ error: 'Text is required' });
  }

  // Giới hạn độ dài mỗi lượt
  if (text.length > 500) {
    text = text.slice(0, 500);
  }

  try {
    const tts = new MsEdgeTTS();
    await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);

    const { audioStream } = tts.toStream(text);
    const chunks = [];

    audioStream.on('data', chunk => {
      chunks.push(chunk);
    });

    audioStream.on('end', () => {
      const audioBuffer = Buffer.concat(chunks);
      res.setHeader('Content-Type', 'audio/mpeg');
      res.setHeader('Content-Length', audioBuffer.length);
      res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=86400');
      res.status(200).send ? res.status(200).send(audioBuffer) : res.end(audioBuffer);
    });

    audioStream.on('error', err => {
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
