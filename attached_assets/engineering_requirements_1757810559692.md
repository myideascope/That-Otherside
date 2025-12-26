# Engineering Requirements Document (ERD)
**Project Title:** Paranormal Investigation Companion (working name)  
**Prepared By:** Ant  
**Date:** 2025-09-12  

---

## 1. Purpose
To develop a mobile application for detecting, recording, and interacting with potential paranormal activity through a suite of investigative tools. The app should balance functionality, authenticity, and user trust by minimizing false-positives, providing reliable data capture, and offering features that align with established ghost hunting practices.

---

## 2. Scope
- Platform: iOS and Android.  
- Audience: Paranormal investigators (hobbyist to semi-professional).  
- Core value: A **trustworthy and multi-tool paranormal investigation app** that combines the best elements of EVP, VOX, radar visualization, compass-driven anomaly detection, and SLS-style tracking while minimizing gimmicks and “obvious fakery.”  

---

## 3. Functional Requirements

### 3.1 EVP Capture & Playback
- **Record environmental audio** with minimal interference.  
- Provide **real-time waveform visualization** to help identify anomalies.  
- **Playback tools**: slow down, isolate frequencies, reverse playback.  
- **Noise suppression** to reduce false-positives from electronics.  
- Option to **tag and annotate EVP events**.  

### 3.2 VOX Communication
- Implement a **VOX synthesizer** (similar to Ghosttube VOX) where spirits can manipulate phonetic banks.  
- Keep **silent unless triggered** (no filler chatter).  
- Provide toggles for **phonetic dictionary size** and **language packs**.  
- Option for **frequency modulation playback** (ghost frequency tones).  
- **Compass/magnetometer anomalies** can act as triggers.  

### 3.3 Radar / Compass Presence Simulation
- Offer **visual radar-like representation** of EMF/audio anomalies.  
- Integrate **compass directionality** so anomalies are plotted at their heading (N/E/S/W).  
- Emphasize **data-driven detection** (not pre-scripted ghost phrases).  
- Allow toggling between **“simulation mode”** (entertainment) and **“investigation mode”** (raw sensor data).  

### 3.4 SLS / Visual Detection
- Implement **skeletal tracking using ARKit / ARCore**.  
- Provide **false-positive reduction** (object filtering, min-size threshold).  
- Allow for **video + overlay recording** so users can share findings.  
- Link detections to **compass direction** for context.  

### 3.5 Data Management
- Local storage for all sessions.  
- Export options: audio, video, log files.  
- Session metadata: time, location, compass heading, environmental notes.  

### 3.6 User Interaction
- Voice-response capability (capture user’s replies for EVP correlation).  
- Optional “Ghost Dice” or randomizer feature for interactive sessions.  
- Provide a **journal/logbook** for session notes.  

---

## 4. Non-Functional Requirements
- **Performance:** Low-latency recording and playback (<200ms).  
- **Reliability:** Minimize app crashes, ensure recordings are saved even if app force-closes.  
- **Accuracy:** Prioritize minimizing false-positives.  
- **Transparency:** Clear indicators of simulated vs. raw data modes.  
- **Privacy:** All recordings stored locally unless user explicitly shares.  
- **Monetization:** One-time purchase model preferred, no aggressive subscriptions.  

---

## 5. Constraints
- Must function offline (many paranormal sites have no signal).  
- Keep battery drain reasonable (ghost hunts last hours).  
- Hardware limitations: Use existing phone mics/cameras/compass, no special accessories required.  

---

## 6. Competitive Analysis Learnings
- **Ghost Hunting Tools:** Strong because of few false positives → must replicate rigor.  
- **Ghostcom Radar:** Risk of “gimmicky” feel → avoid pre-scripted junk.  
- **Ghosttalker Lite:** EVP works but cluttered → reduce noise, add filters.  
- **Radar Ghost Detector:** Good visuals but fake → ensure authenticity mode.  
- **Ghost Whisperer:** Strong EVP + extra features → combine in modular way.  
- **Ghost Seeker:** SLS unreliable → need robust AR filters.  
- **Ghosttube VOX:** Gold standard VOX → replicate clarity, avoid paywall traps.  
