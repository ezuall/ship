let tex;
let zoom = 1.0;
let rotationX = 0;
let rotationY = 0;
let modelBounds;
let shipData;

function preload() {
    if (typeof modelData !== 'undefined') {
        shipData = modelData.cube1;
    }

    tex = loadImage('b.png', 
        () => console.log('Loaded b.png'),
        () => {
            tex = loadImage('b.jpg', 
                () => console.log('Loaded b.jpg'),
                () => console.log('No texture found, using fallback colors')
            );
        }
    );
}

function calculateBounds(data) {
    if (!data) return { center: [0, 0, 0], maxDim: 1 };
    let min = [Infinity, Infinity, Infinity];
    let max = [-Infinity, -Infinity, -Infinity];
    let allVertices = [...data.quads, ...data.triangles];
    allVertices.forEach(v => {
        for (let i = 0; i < 3; i++) {
            if (v[i] < min[i]) min[i] = v[i];
            if (v[i] > max[i]) max[i] = v[i];
        }
    });
    let center = min.map((m, i) => (m + max[i]) / 2);
    let size = max.map((m, i) => m - min[i]);
    return { center, maxDim: Math.max(...size, 0.1) };
}

function setup() {
    createCanvas(windowWidth, windowHeight, WEBGL);
    rotationX = PI;
    modelBounds = calculateBounds(shipData);
}

function draw() {
    background(15);
    
    ambientLight(150);
    pointLight(255, 255, 255, 200, -200, 400);
    
    if (mouseIsPressed) {
        rotationY += (mouseX - pmouseX) * 0.01;
        rotationX += (mouseY - pmouseY) * 0.01;
    }
    
    if (!shipData) return;

    push();
    let displayScale = (height / 2.5) / modelBounds.maxDim * zoom;
    scale(displayScale);
    rotateX(rotationX);
    rotateY(rotationY);
    translate(-modelBounds.center[0], -modelBounds.center[1], -modelBounds.center[2]);
    
    if (tex) {
        texture(tex);
        textureMode(NORMAL);
        noStroke();
    } else {
        fill(100, 180, 255);
        stroke(255, 50);
        strokeWeight(1 / displayScale);
    }
    
    beginShape(QUADS);
    for (let v of shipData.quads) {
        if (v.length >= 5) vertex(v[0], v[1], v[2], v[3], v[4]);
        else vertex(v[0], v[1], v[2]);
    }
    endShape();
    
    beginShape(TRIANGLES);
    for (let v of shipData.triangles) {
        if (v.length >= 5) vertex(v[0], v[1], v[2], v[3], v[4]);
        else vertex(v[0], v[1], v[2]);
    }
    endShape();
    pop();
}

function mouseWheel(event) {
    zoom *= (event.delta > 0 ? 0.9 : 1.1);
    zoom = constrain(zoom, 0.1, 20);
    return false;
}

function windowResized() {
    resizeCanvas(windowWidth, windowHeight);
}
