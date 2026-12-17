"""Author the watertight hero mesh with NumPy, SciPy and scikit-image.

Run from the repository root with python scripts/hero/model.py.
"""
import gzip
import struct
from pathlib import Path

import numpy as np
from scipy.interpolate import PchipInterpolator
from scipy.ndimage import gaussian_filter, map_coordinates
from skimage.measure import marching_cubes

# Each rib is a spline of (x, y, z, radius) control points. Overlapping ribs
# form rounded welds, with apertures recalling the bays in a braced structure.
RIBS = [
    # Swept arch and left pier.
    [(-1.16, -1.37, .23, .11), (-1.36, -.75, .10, .21),
     (-1.28, -.02, .16, .23), (-1.06, .63, .24, .19),
     (-.65, 1.13, .20, .20), (-.16, 1.53, .01, .23),
     (.38, 1.52, -.22, .20), (.90, 1.13, -.36, .16)],
    # Offset rear pier.
    [(.90, 1.13, -.36, .16), (1.16, .76, -.40, .21),
     (1.12, .21, -.29, .25), (1.30, -.30, -.20, .20),
     (1.23, -.85, -.11, .23), (.87, -1.19, -.07, .27),
     (.31, -1.59, .26, .20), (-.15, -1.52, .41, .14)],
    # Foundation sill, weighted at the left joint.
    [(-1.16, -1.37, .23, .11), (-.90, -1.45, .27, .22),
     (-.49, -1.44, .33, .20), (-.15, -1.52, .41, .14),
     (.31, -1.59, .26, .20)],
    # Strong diagonal in front, with a wider shoulder and a drawn lower edge.
    [(-.48, 1.30, .12, .20), (-.39, .89, .34, .30),
     (-.21, .44, .52, .26), (.16, .01, .61, .17),
     (.46, -.30, .59, .18), (.71, -.75, .49, .23),
     (.87, -1.19, -.07, .22)],
    # Mid-span tie, bending behind the front diagonal.
    [(-1.27, .09, .16, .21), (-.82, .20, .00, .17),
     (-.31, .38, -.13, .15), (.21, .63, -.15, .17),
     (.62, .79, -.19, .19), (1.16, .76, -.40, .20)],
    # Lower return brace, pulled forward as it approaches the sill.
    [(-.92, -1.44, .28, .16), (-.76, -1.04, .48, .19),
     (-.48, -.71, .62, .19), (-.05, -.54, .70, .14),
     (.46, -.30, .59, .17)],
    # Short gusset connects the two depth planes into one casting.
    [(.49, -.33, .58, .15), (.72, -.30, .25, .13),
     (1.04, -.36, .04, .12), (1.30, -.30, -.20, .16)],
]

STEP = .020
ORIGIN = np.array([-1.95, -2.12, -1.32], dtype=np.float32)
SIZE = (195, 211, 132)
AXES = [start + STEP * np.arange(size, dtype=np.float32) for start, size in zip(ORIGIN, SIZE)]


def smooth_union(a, b, blend):
    transition = np.maximum(blend - np.abs(a - b), 0) / blend
    return np.minimum(a, b) - transition**2 * blend * .25


def rib_field(controls):
    rib = np.full(SIZE, 1.5, np.float32)
    curve = PchipInterpolator(np.linspace(0, 1, len(controls)), controls, axis=0)
    samples = curve(np.linspace(0, 1, 45)).astype(np.float32)
    for start, end in zip(samples[:-1], samples[1:]):
        # Limit the local grid to the capsule and its field-blending margin.
        padding = max(start[3], end[3]) + .42
        bounds = [
            slice(axis.searchsorted(min(a, b) - padding), axis.searchsorted(max(a, b) + padding))
            for a, b, axis in zip(start, end, AXES)
        ]
        xyz = np.ix_(*(axis[bound] - a for axis, bound, a in zip(AXES, bounds, start)))
        delta = end[:3] - start[:3]
        along = np.clip(sum(q * d for q, d in zip(xyz, delta)) / (delta @ delta), 0, 1)
        distance = np.sqrt(sum((q - d * along)**2 for q, d in zip(xyz, delta)))
        distance -= start[3] + (end[3] - start[3]) * along
        view = rib[tuple(bounds)]
        np.minimum(view, distance, out=view)
    return rib


def main():
    field = np.full(SIZE, 1.5, np.float32)
    for controls in RIBS:
        field = smooth_union(field, rib_field(controls), .28)
    x, y, z = np.ix_(*AXES)
    # Shallow irregularities pull the highlights across each curved member.
    field += .030 * np.sin(5*x + 2*y - 3*z) * np.sin(4*y + 2*z)
    field += .014 * np.sin(9*x - 3*y + 4*z) * np.sin(7*y - 7*z)
    field = gaussian_filter(field, 1.3)
    positions, faces, _, _ = marching_cubes(
        field, level=0, spacing=(STEP,) * 3, step_size=2, allow_degenerate=False
    )
    # Sample the continuous field gradient to keep tight reflections smooth
    # even when the triangles around a rib junction have uneven sizes.
    gradients = np.gradient(field)
    normals = np.stack([map_coordinates(axis, positions.T / STEP, order=1) for axis in gradients], axis=1)
    normals /= np.linalg.norm(normals, axis=1, keepdims=True)
    packed_normals = np.rint(normals * 127).astype('i1')
    positions += ORIGIN
    assert len(positions) < 65536
    points = np.rint(positions * 10000).astype('<i2')
    triangles = faces.astype('<u2')
    payload = b''.join([
        struct.pack('<II', len(points), triangles.size),
        triangles.tobytes(),
        points.tobytes(),
        packed_normals.tobytes(),
    ])
    output = Path('public/hero/structure.mesh')
    output.write_bytes(gzip.compress(payload, mtime=0))
    print(f'{len(points):,} vertices, {len(triangles):,} triangles, {output.stat().st_size:,} bytes')


if __name__ == '__main__':
    main()
