"""Generate a self-contained, aspect-preserving Firefly projection grid."""
import argparse
from pathlib import Path


def grid(width: int, height: int) -> str:
    if min(width, height) <= 0:
        raise ValueError("Dimensions must be positive")
    rows = round(16 * height / width)
    if not 2 <= rows <= 26:
        raise ValueError("Use a conventional landscape projector frame")
    grid_height = rows * 100
    parts = [f'''<!doctype html><meta charset="utf-8"><title>Firefly · Click for fullscreen</title>
<style>html,body{{margin:0;height:100%;background:#000;overflow:hidden}}svg{{display:block;cursor:none}}
text{{font:bold 34px sans-serif;fill:#a5f4ed;text-anchor:middle;dominant-baseline:central}}</style>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 {grid_height}" preserveAspectRatio="none">
<rect width="1600" height="{grid_height}" fill="#14253b" stroke="white" stroke-width="12"/>''']
    for x in range(100, 1600, 100):
        parts.append(f'<path d="M{x} 0V{grid_height}" stroke="#b4cdde" stroke-width="2"/>')
    for y in range(100, grid_height, 100):
        parts.append(f'<path d="M0 {y}H1600" stroke="#b4cdde" stroke-width="2"/>')
    for y in (50, grid_height - 50):
        for column in range(1, 15):
            parts.append(f'<text x="{100 * column + 50}" y="{y}">{column}</text>')
    for x in (50, 1550):
        for row in range(1, rows - 1):
            parts.append(f'<text x="{x}" y="{100 * row + 50}">{chr(64 + row)}</text>')
    for label, x, y in (("TL", 50, 50), ("TR", 1550, 50), ("BL", 50, grid_height - 50), ("BR", 1550, grid_height - 50)):
        parts.append(f'<text style="fill:#ffda76" x="{x}" y="{y}">{label}</text>')
    ring_y = 90 * width * grid_height / (height * 1600)
    parts.append(f'''<g stroke="#ffda76" stroke-width="4" fill="none"><path d="M800 0V{grid_height} M0 {grid_height / 2}H1600"/><ellipse cx="800" cy="{grid_height / 2}" rx="90" ry="{ring_y}"/></g></svg>
<script>document.onclick=()=>document.documentElement.requestFullscreen();function fit(){{const w=Math.min(innerWidth,innerHeight*{width}/{height}),s=document.querySelector('svg').style;s.width=w+'px';s.height=w*{height}/{width}+'px';s.margin='auto';document.body.style.paddingTop=Math.max(0,(innerHeight-w*{height}/{width})/2)+'px'}}onresize=fit;fit()</script>''')
    return "\n".join(parts)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--width", type=int, required=True)
    parser.add_argument("--height", type=int, required=True)
    parser.add_argument("--output", default="grid.html", type=Path)
    args = parser.parse_args()
    args.output.write_text(grid(args.width, args.height), encoding="utf-8")
