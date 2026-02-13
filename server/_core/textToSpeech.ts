export type EmotionalTone =
  | "neutral"
  | "enthusiastic"
  | "serious"
  | "warm"
  | "sad"
  | "angry"
  | "confused"
  | "professional";

export interface TTSOptions {
  text: string;
  language: "ar" | "en";
  voiceId?: string;
  voiceName?: string;
  emotionalTone?: EmotionalTone;
  stability?: number;
  similarityBoost?: number;
  speed?: number;
}

export interface SoundEffectOptions {
  description: string;
  duration?: number;
  intensity?: "low" | "medium" | "high";
}

const VOICE_MAP: Record<string, string> = {
  "en-male-1": "21m00Tcm4TlvDq8ikWAM",
  "en-male-2": "jBpfuIE2acCO8z3wKNLl",
  "en-female-1": "EXAVITQu4vr4xnSDxMaL",
  "en-female-2": "MF3mGyEYCHltNiQpnXaF",
  "ar-male-1": "21m00Tcm4TlvDq8ikWAM",
  "ar-female-1": "EXAVITQu4vr4xnSDxMaL",
};

export async function textToSpeech(options: TTSOptions): Promise<{
  audioUrl: string;
  base64?: string;
  text: string;
  language: string;
  voiceName: string;
}> {
  try {
    const voiceId = options.voiceId || VOICE_MAP[`${options.language}-male-1`] || "21m00Tcm4TlvDq8ikWAM";

    const enhancedText = applyEmotionalTone(options.text, options.emotionalTone);

    const response = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`,
      {
        method: "POST",
        headers: {
          "xi-api-key": process.env.ELEVENLABS_API_KEY || "",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text: enhancedText,
          model_id: "eleven_multilingual_v2",
          voice_settings: {
            stability: options.stability || 0.5,
            similarity_boost: options.similarityBoost || 0.75,
          },
        }),
      }
    );

    if (!response.ok) {
      throw new Error(`ElevenLabs API error: ${response.statusText}`);
    }

    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const base64Audio = buffer.toString("base64");

    return {
      audioUrl: `data:audio/mpeg;base64,${base64Audio}`,
      base64: base64Audio,
      text: options.text,
      language: options.language,
      voiceName: options.voiceName || "Default Voice",
    };
  } catch (error) {
    console.error("Text-to-speech error:", error);
    throw new Error(`Failed to convert text to speech: ${error instanceof Error ? error.message : "Unknown error"}`);
  }
}

export async function generateSoundEffect(options: SoundEffectOptions): Promise<{
  audioUrl: string;
  base64?: string;
  description: string;
}> {
  try {
    const description = buildSoundEffectPrompt(options);

    const response = await fetch("https://api.elevenlabs.io/v1/sound-generation/generate", {
      method: "POST",
      headers: {
        "xi-api-key": process.env.ELEVENLABS_API_KEY || "",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        text: description,
        duration_seconds: options.duration || 10,
      }),
    });

    if (!response.ok) {
      throw new Error(`ElevenLabs Sound Effects API error: ${response.statusText}`);
    }

    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const base64Audio = buffer.toString("base64");

    return {
      audioUrl: `data:audio/mpeg;base64,${base64Audio}`,
      base64: base64Audio,
      description: options.description,
    };
  } catch (error) {
    console.error("Sound effect generation error:", error);
    throw new Error(`Failed to generate sound effect: ${error instanceof Error ? error.message : "Unknown error"}`);
  }
}

export async function textToSpeechBatch(options: TTSOptions[]): Promise<
  Array<{
    audioUrl: string;
    text: string;
    voiceName: string;
  }>
> {
  const results = [];

  for (const ttsOption of options) {
    try {
      const result = await textToSpeech(ttsOption);
      results.push({
        audioUrl: result.audioUrl,
        text: result.text,
        voiceName: result.voiceName,
      });
    } catch (error) {
      console.error(`Failed to convert text to speech: ${ttsOption.text}`, error);
      results.push({
        audioUrl: "",
        text: ttsOption.text,
        voiceName: ttsOption.voiceName || "Failed",
      });
    }
  }

  return results;
}

function applyEmotionalTone(text: string, tone?: EmotionalTone): string {
  const toneInstructions: Record<EmotionalTone, string> = {
    neutral: text,
    enthusiastic: `[Speaking with great enthusiasm and excitement] ${text}`,
    serious: `[Speaking in a serious and formal tone] ${text}`,
    warm: `[Speaking with warmth and kindness] ${text}`,
    sad: `[Speaking with sadness and emotion] ${text}`,
    angry: `[Speaking with anger and intensity] ${text}`,
    confused: `[Speaking with confusion and uncertainty] ${text}`,
    professional: `[Speaking in a professional and authoritative manner] ${text}`,
  };

  return toneInstructions[tone || "neutral"];
}

function buildSoundEffectPrompt(options: SoundEffectOptions): string {
  let prompt = options.description;

  if (options.duration) {
    prompt += ` (${options.duration} seconds)`;
  }

  if (options.intensity) {
    prompt += ` with ${options.intensity} intensity`;
  }

  prompt += ". High quality, realistic, professional audio.";

  return prompt;
}

export async function getAvailableVoices(language: "ar" | "en"): Promise<
  Array<{
    id: string;
    name: string;
    language: string;
  }>
> {
  try {
    const response = await fetch("https://api.elevenlabs.io/v1/voices", {
      headers: {
        "xi-api-key": process.env.ELEVENLABS_API_KEY || "",
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch voices: ${response.statusText}`);
    }

    const data = (await response.json()) as any;
    const voices = data.voices || [];

    return voices
      .filter((voice: any) => {
        const voiceLanguage = voice.labels?.language || "en";
        return language === "ar" ? voiceLanguage.includes("ar") : voiceLanguage.includes("en");
      })
      .map((voice: any) => ({
        id: voice.voice_id,
        name: voice.name,
        language: voice.labels?.language || language,
      }));
  } catch (error) {
    console.error("Failed to get available voices:", error);
    return [];
  }
}
