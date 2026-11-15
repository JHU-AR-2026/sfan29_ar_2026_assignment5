HW 5: 3D Character Modeling, Animation & WebXR Deployment ("Dunck")

=====================================================================



Interactive 3D character pipeline created in Blender 5.3.0 and deployed in a Babylon.js WebXR scene. The character ("Dunck") features facial expressions driven by Shape Keys (Quack, Angry) and a full skeletal walk cycle driven by an IK-rigged Armature (Walk).



---------------------------------------------------------------------

1. REPOSITORY STRUCTURE

---------------------------------------------------------------------



HW_5/

├── Dunck.blend                 # Master Blender 5.3.0 scene (mesh, materials, shape keys, IK rig, actions)

├── Dunck_Quack.glb             # Exported glTF binary for the Quack shape key animation

├── Dunck_Angry.glb             # Exported glTF binary for the Angry shape key animation

├── Dunck_Walk.glb              # Exported glTF binary for the Armature IK walk cycle

├── media/                      # Screen recordings and screenshots for Q2 & Q3

└── Q3/                         # Babylon.js WebXR interactive application

    ├── index.html              # Entry point loading Babylon.js core, glTF loader, and GUI via CDN

    ├── app.js                  # Scene setup, WebXR session config, and animation state switcher

    └── models/                 # Runtime .glb assets loaded by the web app

        ├── Dunck_Quack.glb

        ├── Dunck_Angry.glb

        └── Dunck_Walk.glb



---------------------------------------------------------------------

2. LOCAL DEPLOYMENT INSTRUCTIONS (Q3 WEB APP)

---------------------------------------------------------------------



Because modern browsers block loading local .glb assets over the file:// protocol due to CORS restrictions, serve the Q3 directory over a local HTTP server.



Option A: Python Built-in HTTP Server

1. Open a terminal inside the Q3 folder:

   cd Q3

2. Start the local server on port 8000:

   python -m http.server 8000

3. Open your browser and navigate to:

   http://localhost:8000



Option B: VS Code Live Server

1. Open the HW_5 folder in VS Code.

2. Right-click Q3/index.html and select "Open with Live Server".



---------------------------------------------------------------------

3. GITHUB PAGES DEPLOYMENT (OPTIONAL LIVE URL)

---------------------------------------------------------------------



To host the WebXR scene directly on GitHub:

1. Push the HW_5 repository to GitHub.

2. Go to Settings > Pages in your repository.

3. Under "Build and deployment", select "Deploy from a branch", choose "main" (and "/root"), and click Save.

4. Once deployed, access the interactive scene at:

   https://<your-username>.github.io/<repo-name>/Q3/



---------------------------------------------------------------------

4. CONTROLS & WEBXR INTERACTION

---------------------------------------------------------------------



* On-Screen / XR Laser UI Buttons: Click "1: Quack", "2: Angry", or "3: Walk" at the bottom of the viewport to switch animations in real time.

* Keyboard Shortcuts: Press 1 (Quack), 2 (Angry), or 3 (Walk) on desktop.

* Camera Navigation: Left-click and drag to orbit, right-click and drag to pan, and scroll to zoom.

* WebXR Mode: Click the headset/goggles icon in the bottom-right corner to enter immersive-ar (supported on WebXR headsets or via the Chrome WebXR API Emulator). Pull the primary controller trigger or point-and-click the 3D UI buttons to cycle animations.