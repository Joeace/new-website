import type { Level, Question } from "./types";
export const QUIZZES: { id: string; level: Level; title: string; questions: Question[] }[] = [
  { id: "quiz-basic", level: "Beginner", title: "Signal flow and gain", questions: [
    { q: "What is the correct order through an input channel?", options: ["Fader, EQ, gain, LR", "Gain, low cut, gate, EQ, compressor, fader", "EQ, gain, fader, gate"], answer: 1, why: "Gain comes first because everything after it depends on level." },
    { q: "0 dBFS is", options: ["Silence", "The loudest level a digital system can hold", "A good average level"], answer: 1, why: "Anything beyond it is clipped off." },
    { q: "A fader at 0 dB", options: ["Is off", "Passes the signal unchanged", "Is at maximum"], answer: 1, why: "0 is unity. The X32 fader has 10 dB more above it." },
    { q: "Fader resolution is finest", options: ["Near the bottom", "Around 0 dB", "It is even all the way"], answer: 1, why: "The scale is stretched near 0, so mix with faders there and set gain to suit." },
    { q: "Which source needs phantom power?", options: ["A dynamic vocal microphone", "A condenser microphone", "A keyboard"], answer: 1, why: "Condensers have active electronics inside." },
    { q: "Raising a signal by 6 dB makes its voltage", options: ["Double", "Six times bigger", "Ten times bigger"], answer: 0, why: "+6 dB is close to twice the voltage. +20 dB is ten times." },
    { q: "Where do you fix hum from a bad cable?", options: ["At the cable", "With a gate", "With reverb"], answer: 0, why: "Processing hides symptoms. Fix problems at the source whenever you can." },
    { q: "Two microphones on one snare sound thin together. Try", options: ["More gain", "Phase invert on one", "A faster compressor"], answer: 1, why: "They are partly cancelling. Flip one and keep the fuller sound." },
  ] },
  { id: "quiz-inter", level: "Intermediate", title: "EQ, dynamics and sends", questions: [
    { q: "Vocal intelligibility lives mostly around", options: ["60 to 120 Hz", "2 to 5 kHz", "12 to 16 kHz"], answer: 1, why: "Consonants carry the words, and their energy is there." },
    { q: "Bass guitar vanishes on small speakers. Boost around", options: ["40 Hz", "700 Hz to 1 kHz", "10 kHz"], answer: 1, why: "Small speakers cannot play the fundamental, but they can play the harmonics." },
    { q: "Threshold -20, ratio 2:1, input peak -8. Output peak before make-up?", options: ["-14", "-8", "-20"], answer: 0, why: "It is 12 dB over. 2:1 leaves 6 dB over, so -14." },
    { q: "Gate threshold is set while the drummer plays softly. In the show the gate", options: ["Opens for loud bleed", "Never opens", "Compresses"], answer: 0, why: "Everything is louder in the show, bleed included, so a low threshold lets it through. Set gates at show level." },
    { q: "Which send tap for a singer's wedge?", options: ["Post-fader", "Pre-fader", "Subgroup"], answer: 1, why: "Main mix moves then leave the stage alone." },
    { q: "100 BPM: how long is a quarter-note delay?", options: ["100 ms", "600 ms", "1000 ms"], answer: 1, why: "60,000 / 100 = 600 ms." },
    { q: "A vocal pumps: the background swells after each word. Adjust", options: ["Pan", "Release and the amount of reduction", "48 V"], answer: 1, why: "Too much reduction letting go too quickly makes the noise floor breathe." },
    { q: "DCA versus subgroup: only the subgroup can", options: ["Control many channels", "Be muted", "Have EQ and compression"], answer: 2, why: "Audio passes through a subgroup. A DCA is just remote control." },
  ] },
  { id: "quiz-adv", level: "Advanced", title: "Systems, monitors and problem solving", questions: [
    { q: "Doubling the number of open microphones costs about", options: ["3 dB of gain before feedback", "10 dB", "Nothing"], answer: 0, why: "Each doubling adds 3 dB of ambient pickup. Mute what is not in use." },
    { q: "A wedge rings at 3 kHz. The best first cut is", options: ["Wide, -15 dB on the vocal", "Narrow, a few dB on the wedge bus", "A low cut at 3 kHz"], answer: 1, why: "Remove the smallest slice that stops the ring, only where it happens." },
    { q: "Main LR is perfect, the recording is too quiet. Adjust", options: ["LR fader", "The matrix or record level", "Every gain"], answer: 1, why: "Never alter the show to fix another destination." },
    { q: "Parallel compression means", options: ["Two compressors in series", "Blending a heavily compressed copy with the original", "Compressing left and right separately"], answer: 1, why: "Send to a bus, crush it, and mix it in underneath." },
    { q: "Drums are in LR and in a drum bus that is also in LR. You hear", options: ["A clean mix", "Level build-up from the double path", "Only the bus"], answer: 1, why: "Take the channels off LR when a subgroup carries them." },
    { q: "Sound takes about how long to travel 10 m?", options: ["3 ms", "29 ms", "100 ms"], answer: 1, why: "Roughly 2.9 ms per metre. Delay speakers are timed with this." },
    { q: "Recalling a scene in the middle of a song is risky because", options: ["It erases the scene", "Everything stored jumps at once, including gains and monitors", "It turns off 48 V only"], answer: 1, why: "On a real desk you protect items with scene safes. Here, know what is in the scene and keep UNDO in reach." },
    { q: "Lead vocal has no PA level but the wedge is fine. Least likely cause?", options: ["MAIN LR is off", "The channel fader is down", "48 V is off"], answer: 2, why: "Without phantom power the wedge would be silent too. A working branch rules out everything before the split." },
  ] },
];
