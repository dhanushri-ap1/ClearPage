import io
import logging
from gtts import gTTS

logger = logging.getLogger(__name__)


class AudioSpeechService:
    @staticmethod
    def synthesize_speech_mp3(text: str, slow: bool = False, lang: str = "en") -> bytes:
        """
        Synthesizes text into high-quality clear speech MP3 bytes.
        slow=True produces a slower, more deliberate cadence ideal for Dyslexia and ADHD decoding.
        """
        clean_text = text.strip()
        if not clean_text:
            clean_text = "No text provided to read."

        # Limit to 3000 chars per speech clip to ensure instantaneous response
        if len(clean_text) > 3000:
            clean_text = clean_text[:3000] + "... and more."

        try:
            tts = gTTS(text=clean_text, lang=lang, slow=slow)
            fp = io.BytesIO()
            tts.write_to_fp(fp)
            return fp.getvalue()
        except Exception as e:
            logger.error(f"gTTS speech synthesis failed: {e}")
            # Minimal silent MP3 frame fallback if network fails
            return b""
