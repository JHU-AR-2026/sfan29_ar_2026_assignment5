const canvas = document.getElementById("renderCanvas");
const engine = new BABYLON.Engine(canvas, true);

const createScene = async function () {
  const scene = new BABYLON.Scene(engine);

  // 1. Camera & Lighting (for desktop preview before entering XR)
  const camera = new BABYLON.ArcRotateCamera(
    "camera",
    -Math.PI / 2,
    Math.PI / 2.5,
    3.0,
    new BABYLON.Vector3(0, 0.4, 0),
    scene
  );
  camera.attachControl(canvas, true);
  camera.wheelPrecision = 50;

  const hemiLight = new BABYLON.HemisphericLight("hemi", new BABYLON.Vector3(0, 1, 0), scene);
  hemiLight.intensity = 1.1;

  const dirLight = new BABYLON.DirectionalLight("dir", new BABYLON.Vector3(-1, -2, 1), scene);
  dirLight.position = new BABYLON.Vector3(2, 4, -2);
  dirLight.intensity = 0.8;

  // 2. Parent anchor so all 3 GLB models share the exact same transform
  const duckAnchor = new BABYLON.TransformNode("duckAnchor", scene);
  duckAnchor.position = new BABYLON.Vector3(0, 0, 1.5); // 1.5m in front of user in XR
  duckAnchor.scaling = new BABYLON.Vector3(0.5, 0.5, 0.5); // Adjust scale if needed

  // 3. Helper to load each GLB and bind it to duckAnchor
  async function loadDuckVariant(fileName) {
    const res = await BABYLON.SceneLoader.ImportMeshAsync("", "./models/", fileName, scene);
    const root = res.meshes[0];
    root.parent = duckAnchor;
    root.setEnabled(false);

    // Stop auto-play until explicitly triggered
    res.animationGroups.forEach((ag) => ag.stop());
    return {
      root,
      anim: res.animationGroups[0] || null
    };
  }

  const variants = {
    quack: await loadDuckVariant("Dunck_Quack.glb"),
    angry: await loadDuckVariant("Dunck_Angry.glb"),
    walk:  await loadDuckVariant("Dunck_Walk.glb")
  };

  // 4. Switch active model + animation cleanly
  let currentMode = null;
  function setDuckAnimation(mode, loop = true) {
    currentMode = mode;
    Object.entries(variants).forEach(([key, item]) => {
      const isActive = key === mode;
      item.root.setEnabled(isActive);
      if (item.anim) {
        item.anim.stop();
        if (isActive) {
          item.anim.start(loop, 1.0, item.anim.from, item.anim.to, false);
        }
      }
    });
  }

  // Start in Walk mode on load
  setDuckAnimation("walk", true);

  // 5. Interactive UI Buttons (works on desktop AND via XR laser pointer)
  const ui = BABYLON.GUI.AdvancedDynamicTexture.CreateFullscreenUI("UI");
  const panel = new BABYLON.GUI.StackPanel();
  panel.isVertical = false;
  panel.height = "70px";
  panel.verticalAlignment = BABYLON.GUI.Control.VERTICAL_ALIGNMENT_BOTTOM;
  panel.paddingBottom = "20px";
  ui.addControl(panel);

  function addActionButton(label, mode, loop) {
    const btn = BABYLON.GUI.Button.CreateSimpleButton(`btn_${mode}`, label);
    btn.width = "160px";
    btn.height = "50px";
    btn.color = "white";
    btn.background = "#2b6cb0";
    btn.cornerRadius = 8;
    btn.paddingLeft = "8px";
    btn.paddingRight = "8px";
    btn.onPointerUpObservable.add(() => setDuckAnimation(mode, loop));
    panel.addControl(btn);
  }

  addActionButton("1: Quack", "quack", true);
  addActionButton("2: Angry", "angry", true);
  addActionButton("3: Walk",  "walk",  true);

  // 6. Keyboard shortcuts (1, 2, 3) for fast desktop verification
  window.addEventListener("keydown", (e) => {
    if (e.key === "1") setDuckAnimation("quack", true);
    if (e.key === "2") setDuckAnimation("angry", true);
    if (e.key === "3") setDuckAnimation("walk", true);
  });

  // 7. Enable WebXR (AR immersive-ar with automatic VR/inline fallback)
  try {
    const xr = await scene.createDefaultXRExperienceAsync({
      uiOptions: {
        sessionMode: "immersive-ar",
        referenceSpaceType: "local-floor"
      },
      optionalFeatures: true
    });

    // Cycle animations when pressing the primary XR controller trigger
    const modes = ["quack", "angry", "walk"];
    xr.input.onControllerAddedObservable.add((controller) => {
      controller.onMotionControllerInitObservable.add((motionController) => {
        const trigger = motionController.getComponentOfType("trigger");
        if (trigger) {
          trigger.onButtonStateChangedObservable.add(() => {
            if (trigger.changes.pressed && trigger.pressed) {
              const nextIdx = (modes.indexOf(currentMode) + 1) % modes.length;
              setDuckAnimation(modes[nextIdx], true);
            }
          });
        }
      });
    });
  } catch (err) {
    console.warn("WebXR not available on this device/browser; desktop controls active.", err);
  }

  return scene;
};

createScene().then((scene) => {
  engine.runRenderLoop(() => scene.render());
});
window.addEventListener("resize", () => engine.resize());