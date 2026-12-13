"""Beat and downbeat grid with librosa (ISC).

This is the light route. It finds beats from the audio and guesses the
bar line by asking which of four beat positions carries the most
onset energy. That guess holds for steady 4/4 music with an accented
first beat and is wrong for other metres: the job says so.
"""
import librosa
import numpy as np

SR = 22050
BEATS_PER_BAR = 4


def pick_downbeats(beat_times, onset_env, frames) -> list:
    """Return beats at the bar phase with the most onset energy."""
    if len(beat_times) < BEATS_PER_BAR * 2:
        return []
    strength = onset_env[np.clip(frames, 0, len(onset_env) - 1)]
    sums = [float(strength[p::BEATS_PER_BAR].sum())
            for p in range(BEATS_PER_BAR)]
    phase = int(np.argmax(sums))
    return [round(float(t), 3) for t in beat_times[phase::BEATS_PER_BAR]]


def beat_grid(audio: str) -> dict:
    y, sr = librosa.load(audio, sr=SR, mono=True)
    env = librosa.onset.onset_strength(y=y, sr=sr)
    tempo, frames = librosa.beat.beat_track(onset_envelope=env, sr=sr)
    times = librosa.frames_to_time(frames, sr=sr)
    bpm = float(np.atleast_1d(tempo)[0])
    return {
        "engine": "librosa",
        "bpm": round(bpm, 2),
        "duration": round(float(len(y) / sr), 3),
        "beats": [round(float(t), 3) for t in times],
        "downbeats": pick_downbeats(times, env, frames),
        "beatsPerBar": BEATS_PER_BAR,
        "note": "Downbeats assume steady 4/4 with an accented first beat.",
    }
