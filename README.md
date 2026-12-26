# 🪐 Paulo Solar

An interactive 3D space explorer you control with your hand, right in the browser.

**Live demo:** https://paul-discovery-technologies.netlify.app/

## Features

- Five worlds: Solar System, Inside Earth, Inside the Sun, Milky Way and Black Hole
- Webcam hand-gesture control, plus mouse and slider controls
- Exploded views with facts about each part
- Guided tour across all the worlds
- Music, with a built-in Jingle Bells chime as a fallback

## Controls

| Gesture | Action |
|---|---|
| Open hand | Pull apart |
| Fist | Assemble |
| Tilt hand | Rotate |
| Point | Inspect a part |
| Pinch | Focus on a part |
| Peace sign | Next world |
| Two hands | Zoom |

| Key | Action |
|---|---|
| 1–5 | Jump to a world |
| T | Start or stop the tour |
| M | Music on or off |

Drag to rotate, scroll to zoom and click a label to inspect.

## Built with

- HTML, CSS and JavaScript
- [Three.js](https://threejs.org/) for 3D graphics
- [MediaPipe Hand Landmarker](https://ai.google.dev/edge/mediapipe/solutions/vision/hand_landmarker) for hand tracking

## Run it locally

1. Clone the repository:
   ```bash
   git clone https://github.com/Emakporpaul/paulo-solar.git
   ```
2. Open the folder in VS Code.
3. Right-click `index.html` and choose **Open with Live Server**.

An internet connection is needed to load the libraries. The camera works on `localhost` or HTTPS.

## Privacy

Hand tracking runs in your browser. The app does not upload your video.

## Note

Sizes and distances are not to scale.

## Author

**Emakpor Paul** · [@Emakporpaul](https://github.com/Emakporpaul)
AI/ML Engineer · Computer Vision · MLOps
