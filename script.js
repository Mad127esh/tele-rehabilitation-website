
import * as THREE from "https://esm.sh/three@0.180.0";

import { GLTFLoader } from "https://esm.sh/three@0.180.0/examples/jsm/loaders/GLTFLoader.js";


// ========================================
// VARIABLES
// ========================================

let scene;
let camera;
let renderer;
let legModel;


// ========================================
// OPEN LEG HEALTH
// ========================================

window.openLegHealth = function () {

    // Keep the arrow at its final position before showing the section
    const backButton = document.querySelector("#leg-health .section-back-button");

    if (backButton) {
        backButton.style.position = "fixed";
        backButton.style.top = "75px";
        backButton.style.left = "20px";
    }

    // Hide all main sections
    document.querySelectorAll("main > section").forEach(section => {
        section.style.display = "none";
    });

    // Show Leg Health
    const legSection = document.getElementById("leg-health");

    if (legSection) {
        legSection.style.display = "block";
    }

    // Go to top immediately
    window.scrollTo({
        top: 0,
        behavior: "auto"
    });

    // Resize 3D model
    setTimeout(function () {
        if (window.resize3D) {
            window.resize3D();
        }
    }, 100);
};


// ========================================
// HAPTIC MOTOR
// ========================================

window.openHapticMotor = function () {

    // Keep the arrow at its final position before showing the section
    const backButton = document.querySelector("#haptic-motor .section-back-button");

    if (backButton) {
        backButton.style.position = "fixed";
        backButton.style.top = "75px";
        backButton.style.left = "20px";
    }

    // Hide all main sections
    document.querySelectorAll("main > section").forEach(section => {
        section.style.display = "none";
    });

    // Show Haptic Motor
    const hapticSection = document.getElementById("haptic-motor");

    if (hapticSection) {
        hapticSection.style.display = "block";
    }

    // Go to top immediately
    window.scrollTo({
        top: 0,
        behavior: "auto"
    });
};


// ========================================
// OPEN TELE-REHAB AI
// ========================================

window.openTeleRehabAI = function () {

    // Hide all normal website sections
    document.querySelectorAll("main > section").forEach(section => {
        section.style.display = "none";
    });

    // Hide normal website header/navigation
    const header = document.querySelector("header");

    if (header) {
        header.style.display = "none";
    }

    // Hide normal website footer
    const footer = document.querySelector("footer");

    if (footer) {
        footer.style.display = "none";
    }

    // Hide the normal website AI quick-access button
    const aiQuickAccess = document.querySelector(".ai-quick-access");

    if (aiQuickAccess) {
        aiQuickAccess.style.display = "none";
    }

    // Show the AI section
    const aiSection = document.getElementById("tele-rehab-ai");

    if (aiSection) {
        aiSection.style.display = "block";
    }

    // Enable fullscreen AI mode
    document.body.classList.add("ai-mode");

    // Go to the very top
    window.scrollTo({
        top: 0,
        left: 0,
        behavior: "instant"
    });
};


// ========================================
// HOME NAVIGATION
// ========================================

// Receive Home Page request from the AI iframe
window.addEventListener("message", function (event) {

    if (event.origin !== "http://localhost:3000") {
        return;
    }

    if (event.data?.action === "GO_TO_HOME") {
        window.goHome();
    }

});

window.goHome = function () {

    // Exit AI fullscreen mode
    document.body.classList.remove("ai-mode");

    const aiQuickAccess = document.querySelector(".ai-quick-access");

    if (aiQuickAccess) {
        aiQuickAccess.style.display = "";
    }

    // Show normal website header
    const header = document.querySelector("header");

    if (header) {
        header.style.display = "";
    }

    // Show normal website footer
    const footer = document.querySelector("footer");

    if (footer) {
        footer.style.display = "";
    }

    // Remove AI fullscreen class
    const aiSection = document.getElementById("tele-rehab-ai");

    if (aiSection) {
        aiSection.classList.remove("ai-fullscreen");
    }

    // Hide all sections
    document.querySelectorAll("main > section").forEach(section => {
        section.style.display = "none";
    });

    // Show home page sections
    document.querySelector(".hero").style.display = "block";
    document.querySelector(".features").style.display = "grid";
    document.querySelector(".system-overview").style.display = "block";
    document.querySelector(".how-it-works").style.display = "block";

    // Go to top of page
    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

};


// ========================================
// 3D CONTAINER
// ========================================

const container = document.getElementById("leg3d");

if (container) {

    // ========================================
    // SCENE
    // ========================================

    scene = new THREE.Scene();

    scene.background = new THREE.Color(0xeaf6fb);


    // ========================================
    // CAMERA
    // ========================================

    camera = new THREE.PerspectiveCamera(
        45,
        1,
        0.1,
        1000
    );

    camera.position.set(0, 0, 5);


    // ========================================
    // RENDERER
    // ========================================

    renderer = new THREE.WebGLRenderer({
        antialias: true
    });

    renderer.setPixelRatio(window.devicePixelRatio);

    renderer.setSize(
        container.clientWidth,
        container.clientHeight
    );

    container.appendChild(renderer.domElement);


    // ========================================
    // LIGHTS
    // ========================================

    const ambientLight = new THREE.AmbientLight(
        0xffffff,
        2
    );

    scene.add(ambientLight);


    const mainLight = new THREE.DirectionalLight(
        0xffffff,
        3
    );

    mainLight.position.set(
        5,
        8,
        5
    );

    scene.add(mainLight);


    const secondLight = new THREE.DirectionalLight(
        0xffffff,
        1.5
    );

    secondLight.position.set(
        -5,
        3,
        4
    );

    scene.add(secondLight);


    // ========================================
    // LOAD REAL 3D LEG
    // ========================================

    const loader = new GLTFLoader();

    loader.load(
        "./human-leg.glb",

        function (gltf) {

            const loadingMessage = document.querySelector(".model-loading");

            if (loadingMessage) {
                loadingMessage.style.display = "none";
            }

            legModel = gltf.scene;

            /* ========================================
                NATURAL HUMAN SKIN COLOUR
            ======================================== */

            legModel.traverse(function (child) {
                if (child.isMesh && child.material) {

                    if (Array.isArray(child.material)) {
                        child.material.forEach(function (material) {
                            material.color.set("#c98f6b");
                            material.needsUpdate = true;
                        });
                    } else {
                        child.material.color.set("#c98f6b");
                        child.material.needsUpdate = true;
                    }
                }
            });

            console.log("3D Leg loaded successfully!");

            // Add model to scene
            scene.add(legModel);


            // ========================================
            // FIND MODEL SIZE
            // ========================================

            const box = new THREE.Box3().setFromObject(
                legModel
            );

            const center = box.getCenter(
                new THREE.Vector3()
            );

            const size = box.getSize(
                new THREE.Vector3()
            );


            // ========================================
            // CENTER MODEL
            // ========================================

            legModel.position.x -= center.x;

            legModel.position.y -= center.y;

            legModel.position.z -= center.z;


            // ========================================
            // AUTOMATIC SCALE
            // ========================================

            const maxSize = Math.max(
                size.x,
                size.y,
                size.z
            );

            const desiredHeight = 4.5;

            const scale =
                desiredHeight / maxSize;

            legModel.scale.set(
                scale,
                scale,
                scale
            );


            // ========================================
            // MATERIAL SETTINGS
            // ========================================

            legModel.traverse(
                function (object) {

                    if (object.isMesh) {

                        object.castShadow = true;

                        object.receiveShadow = true;

                    }

                }
            );


            // ========================================
            // RESIZE
            // ========================================

            window.resize3D();

        },

        function (progress) {

            console.log(
                "Loading 3D model..."
            );

        },

        function (error) {
            console.error("3D leg model failed to load:", error);

            const loadingMessage = document.querySelector(".model-loading");

            if (loadingMessage) {
                loadingMessage.innerHTML = `
                    <p>
                        ⚠️ Unable to load the 3D leg model.<br>
                        Please check that human-leg.glb is in the project folder.
                    </p>
                `;
            }
        }
    );


    // ========================================
    // MOUSE + TOUCH ROTATION
    // ========================================

    let dragging = false;

    let previousX = 0;
    let previousY = 0;


    // ========================================
    // MOUSE DOWN
    // ========================================

    renderer.domElement.addEventListener(
        "mousedown",
        function (event) {

            dragging = true;

            previousX = event.clientX;
            previousY = event.clientY;

        }
    );


    // ========================================
    // MOUSE MOVE
    // ========================================

    renderer.domElement.addEventListener(
        "mousemove",
        function (event) {

            if (!dragging || !legModel) {
                return;
            }

            const movementX =
                event.clientX - previousX;

            const movementY =
                event.clientY - previousY;

            legModel.rotation.y +=
                movementX * 0.01;

            legModel.rotation.x +=
                movementY * 0.005;

            previousX = event.clientX;
            previousY = event.clientY;

        }
    );


    // ========================================
    // MOUSE UP
    // ========================================

    renderer.domElement.addEventListener(
        "mouseup",
        function () {

            dragging = false;

        }
    );


    // ========================================
    // MOUSE LEAVE
    // ========================================

    renderer.domElement.addEventListener(
        "mouseleave",
        function () {

            dragging = false;

        }
    );


    // ========================================
    // TOUCH START
    // ========================================

    renderer.domElement.addEventListener(
        "touchstart",
        function (event) {

            if (event.touches.length !== 1) {
                return;
            }

            dragging = true;

            previousX = event.touches[0].clientX;
            previousY = event.touches[0].clientY;

        },
        { passive: true }
    );


    // ========================================
    // TOUCH MOVE
    // ========================================

    renderer.domElement.addEventListener(
        "touchmove",
        function (event) {

            if (!dragging || !legModel) {
                return;
            }

            if (event.touches.length !== 1) {
                return;
            }

            const currentX = event.touches[0].clientX;
            const currentY = event.touches[0].clientY;

            const movementX =
                currentX - previousX;

            const movementY =
                currentY - previousY;

            legModel.rotation.y +=
                movementX * 0.01;

            legModel.rotation.x +=
                movementY * 0.005;

            previousX = currentX;
            previousY = currentY;

        },
        { passive: true }
    );


    // ========================================
    // TOUCH END
    // ========================================

    renderer.domElement.addEventListener(
        "touchend",
        function () {

            dragging = false;

        }
    );


    // ========================================
    // CLICK LEG PARTS
    // ========================================

    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    renderer.domElement.addEventListener("click", function (event) {

        if (!legModel) {
            return;
        }

        const rect = renderer.domElement.getBoundingClientRect();

        mouse.x =
            ((event.clientX - rect.left) / rect.width) * 2 - 1;

        mouse.y =
            -((event.clientY - rect.top) / rect.height) * 2 + 1;

        raycaster.setFromCamera(mouse, camera);

        const intersections =
            raycaster.intersectObject(legModel, true);

        if (intersections.length === 0) {
            return;
        }

        const clickedPoint =
            intersections[0].point.clone();

        // Convert clicked point to model coordinates
        const localPoint =
            legModel.worldToLocal(clickedPoint);

        // Find the actual model height
        const modelBox = new THREE.Box3().setFromObject(legModel);

        const minY = modelBox.min.y;
        const maxY = modelBox.max.y;
        const height = maxY - minY;

        const position =
            (intersections[0].point.y - minY) / height;

        let selectedPart;

        if (position > 0.72) {

            selectedPart = "Thigh";

        } else if (position > 0.50) {

            selectedPart = "Knee";

        } else if (position > 0.25) {

            selectedPart = "Calf";

        } else if (position > 0.12) {

            selectedPart = "Ankle";

        } else {

            selectedPart = "Foot";

        }

        showLegInformation(selectedPart);

    });


    // ========================================
    // SHOW LEG INFORMATION
    // ========================================

    window.showLegInformation = function(part) {

        // Highlight selected leg card
        document.querySelectorAll(".part-card").forEach(card => {
            card.classList.remove("selected-part");
        });

        document.querySelectorAll(".part-card").forEach(card => {

            const title = card.querySelector("h2");

            if (title && title.textContent.trim() === part) {
                card.classList.add("selected-part");
            }

        });

        // Highlight selected leg part
        if (legModel) {

            legModel.traverse(function (object) {

                if (object.isMesh && object.material) {

                    if (Array.isArray(object.material)) {

                        object.material.forEach(function (material) {
                            material.emissive.setHex(0x000000);
                            material.emissiveIntensity = 0;
                        });

                    } else {

                        object.material.emissive.setHex(0x000000);
                        object.material.emissiveIntensity = 0;

                    }

                }

            });

        }

        const info =
            document.getElementById("leg-info");

        if (part === "Thigh") {

            info.innerHTML = `
                <h2>Thigh</h2>

                <h3>Common Problems</h3>
                <p>
                    Muscle strain, stiffness and muscle cramps
                    can affect the thigh.
                </p>

                <h3>Why It Can Occur</h3>
                <p>
                    Overuse, sudden physical activity, prolonged
                    sitting or insufficient recovery may contribute
                    to muscle discomfort.
                </p>

                <h3>Common Symptoms</h3>
                <p>
                    Pain, stiffness, tenderness, cramps or difficulty
                    moving the leg comfortably.
                </p>

                <h3>Basic Care & Prevention</h3>
                <p>
                    Gentle movement, gradual exercise, adequate rest
                    and proper hydration can support healthy muscles.
                </p>

                <h3>General Exercises</h3>
                <p>
                    Gentle thigh stretches, walking and simple
                    mobility exercises can help maintain movement.
                    Exercise should be comfortable and not forceful.
                </p>

                <h3>Nutrition & Hydration</h3>
                <p>
                    Maintain a balanced diet with adequate protein,
                    fruits, vegetables and fluids.
                </p>

                <h3>When to Seek Medical Help</h3>
                <p>
                    Seek medical advice for severe or persistent pain,
                    significant swelling, weakness, numbness or symptoms
                    that interfere with normal activities.
                </p>
            `;

        }

        else if (part === "Knee") {

            info.innerHTML = `
                <h2>Knee</h2>

                <h3>About the Knee</h3>
                <p>
                    The knee is a major joint that connects the thigh
                    and lower leg. It helps with walking, standing,
                    sitting and many everyday movements.
                </p>

                <h3>Common Knee Problems</h3>
                <p>
                    Knee discomfort can be associated with muscle
                    strain, overuse, minor injuries, stiffness,
                    inflammation and age-related joint changes.
                </p>

                <h3>Common Symptoms</h3>
                <p>
                    Pain, stiffness, swelling, tenderness, difficulty
                    bending or straightening the knee, and discomfort
                    while walking or using stairs can occur with some
                    knee problems.
                </p>

                <h3>Why Knee Pain Can Occur</h3>
                <p>
                    Common contributing factors include repeated stress
                    on the joint, sudden changes in activity, injuries,
                    muscle weakness, prolonged inactivity and some
                    joint conditions.
                </p>

                <h3>Basic Knee Care</h3>
                <p>
                    Maintain regular gentle movement, avoid sudden
                    increases in physical activity, allow adequate
                    recovery after exercise and maintain a comfortable
                    healthy activity routine.
                </p>

                <h3>General Exercises</h3>
                <p>
                    Gentle walking, range-of-motion movements and
                    appropriate strengthening exercises can support
                    knee function. Exercises should be performed
                    comfortably and should not cause significant pain.
                </p>

                <h3>Healthy Weight & Activity</h3>
                <p>
                    Maintaining a healthy weight and staying physically
                    active can reduce unnecessary stress on the knees.
                    Activity should be increased gradually.
                </p>

                <h3>Nutrition & Hydration</h3>
                <p>
                    A balanced diet containing vegetables, fruits,
                    whole grains and adequate protein supports general
                    health. Drink enough fluids throughout the day.
                </p>

                <h3>What to Avoid</h3>
                <p>
                    Avoid suddenly doing much more activity than usual,
                    repeatedly exercising through significant pain, or
                    ignoring persistent swelling or difficulty moving.
                </p>

                <h3>When to Seek Medical Help</h3>
                <p>
                    Seek medical advice if knee pain is severe,
                    persistent or repeatedly returns, or if there is
                    significant swelling, inability to bear weight,
                    major difficulty moving the knee, or symptoms after
                    a significant injury.
                </p>

                <h3>Important</h3>
                <p>
                    Knee pain can have many different causes. This
                    information is for general education and does not
                    replace assessment by a qualified healthcare
                    professional.
                </p>
            `;

        }

        else if (part === "Calf") {

            info.innerHTML = `
                <h2>Calf</h2>

                <h3>About the Calf</h3>
                <p>
                    The calf contains muscles that help with walking,
                    standing, balance and movements such as pushing
                    the foot down.
                </p>

                <h3>Common Problems</h3>
                <p>
                    Calf discomfort can occur with muscle strain,
                    stiffness, cramps, overuse or minor injuries.
                </p>

                <h3>Common Symptoms</h3>
                <p>
                    Muscle tightness, soreness, cramps, tenderness
                    or discomfort while walking or moving the leg
                    may occur.
                </p>

                <h3>Why It Can Occur</h3>
                <p>
                    Sudden increases in activity, prolonged standing,
                    insufficient recovery, muscle fatigue or certain
                    movements can contribute to calf discomfort.
                </p>

                <h3>Basic Care & Prevention</h3>
                <p>
                    Gentle movement, gradual exercise, adequate rest
                    and regular hydration can support healthy calf
                    muscles.
                </p>

                <h3>General Exercises</h3>
                <p>
                    Gentle calf stretching, comfortable walking and
                    basic ankle mobility exercises can help maintain
                    normal movement.
                </p>

                <h3>Nutrition & Hydration</h3>
                <p>
                    Maintain a balanced diet with adequate protein,
                    fruits and vegetables, and drink enough fluids
                    throughout the day.
                </p>

                <h3>What to Avoid</h3>
                <p>
                    Avoid suddenly increasing exercise intensity or
                    repeatedly exercising through significant pain.
                </p>

                <h3>When to Seek Medical Help</h3>
                <p>
                    Seek medical advice for severe or persistent calf
                    pain, significant swelling, weakness, numbness,
                    difficulty walking, or symptoms that are unusual
                    or worsening.
                </p>

                <h3>Important</h3>
                <p>
                    Calf discomfort can have different causes. This
                    information is for general education and does not
                    replace assessment by a qualified healthcare
                    professional.
                </p>
            `;

        }

        else if (part === "Ankle") {

            info.innerHTML = `
                <h2>Ankle</h2>

                <h3>About the Ankle</h3>
                <p>
                    The ankle connects the lower leg to the foot.
                    It helps provide stability, balance and movement
                    during walking and other daily activities.
                </p>

                <h3>Common Problems</h3>
                <p>
                    Common ankle problems include sprains, stiffness,
                    muscle or tendon strain and discomfort after
                    excessive activity.
                </p>

                <h3>Common Symptoms</h3>
                <p>
                    Pain, tenderness, stiffness, swelling or difficulty
                    moving the ankle may occur with some ankle problems.
                </p>

                <h3>Why It Can Occur</h3>
                <p>
                    Ankle discomfort may occur after twisting or
                    overloading the ankle, sudden changes in activity,
                    repetitive movement or minor injuries.
                </p>

                <h3>Basic Care & Prevention</h3>
                <p>
                    Regular gentle movement, appropriate footwear,
                    gradual increases in activity and good balance
                    can support ankle health.
                </p>

                <h3>General Exercises</h3>
                <p>
                    Gentle ankle rotations, comfortable range-of-motion
                    movements and balance exercises can help maintain
                    mobility. Exercises should be comfortable.
                </p>

                <h3>Nutrition & Hydration</h3>
                <p>
                    A balanced diet with adequate protein, fruits,
                    vegetables and sufficient fluids supports general
                    health and recovery.
                </p>

                <h3>What to Avoid</h3>
                <p>
                    Avoid suddenly increasing activity or repeatedly
                    exercising through significant ankle pain.
                </p>

                <h3>When to Seek Medical Help</h3>
                <p>
                    Seek medical advice if there is severe pain,
                    significant swelling, inability to put weight on
                    the foot, major difficulty moving the ankle or
                    symptoms that do not improve.
                </p>

                <h3>Important</h3>
                <p>
                    Ankle symptoms can have different causes. This
                    information is for general education and does not
                    replace assessment by a qualified healthcare
                    professional.
                </p>
            `;

        }

        else if (part === "Foot") {

            info.innerHTML = `
                <h2>Foot</h2>

                <h3>About the Foot</h3>
                <p>
                    The foot supports body weight and plays an important
                    role in balance, walking and everyday movement.
                </p>

                <h3>Common Problems</h3>
                <p>
                    Foot discomfort can be associated with blisters,
                    muscle strain, stiffness, minor injuries and
                    problems related to footwear or excessive activity.
                </p>

                <h3>Common Symptoms</h3>
                <p>
                    Pain, tenderness, stiffness, swelling or discomfort
                    while standing and walking can occur.
                </p>

                <h3>Why It Can Occur</h3>
                <p>
                    Long periods of standing, increased activity,
                    unsuitable footwear, repetitive stress or minor
                    injuries may contribute to foot discomfort.
                </p>

                <h3>Basic Care & Prevention</h3>
                <p>
                    Wear comfortable, properly fitting footwear,
                    maintain regular movement and allow adequate rest
                    after demanding activities.
                </p>

                <h3>General Exercises</h3>
                <p>
                    Gentle foot and ankle movements, toe movements and
                    comfortable stretching can help maintain mobility.
                    Exercises should not cause significant pain.
                </p>

                <h3>Nutrition & Hydration</h3>
                <p>
                    A balanced diet containing fruits, vegetables,
                    whole grains and adequate protein supports general
                    health. Drink sufficient fluids throughout the day.
                </p>

                <h3>What to Avoid</h3>
                <p>
                    Avoid footwear that causes discomfort and avoid
                    suddenly increasing activity levels.
                </p>

                <h3>When to Seek Medical Help</h3>
                <p>
                    Seek medical advice for severe or persistent pain,
                    significant swelling, difficulty walking, numbness,
                    or symptoms that continue or worsen.
                </p>

                <h3>Important</h3>
                <p>
                    Foot symptoms can have different causes. This
                    information is for general education and does not
                    replace assessment by a qualified healthcare
                    professional.
                </p>
            `;

        }

    }


    // ========================================
    // ZOOM
    // ========================================

    renderer.domElement.addEventListener(
        "wheel",
        function (event) {

            event.preventDefault();

            camera.position.z +=
                event.deltaY * 0.01;


            if (camera.position.z < 2.5) {

                camera.position.z = 2.5;

            }


            if (camera.position.z > 10) {

                camera.position.z = 10;

            }

        },
        {
            passive: false
        }
    );


    // ========================================
    // RESIZE
    // ========================================

    window.resize3D = function () {

        const width =
            container.clientWidth;

        const height =
            container.clientHeight;


        if (width === 0 || height === 0) {
            return;
        }


        camera.aspect =
            width / height;

        camera.updateProjectionMatrix();


        renderer.setSize(
            width,
            height
        );

    };


    // ========================================
    // ANIMATION
    // ========================================

    function animate() {

        requestAnimationFrame(
            animate
        );

        renderer.render(
            scene,
            camera
        );

    }

    animate();


    // ========================================
    // SELECT LEG PART
    // ========================================

    window.selectLegPart = function(part) {

        window.showLegInformation(part);

        const info = document.getElementById("leg-info");

        if (info) {
            info.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        }

    };


    // ========================================
    // CONNECTION METHOD SELECTION
    // ========================================

    document.querySelectorAll(".connection-options button").forEach(button => {

        button.addEventListener("click", function () {

            document.querySelectorAll(".connection-options button")
                .forEach(btn => {
                    btn.classList.remove("selected");
                });

            this.classList.add("selected");

        });

    });


    // ========================================
    // CUSTOM DURATION
    // ========================================

    const durationSelect = document.getElementById("duration");
    const customDuration = document.getElementById("custom-duration");

    if (durationSelect && customDuration) {

        durationSelect.addEventListener("change", function () {

            if (this.value === "custom") {
                customDuration.style.display = "block";
            } else {
                customDuration.style.display = "none";
            }

        });

    }


    // ========================================
    // BLUETOOTH DEVICE CONNECTION
    // ========================================

    const connectButton = document.querySelector(".connect-button");
    const connectionStatus = document.getElementById("connection-status");

    function updateConnectionStatus(message, type) {

        if (!connectionStatus) return;

        connectionStatus.textContent = message;

        if (type === "success") {
            connectionStatus.style.background = "#eafaf1";
            connectionStatus.style.color = "#16803c";
        }

        else if (type === "warning") {
            connectionStatus.style.background = "#fff9e6";
            connectionStatus.style.color = "#9a6700";
        }

        else if (type === "error") {
            connectionStatus.style.background = "#fff4f4";
            connectionStatus.style.color = "#c0392b";
        }

        else {
            connectionStatus.style.background = "#f2f5f7";
            connectionStatus.style.color = "#555";
        }
    }


    let deviceConnected = false;
    let bluetoothDevice = null;
    let bluetoothServer = null;


    // ========================================
    // CONNECT DEVICE
    // ========================================

    if (connectButton) {

        connectButton.addEventListener("click", async function () {

            // Check browser support
            if (!navigator.bluetooth) {

                connectionStatus.textContent =
                    "🔴 Bluetooth is not supported in this browser.";

                connectionStatus.style.background = "#fff4f4";
                connectionStatus.style.color = "#c0392b";

                return;
            }


            try {

                // Searching
                connectionStatus.textContent =
                    "🟡 Searching for ESP32...";

                connectionStatus.style.background = "#fff9e6";
                connectionStatus.style.color = "#9a6700";

                connectButton.textContent = "Searching...";


                // Select Bluetooth device
                bluetoothDevice = await navigator.bluetooth.requestDevice({
                    acceptAllDevices: true
                });


                // Connecting
                connectionStatus.textContent =
                    "🟡 Connecting to device...";

                connectionStatus.style.background = "#fff9e6";
                connectionStatus.style.color = "#9a6700";

                connectButton.textContent = "Connecting...";


                // Connect through GATT
                bluetoothServer =
                    await bluetoothDevice.gatt.connect();


                // Connection successful
                deviceConnected = true;

                connectionStatus.textContent =
                    "🟢 ESP32 connected successfully";

                connectionStatus.style.background = "#eafaf1";
                connectionStatus.style.color = "#16803c";

                connectButton.textContent =
                    "Device Connected";


                // Detect unexpected disconnection
                bluetoothDevice.addEventListener(
                    "gattserverdisconnected",
                    function () {

                        deviceConnected = false;
                        bluetoothServer = null;

                        connectionStatus.textContent =
                            "🔴 ESP32 disconnected";

                        connectionStatus.style.background =
                            "#fff4f4";

                        connectionStatus.style.color =
                            "#c0392b";

                        connectButton.textContent =
                            "Connect Device";
                    }
                );


            } catch (error) {

                deviceConnected = false;
                bluetoothServer = null;

                connectionStatus.textContent =
                    "🔴 ESP32 connection cancelled";

                connectionStatus.style.background =
                    "#fff4f4";

                connectionStatus.style.color =
                    "#c0392b";

                connectButton.textContent =
                    "Connect Device";

                console.log(
                    "Bluetooth connection error:",
                    error
                );

            }

        });

    }


    // ========================================
    // START VIBRATION
    // ========================================

    const startVibrationButton =
        document.getElementById("start-vibration");

    const vibrationStatus =
        document.getElementById("vibration-status");

    if (startVibrationButton) {

        startVibrationButton.addEventListener(
            "click",
            function () {

                const intensity =
                    document.getElementById("intensity").value;

                const pattern =
                    document.getElementById("pattern").value;

                let duration =
                    document.getElementById("duration").value;

                // Custom duration
                if (duration === "custom") {

                    duration = Number(
                        document.getElementById(
                            "custom-duration-value"
                        ).value
                    );

                    if (!duration || duration < 1 || duration > 60) {

                        vibrationStatus.textContent =
                            "⚠️ Please enter a duration between 1 and 60 seconds.";

                        vibrationStatus.style.background =
                            "#fff4f4";

                        vibrationStatus.style.color =
                            "#c0392b";

                        return;
                    }
                }

                const selectedConnection =
                    document.querySelector(".connection-options button.selected");

                if (!selectedConnection) {
                    vibrationStatus.textContent =
                        "⚠️ Please select Bluetooth or Wi-Fi first.";

                    vibrationStatus.style.background =
                        "#fff4f4";

                    vibrationStatus.style.color =
                        "#c0392b";

                    return;
                }

                if (!deviceConnected) {
                    vibrationStatus.textContent =
                        "⚠️ Please connect the device before starting vibration.";

                    vibrationStatus.style.background =
                        "#fff4f4";

                    vibrationStatus.style.color =
                        "#c0392b";

                    return;
                }


                // Show selected settings
                const selectedSettings =
                    document.getElementById("selected-settings");

                if (selectedSettings) {

                    selectedSettings.innerHTML = `
                        <h3>📋 Selected Settings</h3>
                        <p><strong>Connection:</strong> ${selectedConnection.textContent}</p>
                        <p><strong>Intensity:</strong> ${intensity}</p>
                        <p><strong>Duration:</strong> ${duration} seconds</p>
                        <p><strong>Pattern:</strong> ${pattern}</p>
                    `;
                }

                vibrationStatus.textContent =
                    "🟢 Vibration command ready.";

                vibrationStatus.style.background =
                    "#eefaf1";

                vibrationStatus.style.color =
                    "#218838";

                startVibrationButton.disabled = true;
                startVibrationButton.textContent = "VIBRATION READY";

            }
        );

    }


    // ========================================
    // STOP VIBRATION
    // ========================================

    const stopVibrationButton =
        document.getElementById("stop-vibration");

    if (stopVibrationButton) {

        stopVibrationButton.addEventListener(
            "click",
            function () {

                const vibrationStatus =
                    document.getElementById("vibration-status");

                const selectedSettings =
                    document.getElementById("selected-settings");


                // Stop message
                if (vibrationStatus) {

                    vibrationStatus.textContent =
                        "⏹️ Vibration stopped";

                    vibrationStatus.style.background =
                        "#f2f2f2";

                    vibrationStatus.style.color =
                        "#555";

                }


                // Clear selected settings
                if (selectedSettings) {
                    selectedSettings.innerHTML = "";
                }

                // Reset START button
                if (startVibrationButton) {
                    startVibrationButton.disabled = false;
                    startVibrationButton.textContent = "START VIBRATION";
                }

            }
        );

    }


    


    // ========================================
    // ABOUT NAVIGATION
    // ========================================

    window.openAbout = function () {

        // Hide all sections
        document.querySelectorAll("main > section").forEach(section => {
            section.style.display = "none";
        });

        // Show About section
        const aboutSection = document.getElementById("about");

        if (aboutSection) {
            aboutSection.style.display = "block";
        }

        // Go to top
        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    };


    // ========================================
    // 3D LEG CONTROL BUTTONS
    // ========================================

    const resetLegButton = document.getElementById("reset-leg-view");
    const zoomInLegButton = document.getElementById("zoom-in-leg");
    const zoomOutLegButton = document.getElementById("zoom-out-leg");


    // ========================================
    // RESET VIEW
    // ========================================

    if (resetLegButton) {

        resetLegButton.addEventListener("click", function () {

            if (!camera) {
                return;
            }

            camera.position.set(0, 0, 5);
            camera.lookAt(0, 0, 0);

        });

    }


    // ========================================
    // ZOOM IN
    // ========================================

    if (zoomInLegButton) {

        zoomInLegButton.addEventListener("click", function () {

            if (!camera) {
                return;
            }

            camera.position.z = Math.max(
                2.5,
                camera.position.z - 0.5
            );

        });

    }


    // ========================================
    // ZOOM OUT
    // ========================================

    if (zoomOutLegButton) {

        zoomOutLegButton.addEventListener("click", function () {

            if (!camera) {
                return;
            }

            camera.position.z = Math.min(
                10,
                camera.position.z + 0.5
            );

        });

    }


    // ========================================
    // CONNECTION METHOD BUTTONS
    // ========================================

    const bluetoothOption =
        document.getElementById("bluetooth-option");

    const wifiOption =
        document.getElementById("wifi-option");


    if (bluetoothOption) {

        bluetoothOption.addEventListener("click", function () {

            document.querySelectorAll(".connection-options button")
                .forEach(btn => {
                    btn.classList.remove("selected");
                });

            bluetoothOption.classList.add("selected");

            if (connectionStatus) {
                connectionStatus.textContent =
                    "🔵 Bluetooth selected";

                connectionStatus.style.background =
                    "#eef6ff";

                connectionStatus.style.color =
                    "#1769aa";
            }

        });

    }


    if (wifiOption) {

        wifiOption.addEventListener("click", function () {

            document.querySelectorAll(".connection-options button")
                .forEach(btn => {
                    btn.classList.remove("selected");
                });

            wifiOption.classList.add("selected");

            if (connectionStatus) {
                connectionStatus.textContent =
                    "🟢 Wi-Fi selected";

                connectionStatus.style.background =
                    "#eefaf0";

                connectionStatus.style.color =
                    "#218838";
            }

        });

    }

}
