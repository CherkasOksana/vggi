'use strict';

function Model(name) {
    this.name = name;
    this.iVertexBuffer = gl.createBuffer(); // vertex buffer
    this.count = 0;

    this.BufferData = function (vertices) {
        gl.bindBuffer(gl.ARRAY_BUFFER, this.iVertexBuffer); // bind buffer
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STREAM_DRAW); // upload
        this.count = vertices.length / 3;
    }

    this.Draw = function () {
        gl.bindBuffer(gl.ARRAY_BUFFER, this.iVertexBuffer); // bind for draw
        gl.vertexAttribPointer(shProgram.iAttribVertex, 3, gl.FLOAT, false, 0, 0); // attrib
        gl.enableVertexAttribArray(shProgram.iAttribVertex);
        gl.drawArrays(gl.LINE_STRIP, 0, this.count); // draw
    }

    this.BuildRichmond = function (uSteps, vSteps, uRange, vRange) { // build Richmond surface (m=2)
        uSteps = Math.max(2, Math.floor(uSteps || 40));
        vSteps = Math.max(2, Math.floor(vSteps || 40));
        let umin = (uRange && uRange[0] !== undefined) ? uRange[0] : -2;
        let umax = (uRange && uRange[1] !== undefined) ? uRange[1] : 2;
        let vmin = (vRange && vRange[0] !== undefined) ? vRange[0] : -2;
        let vmax = (vRange && vRange[1] !== undefined) ? vRange[1] : 2;

        let vertexList = [];
        const eps = 1e-8;

        for (let j = 0; j <= vSteps; j++) {
            let t = j / vSteps;
            let v = vmin + t * (vmax - vmin);

            if (j % 2 === 0) {
                for (let i = 0; i <= uSteps; i++) {
                    let s = i / uSteps;
                    let u = umin + s * (umax - umin);
                    let denom = u * u + v * v;
                    if (denom < eps) denom = eps;

                    let x = (1 / 3) * Math.pow(u, 3) - u * Math.pow(v, 2) + u / denom;
                    let y = -Math.pow(u, 2) * v + (1 / 3) * Math.pow(v, 3) - v / denom;
                    let z = 2 * u;

                    vertexList.push(x, y, z);
                }
            } else {
                for (let i = uSteps; i >= 0; i--) {
                    let s = i / uSteps;
                    let u = umin + s * (umax - umin);
                    let denom = u * u + v * v;
                    if (denom < eps) denom = eps;

                    let x = (1 / 3) * Math.pow(u, 3) - u * Math.pow(v, 2) + u / denom;
                    let y = -Math.pow(u, 2) * v + (1 / 3) * Math.pow(v, 3) - v / denom;
                    let z = 2 * u;

                    vertexList.push(x, y, z);
                }
            }
        }

        this.BufferData(vertexList); // upload vertices
    }
}
