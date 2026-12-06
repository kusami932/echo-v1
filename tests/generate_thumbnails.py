"""Generate the 28 editorial-style SVG thumbnails for Echo (16:9, 640x360).

All scenes share one muted palette so that no viewpoint receives a
distinct colour identity; variety comes from the subject of each scene.
Usage: python3 tests/generate_thumbnails.py assets/thumbnails
"""
import sys, os

W, H = 640, 360

SKY = ["#DCE6EE", "#E6E0D5", "#E1E8DE", "#E5E1EC", "#DCE8E6", "#ECE4DA"]
BLD = ["#C9BFAE", "#B8C2C9", "#D4C4B0", "#AEB8B0", "#CDB9A8", "#BFC7D1", "#C4B6C4"]
WIN = "#8FA1AE"
WIN2 = "#F3EFE6"
TREE = ["#7E9C7A", "#6F8F6C", "#8DAA86"]
TRUNK = "#7A6A5A"
GROUND = "#E9E4DA"
PAVE = "#DAD3C5"
ROAD = "#A2A6AA"
MARK = "#F4F1EA"
INK = "#3E4652"
CLOTH = ["#7C8DB0", "#B07C6E", "#6E8F8A", "#C2A061", "#8A7CA8", "#5D6B7A", "#9A8F6E"]
SKIN = ["#6B5B53", "#A47E64", "#D2A98A", "#4E4039", "#C08E6E"]
ACC = "#5965D8"


def r(x, y, w, h, f, rx=0, extra=""):
    return f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" rx="{rx}" fill="{f}" {extra}/>'


def c(x, y, rad, f, extra=""):
    return f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{rad:.1f}" fill="{f}" {extra}/>'


def p(pts, f, extra=""):
    s = " ".join(f"{a:.1f},{b:.1f}" for a, b in pts)
    return f'<polygon points="{s}" fill="{f}" {extra}/>'


def line(x1, y1, x2, y2, col, w=2, extra=""):
    return f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke="{col}" stroke-width="{w}" stroke-linecap="round" {extra}/>'


def path(d, f="none", stroke=None, w=2):
    s = f' stroke="{stroke}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"' if stroke else ""
    return f'<path d="{d}" fill="{f}"{s}/>'


def sky(col, sun=None):
    out = r(0, 0, W, H, col)
    if sun:
        out += c(sun[0], sun[1], 26, "#FFFFFF", 'opacity="0.7"')
    return out


def building(x, top, w, base, col, cols=3, rows=4, win=WIN):
    out = r(x, top, w, base - top, col)
    gx = w / (cols + 1)
    gy = (base - top - 20) / (rows + 0.5)
    ww = min(14, gx * 0.55)
    for i in range(cols):
        for j in range(rows):
            wy = top + 14 + j * gy
            if wy + 16 > base - 8:
                continue
            out += r(x + gx * (i + 1) - ww / 2, wy, ww, min(16, gy * 0.6), win, 1, 'opacity="0.85"')
    return out


def skyline(base, seed=0, x0=0, x1=W):
    out = ""
    x = x0
    k = seed
    while x < x1:
        w = 70 + (k * 37) % 50
        h = 90 + (k * 53) % 80
        out += building(x, base - h, w, base, BLD[k % len(BLD)], cols=2 + k % 2, rows=3 + k % 2)
        x += w + 6
        k += 1
    return out


def tree(x, gy, s=1.0, col=None):
    col = col or TREE[int(x) % 3]
    return (r(x - 3 * s, gy - 46 * s, 6 * s, 46 * s, TRUNK) +
            c(x, gy - 60 * s, 24 * s, col) + c(x - 14 * s, gy - 48 * s, 14 * s, col) + c(x + 14 * s, gy - 48 * s, 14 * s, col))


def person(x, gy, s=1.0, k=0):
    cl = CLOTH[k % len(CLOTH)]
    sk = SKIN[k % len(SKIN)]
    return (r(x - 6 * s, gy - 20 * s, 5 * s, 20 * s, INK, 2 * s) + r(x + 1 * s, gy - 20 * s, 5 * s, 20 * s, INK, 2 * s) +
            r(x - 8 * s, gy - 44 * s, 16 * s, 27 * s, cl, 6 * s) + c(x, gy - 51 * s, 7 * s, sk))


def seated(x, gy, s=1.0, k=0):
    cl = CLOTH[k % len(CLOTH)]
    sk = SKIN[k % len(SKIN)]
    return (r(x - 7 * s, gy - 38 * s, 14 * s, 22 * s, cl, 6 * s) + r(x - 2 * s, gy - 18 * s, 14 * s, 5 * s, INK, 2 * s) +
            r(x + 8 * s, gy - 18 * s, 5 * s, 18 * s, INK, 2 * s) + c(x, gy - 45 * s, 7 * s, sk))


def chair(x, gy, s=1.0):
    return r(x - 9 * s, gy - 18 * s, 22 * s, 4 * s, "#8C7B6A") + r(x - 9 * s, gy - 38 * s, 4 * s, 38 * s, "#8C7B6A") + r(x + 9 * s, gy - 16 * s, 4 * s, 16 * s, "#8C7B6A")


def bike(x, gy, s=1.0, k=0, rider=True):
    col = CLOTH[(k + 2) % len(CLOTH)]
    out = (c(x - 18 * s, gy - 12 * s, 12 * s, "none", f'stroke="{INK}" stroke-width="{3*s}"') +
           c(x + 18 * s, gy - 12 * s, 12 * s, "none", f'stroke="{INK}" stroke-width="{3*s}"') +
           path(f"M{x-18*s},{gy-12*s} L{x-4*s},{gy-30*s} L{x+12*s},{gy-30*s} L{x+18*s},{gy-12*s} M{x-4*s},{gy-30*s} L{x+2*s},{gy-12*s} L{x-18*s},{gy-12*s}", stroke=col, w=3 * s))
    if rider:
        cl = CLOTH[k % len(CLOTH)]
        out += (path(f"M{x-2*s},{gy-34*s} L{x+4*s},{gy-60*s}", stroke=cl, w=11 * s) +
                path(f"M{x},{gy-34*s} L{x+4*s},{gy-14*s}", stroke=INK, w=5 * s) +
                path(f"M{x+4*s},{gy-56*s} L{x+14*s},{gy-36*s}", stroke=cl, w=5 * s) +
                c(x + 6 * s, gy - 70 * s, 7 * s, SKIN[k % len(SKIN)]))
    return out


def wheelchair(x, gy, s=1.0, k=1):
    cl = CLOTH[k % len(CLOTH)]
    return (c(x, gy - 16 * s, 16 * s, "none", f'stroke="{INK}" stroke-width="{3.5*s}"') + c(x + 22 * s, gy - 5 * s, 5 * s, INK) +
            r(x - 8 * s, gy - 46 * s, 16 * s, 26 * s, cl, 6 * s) + r(x - 2 * s, gy - 24 * s, 22 * s, 6 * s, INK, 3 * s) +
            r(x + 16 * s, gy - 24 * s, 5 * s, 18 * s, INK, 2 * s) + c(x, gy - 53 * s, 7 * s, SKIN[k % len(SKIN)]) +
            line(x - 12 * s, gy - 44 * s, x - 12 * s, gy - 20 * s, INK, 3 * s))


def bus(x, gy, w=200, col="#7C9CA6", label=True):
    h = 78
    out = r(x, gy - h - 10, w, h, col, 12) + r(x, gy - 30, w, 8, "#FFFFFF", 0, 'opacity="0.35"')
    n = int((w - 40) / 34)
    for i in range(n):
        out += r(x + 14 + i * 34, gy - h + 2, 26, 26, "#E8EEF1", 3)
    out += r(x + w - 30, gy - h + 2, 20, 52, "#D6DEE2", 3)
    out += c(x + 36, gy - 10, 12, INK) + c(x + w - 40, gy - 10, 12, INK) + c(x + 36, gy - 10, 5, "#BFC4C8") + c(x + w - 40, gy - 10, 5, "#BFC4C8")
    return out


def car(x, gy, col, s=1.0, facing=1):
    out = (r(x, gy - 26 * s, 80 * s, 18 * s, col, 7 * s) + p([(x + 16 * s, gy - 26 * s), (x + 26 * s, gy - 40 * s), (x + 56 * s, gy - 40 * s), (x + 66 * s, gy - 26 * s)], col) +
           p([(x + 22 * s, gy - 27 * s), (x + 29 * s, gy - 37 * s), (x + 39 * s, gy - 37 * s), (x + 39 * s, gy - 27 * s)], "#E8EEF1") +
           p([(x + 43 * s, gy - 27 * s), (x + 43 * s, gy - 37 * s), (x + 54 * s, gy - 37 * s), (x + 61 * s, gy - 27 * s)], "#E8EEF1") +
           c(x + 18 * s, gy - 8 * s, 8 * s, INK) + c(x + 62 * s, gy - 8 * s, 8 * s, INK))
    return out


def ground(y, col=GROUND):
    return r(0, y, W, H - y, col)


def paving(y):
    out = ground(y, PAVE)
    for i in range(1, 6):
        yy = y + i * (H - y) / 6
        out += line(0, yy, W, yy, "#CFC7B8", 1.2)
    return out


def bench(x, gy, s=1.0):
    return r(x, gy - 18 * s, 60 * s, 6 * s, "#8C7B6A", 2) + r(x, gy - 32 * s, 60 * s, 5 * s, "#8C7B6A", 2) + r(x + 6 * s, gy - 14 * s, 4 * s, 14 * s, INK) + r(x + 50 * s, gy - 14 * s, 4 * s, 14 * s, INK)


def planter(x, gy, w=60):
    return r(x, gy - 22, w, 22, "#B9AC98", 3) + c(x + w * 0.25, gy - 26, 12, TREE[2]) + c(x + w * 0.55, gy - 30, 15, TREE[0]) + c(x + w * 0.8, gy - 25, 11, TREE[1])


def umbrella_table(x, gy, col):
    return (p([(x - 40, gy - 78), (x, gy - 98), (x + 40, gy - 78)], col) + r(x - 2, gy - 80, 4, 80, "#8C7B6A") +
            r(x - 22, gy - 30, 44, 5, "#8C7B6A", 2) + r(x - 2, gy - 28, 4, 28, "#8C7B6A"))


def access_sign(x, y, s=1.0):
    # Simple universal-access style sign: square with a seated-figure glyph.
    return (r(x - 2 * s, y, 4 * s, 110 * s, "#7D858C") + r(x - 20 * s, y - 36 * s, 40 * s, 40 * s, "#5D7FA6", 4) +
            c(x + 1 * s, y - 27 * s, 4 * s, "#FFFFFF") +
            c(x, y - 10 * s, 8 * s, "none", f'stroke="#FFFFFF" stroke-width="{2.5*s}"') +
            path(f"M{x},{y-22*s} L{x},{y-12*s} L{x+9*s},{y-12*s} L{x+12*s},{y-4*s}", stroke="#FFFFFF", w=2.5 * s))


def wrap(inner):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" '
            f'preserveAspectRatio="xMidYMid slice" aria-hidden="true">{inner}</svg>\n')


# --------------------------------------------------------------- scenes
def A01():
    o = sky(SKY[0], (520, 70)) + skyline(230, 1) + paving(230)
    for x in (70, 230, 410, 570):
        o += tree(x, 250, 1.15)
    for i, (x, y) in enumerate([(130, 320), (180, 300), (300, 335), (350, 300), (470, 325), (520, 300)]):
        o += person(x, y, 1.0 + (y - 300) / 120, i)
    return o


def A02():
    o = sky(SKY[2], (90, 60)) + skyline(215, 3) + ground(215, PAVE)
    o += r(0, 280, W, 40, "#B7C4B0") + line(0, 300, W, 300, MARK, 3, 'stroke-dasharray="18 14"')
    for x in (40, 160, 280, 400, 520, 630):
        o += tree(x, 240, 1.0)
    for x in (90, 330, 470):
        o += planter(x, 270, 70)
    o += bike(220, 318, 0.9, 1) + person(560, 350, 1.1, 4) + person(600, 350, 1.0, 2)
    return o


def A03():
    o = sky(SKY[1], (540, 60)) + skyline(180, 5) + ground(180, PAVE)
    o += f'<ellipse cx="320" cy="270" rx="120" ry="34" fill="#BFCBD2"/>' + f'<ellipse cx="320" cy="264" rx="96" ry="22" fill="#A7BAC6"/>'
    o += r(312, 200, 16, 62, "#C9C2B4", 4) + c(320, 196, 14, "#D7E2E8")
    for i, (x, y) in enumerate([(120, 300), (160, 330), (470, 310), (520, 340), (560, 300), (90, 350)]):
        o += person(x, y, 0.9 + (y - 300) / 150, i + 2)
    o += bench(200, 340, 0.9) + tree(40, 230, 0.9) + tree(600, 230, 0.9)
    return o


def A04():
    o = sky(SKY[4], (100, 70)) + skyline(200, 2) + ground(200, GROUND)
    o += r(0, 250, W, 70, ROAD) + r(0, 250, W, 22, "#A9B7A0") + line(0, 290, W, 290, MARK, 3, 'stroke-dasharray="20 16"')
    for x in (60, 330, 600):
        o += tree(x, 240, 0.9)
    o += bike(200, 272, 1.0, 0) + bike(420, 272, 1.0, 3)
    o += person(500, 350, 1.1, 1) + c(545, 344, 9, "#8C7B6A") + r(535, 336, 26, 12, "#8C7B6A", 6) + line(508, 322, 540, 336, INK, 1.5)
    return o


def A05():
    o = sky(SKY[0], (540, 60)) + skyline(170, 6) + ground(170, "#B9CBB0")
    o += path("M-10,360 C150,300 260,250 330,220 S520,180 650,190", f="none", stroke="#E6DFD0", w=36)
    for x, y, s in [(60, 250, 1.0), (180, 210, 0.8), (450, 300, 1.2), (590, 260, 1.0), (300, 190, 0.6)]:
        o += tree(x, y, s)
    o += bench(380, 240, 0.8) + person(250, 300, 1.0, 5) + person(140, 345, 1.1, 3)
    return o


def A06():
    o = sky(SKY[5]) + building(40, 40, 560, 230, BLD[2], cols=5, rows=2)
    o += r(70, 150, 500, 80, "#7E6E62") + r(90, 160, 200, 60, "#E8EEF1", 2) + r(310, 160, 50, 70, "#5E5048") + r(380, 160, 170, 60, "#E8EEF1", 2)
    for i in range(10):
        o += p([(60 + i * 52, 130), (112 + i * 52, 130), (104 + i * 52, 152), (68 + i * 52, 152)], ["#C9A68A", "#F0ECE4"][i % 2])
    o += paving(230)
    o += umbrella_table(140, 330, "#B9A18C") + umbrella_table(320, 340, "#9EB0A7") + umbrella_table(500, 330, "#B9A18C")
    o += seated(110, 330, 0.9, 1) + seated(290, 340, 0.9, 4) + seated(470, 330, 0.9, 2)
    return o


def A07():
    o = sky(SKY[2], (100, 60)) + skyline(210, 4) + ground(210, GROUND)
    o += r(0, 300, W, 8, "#9A9EA2") + r(0, 316, W, 6, "#9A9EA2")
    o += line(80, 120, 80, 300, "#7D858C", 3) + line(560, 120, 560, 300, "#7D858C", 3) + line(0, 128, W, 128, INK, 1.5)
    o += r(120, 200, 400, 100, "#A6BFC2", 26) + r(120, 278, 400, 8, "#FFFFFF", 0, 'opacity="0.5"')
    for i in range(7):
        o += r(146 + i * 52, 214, 40, 36, "#E8EEF1", 4)
    o += line(300, 200, 320, 130, INK, 2) + line(340, 200, 320, 130, INK, 2)
    o += tree(40, 290, 0.9) + tree(600, 290, 0.9)
    return o


def meeting_room(col):
    o = r(0, 0, W, H, col) + r(0, 250, W, 110, "#D9D0C2")
    return o


def A08():
    o = meeting_room("#E7E2D9")
    o += r(200, 40, 240, 140, "#FFFFFF", 6) + r(220, 60, 120, 10, "#B8C2C9", 4) + r(220, 80, 200, 8, "#DCDFE3", 4) + r(220, 96, 160, 8, "#DCDFE3", 4)
    o += r(230, 120, 30, 46, "#AEB8B0") + r(270, 136, 30, 30, "#C9BFAE") + r(310, 110, 30, 56, "#B8C2C9") + r(350, 128, 30, 38, "#CDB9A8")
    o += r(470, 160, 50, 90, "#8C7B6A", 4) + person(495, 160, 0.9, 3)
    for row, y in enumerate((290, 345)):
        for i in range(6):
            x = 70 + i * 90 + row * 30
            o += seated(x, y, 0.95, i + row)
    return o


def A09():
    o = r(0, 0, W, H, "#EEEAE1")
    for i in range(6):
        for j in range(4):
            x, y = 30 + i * 100, 25 + j * 85
            o += r(x, y, 80, 65, BLD[(i + j) % len(BLD)], 4, 'opacity="0.8"')
    o += r(0, 100, W, 16, "#9DB894") + r(320, 0, 16, H, "#9DB894") + c(328, 108, 40, "#9DB894")
    for x, y in [(120, 108), (520, 108), (328, 260)]:
        o += c(x, y, 9, "#FFFFFF") + c(x, y, 5, ACC)
    o += path("M30,300 L230,300 L230,330", stroke=INK, w=2) + r(470, 290, 140, 50, "#FFFFFF", 6, 'opacity="0.9"') + r(484, 304, 60, 8, "#B8C2C9", 4) + r(484, 320, 100, 6, "#DCDFE3", 3)
    return o


def placeholder():
    o = r(0, 0, W, H, "#D5D8DC")
    for i in range(-H, W, 36):
        o += line(i, H, i + H, 0, "#C6CACF", 14)
    o += r(170, 120, 300, 120, "#F4F5F6", 12)
    o += r(198, 146, 44, 44, "#C6CACF", 8) + path("M210,168 L230,168 M220,158 L220,178", stroke="#7C838C", w=3)
    o += r(258, 150, 180, 10, "#9AA1A9", 5) + r(258, 170, 140, 8, "#C6CACF", 4)
    o += ('<text x="320" y="222" text-anchor="middle" font-family="Inter, system-ui, sans-serif" font-size="15" '
          'font-weight="600" fill="#5B626B" letter-spacing="1">SIMULATED EXAMPLE</text>')
    return o


def B01():
    o = sky(SKY[0], (560, 60)) + skyline(200, 7) + ground(200, PAVE)
    o += r(0, 262, W, 60, ROAD) + r(0, 252, W, 12, "#D6C38A") + line(0, 300, W, 300, MARK, 3, 'stroke-dasharray="20 16"')
    o += bus(360, 262, 230, "#8FAFB5")
    o += r(60, 150, 140, 8, "#7D858C") + r(66, 158, 4, 96, "#7D858C") + r(190, 158, 4, 96, "#7D858C") + r(80, 168, 100, 60, "#D9E4EA", 2, 'opacity="0.7"')
    o += access_sign(250, 160, 1.0)
    o += wheelchair(120, 350, 1.0, 1) + person(200, 350, 1.0, 4) + person(40, 350, 1.0, 6)
    return o


def B02():
    o = sky(SKY[1]) + building(40, 30, 560, 240, BLD[4], cols=5, rows=2)
    o += r(80, 140, 480, 100, "#6E7F86") + r(100, 150, 220, 82, "#E8EEF1", 2) + r(340, 150, 60, 90, "#5A666C") + r(420, 150, 120, 82, "#E8EEF1", 2)
    o += r(80, 118, 480, 26, "#F0ECE4", 3) + r(200, 125, 240, 12, "#B8AFA2", 4)
    o += r(440, 170, 70, 28, "#FFFFFF", 4) + ('<text x="475" y="189" text-anchor="middle" font-family="Inter, system-ui, sans-serif" font-size="14" font-weight="700" fill="#4E5A60">OPEN</text>')
    for i in range(4):
        o += r(130 + i * 46, 196, 36, 30, ["#C9A68A", "#AEB8B0", "#D4C4B0", "#BFC7D1"][i], 3)
    o += paving(240) + person(250, 330, 1.1, 2) + r(400, 290, 40, 34, "#C6A77F", 3) + r(440, 300, 30, 24, "#B9976F", 3) + person(500, 335, 1.05, 5)
    return o


def house(x, gy, w, col, roof):
    return r(x, gy - 70, w, 70, col) + p([(x - 8, gy - 70), (x + w / 2, gy - 112), (x + w + 8, gy - 70)], roof) + r(x + w / 2 - 10, gy - 38, 20, 38, "#7E6E62") + r(x + 10, gy - 58, 18, 16, WIN) + r(x + w - 28, gy - 58, 18, 16, WIN)


def B03():
    o = sky(SKY[4], (90, 60)) + ground(140, "#C5D2BC")
    for i, x in enumerate((20, 150, 280, 410, 530)):
        o += house(x, 200, 90, BLD[i % len(BLD)], ["#9B8577", "#8796A0", "#A58F7C"][i % 3])
    o += r(0, 230, W, 90, ROAD) + line(0, 275, W, 275, MARK, 3, 'stroke-dasharray="22 16"') + ground(320, PAVE)
    o += car(40, 268, "#B07C6E") + car(170, 268, "#7C8DB0") + car(300, 268, "#C2A061") + car(430, 268, "#8A7CA8")
    o += car(100, 312, "#6E8F8A") + car(250, 312, "#9A8F6E") + car(400, 312, "#5D6B7A") + car(540, 312, "#B07C6E")
    return o


def B04():
    o = meeting_room("#E4E6EA")
    o += r(60, 40, 180, 110, "#FFFFFF", 6) + r(78, 60, 80, 10, "#CDB9A8", 4) + r(78, 80, 140, 8, "#DCDFE3", 4) + r(78, 96, 110, 8, "#DCDFE3", 4) + r(78, 112, 130, 8, "#DCDFE3", 4)
    o += r(420, 50, 160, 100, "#F2E7C9", 4) + r(440, 70, 50, 30, "#F7D98A", 2) + r(500, 70, 50, 30, "#C9DDE8", 2) + r(440, 106, 50, 30, "#D8E6C9", 2)
    o += f'<ellipse cx="320" cy="290" rx="200" ry="38" fill="#B9A894"/>'
    for i, x in enumerate((150, 230, 320, 410, 490)):
        o += seated(x, 270, 1.0, i + 1)
    o += r(280, 270, 30, 10, "#FFFFFF", 2) + r(380, 272, 26, 8, "#FFFFFF", 2) + c(200, 276, 6, "#E8EEF1")
    return o


def B05():
    o = sky(SKY[5], (540, 60)) + skyline(200, 8) + ground(200, PAVE) + r(0, 280, W, 80, ROAD) + r(0, 274, W, 8, "#C9C2B4")
    x, gy = 140, 330
    o += r(x, gy - 110, 220, 96, "#D9DDE0", 8) + r(x + 220, gy - 80, 80, 66, "#C8CED2", 10) + r(x + 236, gy - 72, 46, 26, "#E8EEF1", 4)
    o += r(x + 20, gy - 90, 120, 10, "#B8C2C9", 4) + c(x + 50, gy - 12, 16, INK) + c(x + 250, gy - 12, 16, INK) + c(x + 50, gy - 12, 6, "#BFC4C8") + c(x + 250, gy - 12, 6, "#BFC4C8")
    o += r(80, 236, 34, 30, "#C6A77F", 3) + r(86, 210, 26, 26, "#B9976F", 3) + line(70, 270, 70, 200, INK, 3) + line(70, 270, 120, 270, INK, 3)
    o += person(40, 272, 1.0, 3) + person(470, 272, 0.9, 1)
    return o


def cone(x, gy, s=1.0):
    return p([(x - 12 * s, gy), (x, gy - 36 * s), (x + 12 * s, gy)], "#D9925F") + r(x - 6 * s, gy - 22 * s, 12 * s, 5 * s, "#FFFFFF") + r(x - 15 * s, gy - 3 * s, 30 * s, 4 * s, "#B8764A")


def B06():
    o = sky(SKY[3], (100, 70)) + skyline(200, 9) + ground(200, PAVE) + r(0, 250, W, 110, ROAD)
    for i in range(3):
        x = 120 + i * 150
        o += r(x, 260, 120, 20, "#F0ECE4", 3) + r(x + 10, 260, 20, 20, "#D9925F") + r(x + 50, 260, 20, 20, "#D9925F") + r(x + 90, 260, 20, 20, "#D9925F")
        o += r(x + 8, 280, 6, 30, "#7D858C") + r(x + 106, 280, 6, 30, "#7D858C")
    for x in (80, 240, 400, 560):
        o += cone(x, 345, 1.0)
    o += r(560, 140, 4, 120, "#7D858C") + r(520, 110, 84, 50, "#F0ECE4", 4) + r(532, 122, 60, 8, "#9AA1A9", 4) + r(532, 138, 40, 8, "#C6CACF", 4)
    o += c(70, 180, 20, "#C64F4F") + r(56, 176, 28, 8, "#FFFFFF") + r(68, 200, 4, 60, "#7D858C")
    return o


def B07():
    o = sky(SKY[0], (520, 60))
    x = 0
    k = 3
    while x < W:
        w = 60 + (k * 29) % 40
        h = 120 + (k * 61) % 120
        o += building(x, 260 - h, w, 260, BLD[k % len(BLD)], cols=2, rows=5)
        x += w + 4
        k += 1
    o += r(0, 260, W, 100, ROAD) + line(0, 310, W, 310, MARK, 3, 'stroke-dasharray="22 16"')
    o += car(60, 300, "#7C8DB0") + car(260, 300, "#C2A061") + car(470, 300, "#6E8F8A") + car(160, 350, "#B07C6E") + car(380, 350, "#8A7CA8")
    return o


def B08():
    o = sky(SKY[1], (90, 60)) + skyline(180, 10) + ground(180, PAVE)
    o += r(0, 290, W, 70, ROAD) + r(0, 280, W, 12, "#C9C2B4")
    o += p([(300, 292), (360, 292), (380, 280), (280, 280)], "#BDB5A7")
    for i in range(6):
        for j in range(2):
            o += c(300 + i * 11, 250 + j * 11, 3.5, "#D6B55A")
    o += r(292, 240, 76, 26, "#D6B55A", 2, 'opacity="0.35"')
    o += wheelchair(220, 278, 1.2, 2) + person(470, 278, 1.1, 4) + access_sign(560, 170, 1.0) + bench(40, 270, 1.0)
    return o


def B09():
    o = sky(SKY[2], (540, 60)) + skyline(190, 11) + ground(190, PAVE)
    o += r(0, 220, W, 140, ROAD) + r(0, 220, W, 50, "#B79B93") + r(0, 300, W, 30, "#A9B7A0")
    o += line(0, 270, W, 270, MARK, 3) + line(0, 300, W, 300, MARK, 3) + line(0, 285, W, 285, MARK, 2, 'stroke-dasharray="14 12"')
    o += ('<text x="60" y="252" font-family="Inter, system-ui, sans-serif" font-size="16" font-weight="700" fill="#F4F1EA" letter-spacing="2">BUS</text>')
    o += bus(300, 268, 240, "#8FAFB5") + car(120, 298, "#C2A061", 0.8) + bike(160, 328, 0.8, 2) + bike(420, 328, 0.8, 5)
    return o


def I01():
    o = r(0, 0, W, H, "#EEF0F2")
    for i in range(7):
        o += line(40 + i * 95, 0, 40 + i * 95, H, "#D7DBE0", 14)
    for j in range(4):
        o += line(0, 40 + j * 95, W, 40 + j * 95, "#D7DBE0", 14)
    o += path("M-10,300 C120,260 220,330 360,280 S560,240 660,270", stroke="#B9CBD8", w=26)
    o += r(215, 115, 210, 120, "#5965D8", 8, 'opacity="0.14"') + r(215, 115, 210, 120, "none", 8, f'stroke="{ACC}" stroke-width="3" stroke-dasharray="10 8"')
    for x, y in [(260, 160), (340, 200), (390, 145)]:
        o += path(f"M{x},{y} C{x-14},{y-16} {x-12},{y-34} {x},{y-34} C{x+12},{y-34} {x+14},{y-16} {x},{y} Z", f="#6D7787") + c(x, y - 22, 5, "#FFFFFF")
    o += r(470, 30, 140, 76, "#FFFFFF", 8) + r(484, 46, 14, 14, ACC, 3, 'opacity="0.5"') + r(506, 49, 80, 8, "#B8C2C9", 4) + r(484, 74, 14, 14, "#6D7787", 7) + r(506, 77, 60, 8, "#B8C2C9", 4)
    return o


def I02():
    o = r(0, 0, W, H, "#E9EDF1")
    o += r(160, 30, 260, 310, "#FFFFFF", 10, 'stroke="#D3D8DE" stroke-width="2"') + r(186, 56, 150, 14, "#9AA1A9", 6)
    for i in range(6):
        y = 100 + i * 36
        o += r(186, y, 18, 18, "none", 4, 'stroke="#8D96A3" stroke-width="2.5"')
        if i < 3:
            o += path(f"M190,{y+9} L195,{y+14} L201,{y+4}", stroke="#5E8C6A", w=3)
        o += r(216, y + 4, 160 - (i % 3) * 30, 10, "#DCDFE3", 5)
    o += c(450, 230, 52, "#DCE6EE", 'stroke="#6D7787" stroke-width="10"') + line(488, 268, 540, 320, "#6D7787", 16)
    return o


def G01():
    o = r(0, 0, W, H, "#E3E6F0")
    nodes = [(110, 90), (90, 260), (200, 180), (440, 180), (540, 90), (560, 270), (320, 60), (320, 310)]
    for x, y in nodes:
        o += line(320, 180, x, y, "#A5ADC8", 3)
    o += line(110, 90, 90, 260, "#C3C8DA", 2) + line(540, 90, 560, 270, "#C3C8DA", 2)
    for x, y in nodes:
        o += c(x, y, 14, "#FFFFFF", 'stroke="#8B93B3" stroke-width="3"')
    o += r(260, 120, 120, 120, "#6F78A8", 16) + r(284, 144, 72, 72, "#9AA2CB", 8)
    for i in range(4):
        o += r(270 + i * 28, 104, 8, 16, "#6F78A8") + r(270 + i * 28, 240, 8, 16, "#6F78A8")
        o += r(244, 130 + i * 28, 16, 8, "#6F78A8") + r(380, 130 + i * 28, 16, 8, "#6F78A8")
    return o


def G02():
    o = r(0, 0, W, H, "#EEE9E1") + r(0, 280, W, 80, "#D3C6B4")
    frames = [(50, 70, 150, 110, "#B8C2C9"), (240, 50, 160, 150, "#C9BFAE"), (440, 80, 150, 100, "#AEB8B0")]
    for x, y, w, h, col in frames:
        o += r(x - 8, y - 8, w + 16, h + 16, "#7E6E62", 3) + r(x, y, w, h, col)
        o += p([(x, y + h), (x + w * 0.4, y + h * 0.45), (x + w * 0.65, y + h * 0.7), (x + w * 0.8, y + h * 0.5), (x + w, y + h)], "#8E9B8A") + c(x + w * 0.78, y + h * 0.28, h * 0.1, "#F2EDE3")
    o += r(330, 220, 60, 60, "#E4DDD2") + c(360, 200, 22, "#B2A79A")
    o += person(170, 330, 1.2, 4) + person(520, 335, 1.15, 0)
    return o


def G03():
    o = r(0, 0, W, H, "#E2E9EC")
    o += r(240, 30, 160, 300, "#4E5A66", 24) + r(252, 52, 136, 250, "#EEF3F5", 10) + c(320, 316, 6, "#8D96A3")
    o += r(286, 150, 68, 56, ACC, 8, 'opacity="0.85"') + path("M298,150 L298,128 C298,104 342,104 342,128 L342,150", stroke=ACC, w=8) + c(320, 172, 7, "#FFFFFF") + r(317, 174, 6, 16, "#FFFFFF", 2)
    o += r(270, 230, 100, 10, "#C6CED6", 5) + r(286, 250, 68, 8, "#D8DEE3", 4)
    o += path("M470,120 L530,140 L530,190 C530,230 500,252 470,264 C440,252 410,230 410,190 L410,140 Z", f="#9DB4AA") + path("M448,190 L466,208 L498,170", stroke="#FFFFFF", w=7)
    o += path("M120,150 L160,150 M110,190 L170,190 M130,230 L160,230", stroke="#B7C3CB", w=8)
    return o


def G04():
    o = r(0, 0, W, H, "#ECE6DC") + r(0, 270, W, 90, "#CDBFA9")
    o += r(170, 110, 260, 160, "#4E4F55", 16) + r(170, 150, 260, 80, "#8C7B6A") + r(200, 90, 70, 26, "#4E4F55", 6) + r(360, 96, 40, 18, "#6C6E74", 4)
    o += c(300, 190, 58, "#2F3136") + c(300, 190, 42, "#5C6A7A") + c(300, 190, 22, "#2B3440") + c(288, 176, 8, "#B8C6D4", 'opacity="0.7"')
    o += r(470, 220, 90, 56, "#C6A77F", 6) + r(478, 210, 28, 14, "#4E4F55", 3) + path("M560,248 C600,250 610,290 580,310 L520,310", stroke="#5B4E43", w=6)
    return o


def G05():
    o = sky(SKY[2], (520, 70)) + ground(250, "#B9CBB0")
    o += tree(90, 290, 1.5) + tree(550, 290, 1.5)
    o += path("M100,190 C220,290 420,290 540,190", stroke="#C9A68A", w=4) + path("M100,190 C230,272 410,272 540,190 L540,200 C420,300 220,300 100,200 Z", f="#D9925F", stroke=None)
    o += r(250, 236, 60, 8, "#7C8DB0", 3)
    o += r(410, 300, 36, 40, "#F0ECE4", 6) + path("M446,310 C462,310 462,330 446,330", stroke="#F0ECE4", w=5) + path("M420,292 C414,280 428,276 422,264", stroke="#FFFFFF", w=3)
    o += r(340, 320, 54, 10, "#8A7CA8", 2) + r(342, 312, 50, 8, "#C2A061", 2)
    return o


def plant(x, gy, col, h=60):
    return (p([(x - 26, gy - 44), (x + 26, gy - 44), (x + 20, gy), (x - 20, gy)], col) +
            path(f"M{x},{gy-44} C{x-30},{gy-44-h*0.6} {x-40},{gy-44-h} {x-10},{gy-44-h}", f=TREE[1]) +
            path(f"M{x},{gy-44} C{x+30},{gy-44-h*0.5} {x+42},{gy-44-h*0.9} {x+12},{gy-44-h*1.05}", f=TREE[0]) +
            path(f"M{x},{gy-44} C{x-6},{gy-44-h*0.8} {x+6},{gy-44-h*1.2} {x},{gy-44-h*1.3}", f=TREE[2]))


def G06():
    o = r(0, 0, W, H, "#EFEBE4")
    o += r(380, 30, 220, 220, "#FFFFFF", 4) + r(386, 36, 208, 208, "#D7E6EE") + line(490, 36, 490, 244, "#FFFFFF", 6) + line(386, 140, 594, 140, "#FFFFFF", 6)
    o += r(30, 160, 330, 10, "#8C7B6A", 2) + r(30, 300, 580, 12, "#8C7B6A", 2)
    o += plant(80, 160, "#C6A77F", 50) + plant(190, 160, "#B8C2C9", 40) + plant(300, 160, "#CDB9A8", 55)
    o += plant(130, 300, "#BFC7D1", 70) + plant(300, 300, "#C9A68A", 60) + plant(480, 300, "#C4B6C4", 75)
    return o


SCENES = {
    "A01": A01, "A02": A02, "A03": A03, "A04": A04, "A05": A05, "A06": A06, "A07": A07, "A08": A08, "A09": A09, "A10": placeholder,
    "B01": B01, "B02": B02, "B03": B03, "B04": B04, "B05": B05, "B06": B06, "B07": B07, "B08": B08, "B09": B09, "B10": placeholder,
    "I01": I01, "I02": I02,
    "G01": G01, "G02": G02, "G03": G03, "G04": G04, "G05": G05, "G06": G06,
}

if __name__ == "__main__":
    out = sys.argv[1]
    os.makedirs(out, exist_ok=True)
    for k, fn in SCENES.items():
        with open(os.path.join(out, k + ".svg"), "w") as f:
            f.write(wrap(fn()))
    print(len(SCENES), "thumbnails written")
