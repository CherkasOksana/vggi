'use strict';

let gl;               // WebGL context
let surface;          // Surface model
let shProgram;        // Shader program
let spaceball;        // Trackball for rotation

function deg2rad(angle) { return angle * Math.PI / 180; }

// Shader program constructor
function ShaderProgram(name, program) {
    this.name = name;
    this.prog = program;

    this.iAttribVertex = -1;           // Vertex attribute location
    this.iColor = -1;                  // Color uniform location
    this.iModelViewProjectionMatrix = -1; // MVP matrix uniform

    this.Use = function () { gl.useProgram(this.prog); }
}

// Draw function
function draw() {
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    // Projection and view matrices
    let projection = m4.perspective(Math.PI / 8, 1, 8, 12);
    let modelView = spaceball.getViewMatrix();
    let rotate = m4.axisRotation([0.707, 0.707, 0], 0.7);
    let translate = m4.translation(0, 0, -10);
    let mvp = m4.multiply(projection, m4.multiply(translate, m4.multiply(rotate, modelView)));

    gl.uniformMatrix4fv(shProgram.iModelViewProjectionMatrix, false, mvp);
    gl.uniform4fv(shProgram.iColor, [1, 1, 0, 1]);

    surface.Draw();  // Draw the surface
}

// Initialize WebGL
function initGL() {
    let prog = createProgram(gl, vertexShaderSource, fragmentShaderSource);
    shProgram = new ShaderProgram('Basic', prog);
    shProgram.Use();

    shProgram.iAttribVertex = gl.getAttribLocation(prog, "vertex");
    shProgram.iModelViewProjectionMatrix = gl.getUniformLocation(prog, "ModelViewProjectionMatrix");
    shProgram.iColor = gl.getUniformLocation(prog, "color");

    surface = new Model('Surface');

    // Build Richmond's minimal surface
    surface.BuildRichmond(120, 120, [-1.5, 1.5], [-1.5, 1.5]);

    gl.enable(gl.DEPTH_TEST);
}

// Create and link WebGL program
function createProgram(gl, vShader, fShader) {
    let vsh = gl.createShader(gl.VERTEX_SHADER);
    gl.shaderSource(vsh, vShader); gl.compileShader(vsh);
    if (!gl.getShaderParameter(vsh, gl.COMPILE_STATUS))
        throw new Error("Vertex shader error: " + gl.getShaderInfoLog(vsh));

    let fsh = gl.createShader(gl.FRAGMENT_SHADER);
    gl.shaderSource(fsh, fShader); gl.compileShader(fsh);
    if (!gl.getShaderParameter(fsh, gl.COMPILE_STATUS))
        throw new Error("Fragment shader error: " + gl.getShaderInfoLog(fsh));

    let prog = gl.createProgram();
    gl.attachShader(prog, vsh); gl.attachShader(prog, fsh); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS))
        throw new Error("Program link error: " + gl.getProgramInfoLog(prog));

    return prog;
}

// Initialization on page load
function init() {
    let canvas;
    try {
        canvas = document.getElementById("webglcanvas"); gl = canvas.getContext("webgl");
        if (!gl) throw "WebGL not supported";
    }
    catch (e) { document.getElementById("canvas-holder").innerHTML = "<p>WebGL error</p>"; return; }

    try { initGL(); }
    catch (e) { document.getElementById("canvas-holder").innerHTML = "<p>Init error: " + e + "</p>"; return; }

    spaceball = new TrackballRotator(canvas, draw, 0);
    draw();
}
