# OtherSide - Paranormal Investigation PWA Design Guidelines

## Design Approach

**Selected Framework**: Custom instrumentation design inspired by professional audio/scientific equipment interfaces (Pro Tools, Ableton, scientific monitoring systems) with Material Design depth principles for layering.

**Core Philosophy**: Scientific precision meets supernatural investigation. Every UI element should feel like professional monitoring equipment - readable in low light, information-dense without clutter, tactile controls.

---

## Typography System

**Primary Font**: 'JetBrains Mono' (monospace) - for all readings, data displays, timestamps
**UI Font**: 'Inter' - for labels, navigation, descriptive text

**Hierarchy**:
- Display readings: text-4xl font-mono font-bold
- Instrument labels: text-sm font-medium uppercase tracking-wider
- Data values: text-2xl font-mono
- Body text: text-base
- Timestamps/metadata: text-xs font-mono opacity-70

---

## Layout System

**Spacing Units**: Tailwind units 2, 3, 4, 6, 8, 12 (p-4, gap-6, space-y-8, etc.)

**Grid Structure**:
- Mobile: Single column, stacked instruments
- Tablet+: 2-column grid for instruments, full-width for active recording
- Bottom navigation: Fixed 64px height with 4-5 primary tools

**Component Padding**: Consistent p-4 for instrument panels, p-6 for modal content

---

## Core Components

### Navigation
Bottom tab bar with icons + labels:
- EVP Recorder | VOX | Radar | SLS | Journal
- Active state: cyan glow, elevated appearance
- Persistent across all views

### Instrument Panels
Standard dark card with subtle border glow:
- Rounded corners (rounded-lg)
- Semi-transparent backgrounds with backdrop blur
- Cyan border-l-2 accent on active panels
- Header: Instrument name + status indicator
- Body: Primary reading/visualization
- Footer: Controls/settings

### EVP Audio Recording Panel
- Large waveform visualization (full width, 200px height)
- Record button (center, large, pulsing red when active)
- Timer display (monospace, top-right)
- Playback controls below waveform
- Frequency spectrum analyzer (optional toggle)

### VOX Spirit Communication
- Real-time transcription display (scrolling text feed)
- Sensitivity slider with visual indicator
- Active/standby toggle switch
- Word bank of detected terms (pill-style tags)

### Compass Radar Display
- Circular radar with degree markings
- Animated sweep line
- Anomaly dots appearing at detected positions
- Compass heading at center (large, monospace)
- Grid overlay (concentric circles)

### SLS Skeletal Detection
- Camera viewport (16:9 aspect ratio)
- Overlay grid for depth mapping
- Skeletal wireframe rendering (green accent color)
- Detection confidence meter
- Capture screenshot button

### Session Journal
- Timeline view of session entries
- Entry cards with timestamp, event type, attached media
- Quick note input (sticky at bottom)
- Filter by event type (EVP, anomaly, photo, note)
- Export session button

### Control Elements
- Toggle switches: Large, tactile with clear on/off states
- Sliders: Thick track, cyan fill, numerical value display
- Buttons: Soft rounded (rounded-md), cyan primary, green accent for positive actions
- Icons: Line-style, 24px standard size

---

## Interaction Patterns

**Recording States**:
- Idle: Neutral gray elements
- Active: Pulsing cyan glow, animated indicators
- Processing: Subtle shimmer effect

**Data Updates**: Smooth number transitions, waveform animations at 60fps

**Modals**: Slide up from bottom, backdrop blur, easy swipe-to-dismiss

**Feedback**: Haptic patterns for key actions (start/stop recording, anomaly detection)

---

## Images

**No hero image required** - this is a functional app interface, not a marketing page.

**In-app imagery**:
- Placeholder camera feeds for SLS detector (gray with grid overlay)
- Icon set for navigation (use Heroicons for ghost, microphone, compass, camera, book icons)
- Tutorial overlays (optional first-run experience with instrumentation callouts)

---

## Session Recording View (Primary Screen)

When actively investigating:
- Split screen: Top 60% = active instrument (EVP/VOX/SLS/Radar)
- Bottom 40% = Quick access secondary instruments (minimized panels)
- Floating timer badge (top-right, always visible)
- Emergency stop button (top-left, red, small)
- Status bar showing battery, signal strength, recording indicator

---

## Key Visual Treatments

**Glow Effects**: Cyan box-shadow on active elements, green for positive confirmations
**Depth**: 3 layers - background (darkest), panels (elevated), modals (highest)
**Borders**: Subtle 1px borders with low opacity, accent borders on focus
**Transparency**: backdrop-blur-md on overlays, semi-transparent panels
**Data Viz**: High contrast cyan/green on dark backgrounds for legibility

---

This creates a professional, field-ready paranormal investigation tool that's both functional and atmospheric - instrumentation clarity meets supernatural mystique.