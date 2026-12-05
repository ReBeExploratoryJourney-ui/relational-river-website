#!/usr/bin/env python3
"""Illustrated printable posters (posters/<slug>.pdf) for each inlet.

Same layout as tools/inlet_cards.py, plus a playful illustration for each
poster. Beings are drawn as themselves: no faces or human features.
    python3 tools/poster_art/posters.py            # all posters
    python3 tools/poster_art/posters.py crow-free  # preview PNGs only in /tmp/posters
"""
import base64, re, subprocess, sys, textwrap, random
from pathlib import Path
from xml.sax.saxutils import escape
import qrcode

ROOT = Path(__file__).resolve().parent.parent.parent
LOGO = base64.b64encode((ROOT / 'assets' / 'e8c0fc7b44ab44f6fd08f8a17c9a0149.png').read_bytes()).decode()
OUT = Path('/tmp/posters'); OUT.mkdir(exist_ok=True)
INK = '#2F2B28'; CREAM = '#F5EEE1'
L1, L2, L3, L4 = '#4F7A4A', '#6E9659', '#3C6640', '#86A86C'
TERRA, TERRAD, SAND, SANDD = '#C48A5C', '#A8714A', '#E6C394', '#D9A877'
TEAL, SKY, LAV, GOLD, NIGHT = '#1D5E6B', '#9FD3DC', '#B7AEDB', '#E8C77A', '#231C4D'

def lines(ls, x, y, size, lh, fill, family, weight='normal', style='normal', anchor='start'):
    return ''.join(f'<text x="{x}" y="{y + i*lh}" font-family="{family}" font-size="{size}" font-weight="{weight}" font-style="{style}" fill="{fill}" text-anchor="{anchor}">{escape(l)}</text>' for i, l in enumerate(ls))

def qr_path(url):
    q = qrcode.QRCode(border=0, error_correction=qrcode.constants.ERROR_CORRECT_M)
    q.add_data(url); q.make(fit=True)
    m = q.get_matrix(); n = len(m)
    return n, ''.join(f'<rect x="{x}" y="{y}" width="1.02" height="1.02"/>' for y, row in enumerate(m) for x, v in enumerate(row) if v)

def heart(x, y, rot, s, fill, vein=True):
    v = f'<path d="M0 -2 L0 -30" stroke="{L3}" stroke-width="1.4" stroke-linecap="round"/>' if vein else ''
    return f'<g transform="translate({x:.1f} {y:.1f}) rotate({rot:.0f}) scale({s})"><path d="M0 0 C -14 -4 -20 -18 -16 -28 C -12 -38 -2 -38 0 -32 C 2 -38 12 -38 16 -28 C 20 -18 14 -4 0 0 Z" fill="{fill}"/>{v}</g>'

def cloud(x, y, s, fill='#FFFFFF', op=1):
    return f'<g transform="translate({x} {y}) scale({s})" opacity="{op}"><path d="M-40 10 C -58 10 -60 -12 -42 -14 C -42 -34 -14 -40 -6 -24 C 0 -42 32 -42 34 -18 C 54 -20 58 10 38 10 Z" fill="{fill}"/></g>'

def sun(x, y, r, rays=True):
    out = f'<circle cx="{x}" cy="{y}" r="{r}" fill="{GOLD}"/>'
    if rays:
        for i in range(10):
            import math; a = i * math.pi / 5
            out += f'<line x1="{x+math.cos(a)*(r+6):.1f}" y1="{y+math.sin(a)*(r+6):.1f}" x2="{x+math.cos(a)*(r+14):.1f}" y2="{y+math.sin(a)*(r+14):.1f}" stroke="{GOLD}" stroke-width="3" stroke-linecap="round"/>'
    return out

def drops(xs, y0, n=3, col=SKY):
    return ''.join(f'<path d="M{x} {y0+i*14} c -3 5 -4 8 0 9 c 4 -1 3 -4 0 -9 z" fill="{col}"/>' for x in xs for i in range(n))

def crescent(x, y, r, bg):
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="#F3E6C4"/><circle cx="{x+r*0.45}" cy="{y-r*0.25}" r="{r*0.9}" fill="{bg}"/>'

def star(x, y, s, fill=GOLD):
    return f'<path transform="translate({x} {y}) scale({s})" d="M0 -6 L1.6 -1.8 L6 -1.8 L2.4 1 L3.8 5.6 L0 2.8 L-3.8 5.6 L-2.4 1 L-6 -1.8 L-1.6 -1.8 Z" fill="{fill}"/>'

# Each art function draws in a 300 x 240 box, ground near y = 236.
def el_nino():
    o = sun(238, 46, 26)
    o += cloud(80, 52, 1.1, '#FFFFFF') + drops([58, 76, 94], 70, 2, '#6FB3C4')
    o += '<defs><linearGradient id="warm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E9A86E"/><stop offset="0.35" stop-color="#5FA3A8"/><stop offset="1" stop-color="#1D5E6B"/></linearGradient></defs>'
    o += '<path d="M0 170 C 30 150 50 120 90 118 C 128 116 140 150 120 162 C 150 168 170 140 200 140 C 240 140 260 170 300 160 L300 240 L0 240 Z" fill="url(#warm)"/>'
    o += '<path d="M90 118 C 112 118 122 134 112 146 C 104 140 96 138 88 142" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/>'
    o += '<path d="M10 200 C 40 194 60 206 90 200 M170 210 C 200 204 230 214 260 208" stroke="#FFFFFF" stroke-opacity="0.6" stroke-width="2" fill="none" stroke-linecap="round"/>'
    o += '<g transform="translate(210 200)"><path d="M0 0 C 10 -8 26 -8 34 0 C 26 8 10 8 0 0 Z" fill="#F2B25C"/><path d="M34 0 L44 -7 L44 7 Z" fill="#F2B25C"/><circle cx="8" cy="-1" r="1.6" fill="#2F2B28"/></g>'
    return o

def climate_weather():
    o = f'<path d="M100 150 L200 150 L192 230 L108 230 Z" fill="{TERRA}"/><path d="M200 168 C 230 168 230 210 196 212" fill="none" stroke="{TERRA}" stroke-width="9" stroke-linecap="round"/><ellipse cx="150" cy="150" rx="50" ry="7" fill="{TERRAD}"/>'
    o += f'<path d="M136 140 C 126 124 146 116 136 98 M164 140 C 174 124 154 116 166 98" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity="0.9"/>'
    o += '<path d="M60 92 A 90 90 0 0 1 240 92" fill="none" stroke="#E8A0A0" stroke-width="6" opacity="0.7"/><path d="M68 92 A 82 82 0 0 1 232 92" fill="none" stroke="#E8C77A" stroke-width="6" opacity="0.7"/><path d="M76 92 A 74 74 0 0 1 224 92" fill="none" stroke="#9FD3DC" stroke-width="6" opacity="0.7"/>'
    o += sun(186, 42, 18) + cloud(146, 58, 1.0, '#FFFFFF') + drops([128, 146, 164], 72, 1, '#6FB3C4')
    o += f'<path d="M206 70 L198 84 L206 84 L200 98" fill="none" stroke="{GOLD}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>'
    return o

def whos_missing():
    o = f'<rect x="0" y="222" width="300" height="14" fill="#CFC7B8"/><line x1="0" y1="222" x2="300" y2="222" stroke="{INK}" stroke-opacity="0.3"/>'
    o += f'<path d="M180 222 L180 120 L222 84 L264 120 L264 222 Z" fill="{SAND}"/><rect x="208" y="170" width="26" height="52" fill="{TERRAD}"/><rect x="190" y="132" width="22" height="22" fill="#FFFFFF"/><rect x="232" y="132" width="22" height="22" fill="#FFFFFF"/>'
    o += f'<rect x="56" y="140" width="10" height="82" fill="#8C5A3C"/><circle cx="60" cy="110" r="38" fill="{L2}"/><circle cx="36" cy="128" r="22" fill="{L1}"/><circle cx="86" cy="126" r="24" fill="{L1}"/>'
    dash = f'fill="none" stroke="{INK}" stroke-width="2" stroke-dasharray="4 4" stroke-linecap="round"'
    o += f'<path d="M110 208 C 112 190 140 182 160 192 C 172 198 176 210 170 216 L 114 216 Z" {dash}/><path d="M118 194 l -4 -6 M128 188 l -2 -7 M140 186 l 0 -7 M152 188 l 2 -7 M162 194 l 5 -5" {dash}/>'
    o += f'<path d="M120 60 C 130 52 146 54 150 62 C 160 58 170 58 176 64 C 166 66 158 70 152 72 C 146 80 132 80 126 72 Z" {dash}/>'
    o += f'<path d="M136 120 C 120 104 112 118 126 128 C 112 132 118 146 136 134 C 154 146 160 132 146 128 C 160 118 152 104 136 120 Z" {dash}/>'
    return o

def energy_family_tree():
    o = f'<path d="M150 236 L150 160 M150 160 C 150 130 90 130 70 96 M150 160 C 150 130 210 130 230 96 M150 160 L150 70" fill="none" stroke="{TERRAD}" stroke-width="4" stroke-linecap="round"/>'
    o += f'<path d="M70 96 C 60 80 40 70 34 50 M70 96 C 80 80 100 70 106 50 M230 96 C 220 80 200 70 196 50 M230 96 C 240 80 260 70 266 50" fill="none" stroke="{TERRAD}" stroke-width="2.5" stroke-linecap="round"/>'
    def node(x, y, inner): return f'<circle cx="{x}" cy="{y}" r="20" fill="#FFFFFF" stroke="{INK}" stroke-opacity="0.25"/>{inner}'
    o += node(150, 52, sun(150, 52, 9, False) + ''.join(f'<line x1="150" y1="52" x2="{150+14*c}" y2="{52+14*s}" stroke="{GOLD}" stroke-width="2"/>' for c, s in [(1,0),(-1,0),(0,1),(0,-1),(.7,.7),(-.7,.7),(.7,-.7),(-.7,-.7)]))
    o += node(34, 36, f'<line x1="34" y1="48" x2="34" y2="30" stroke="{INK}" stroke-width="2"/><path d="M34 30 L28 20 M34 30 L44 28 M34 30 L30 40" stroke="{INK}" stroke-width="2.2" stroke-linecap="round"/>')
    o += node(106, 36, f'<path d="M106 26 c -6 9 -8 14 0 18 c 8 -4 6 -9 0 -18 z" fill="#6FB3C4"/>')
    o += node(196, 36, f'<path d="M188 46 C 192 36 198 30 206 26 M192 40 l -5 -3 M195 36 l -4 -4 M198 33 l -2 -5 M196 40 l 5 0 M199 36 l 5 -1 M202 32 l 4 -2" stroke="{L1}" stroke-width="2" fill="none" stroke-linecap="round"/>')
    o += node(266, 36, f'<path d="M258 44 L262 30 L270 30 L274 44 Z" fill="{INK}" opacity="0.8"/><path d="M262 30 C 262 24 270 24 270 30" fill="none" stroke="#C48A5C" stroke-width="2"/><path d="M266 24 c -2 -4 2 -6 0 -9" stroke="#999" stroke-width="1.5" fill="none"/>')
    o += f'<path d="M120 188 L180 188 L174 232 L126 232 Z" fill="{CREAM}" stroke="{INK}" stroke-width="2"/><path d="M180 196 C 196 196 196 220 178 220" fill="none" stroke="{INK}" stroke-width="2"/><ellipse cx="150" cy="190" rx="28" ry="4" fill="#6B4A33"/>'
    return o

def money_sleep():
    o = f'<rect x="10" y="8" width="280" height="140" rx="20" fill="{NIGHT}"/>' + crescent(240, 50, 22, NIGHT) + star(60, 40, 1.2) + star(110, 26, 0.9) + star(170, 60, 1.1) + star(40, 96, 0.8) + star(200, 104, 0.9)
    o += f'<path d="M0 160 C 60 146 120 150 150 150 C 200 150 250 144 300 158 L300 240 L0 240 Z" fill="#8C5A3C"/>'
    o += ''.join(f'<circle cx="{x}" cy="{y}" r="2" fill="#6B4A33"/>' for x, y in [(30,200),(80,220),(230,196),(270,226),(200,230),(50,170)])
    o += f'<path d="M150 200 C 140 212 130 214 120 226 M150 200 C 160 214 172 216 178 230 M150 200 L150 230" stroke="#E6C394" stroke-width="1.5" fill="none" stroke-linecap="round"/>'
    o += f'<circle cx="150" cy="196" r="18" fill="{GOLD}" stroke="#C9A04E" stroke-width="2"/><circle cx="150" cy="196" r="12" fill="none" stroke="#C9A04E" stroke-width="1.5"/>'
    o += f'<path d="M150 178 L150 140" stroke="{L3}" stroke-width="3" stroke-linecap="round"/>' + heart(150, 146, -50, 0.8, L4, False) + heart(150, 140, 45, 0.9, L2, False)
    return o

def tree_vs_ai():
    o = f'<path d="M0 200 L300 200" stroke="{INK}" stroke-opacity="0.3"/>'
    o += f'<path d="M96 200 C 70 214 50 220 30 236 M100 200 C 100 216 92 228 86 240 M108 200 C 130 214 150 220 168 232" stroke="#8C5A3C" stroke-width="2.5" fill="none" stroke-linecap="round" opacity="0.7"/>'
    o += f'<path d="M92 200 L96 120 L108 120 L112 200 Z" fill="#8C5A3C"/><path d="M100 140 L76 116 M106 132 L132 108" stroke="#8C5A3C" stroke-width="6" stroke-linecap="round"/>'
    o += f'<circle cx="100" cy="74" r="56" fill="{L2}"/><circle cx="58" cy="100" r="34" fill="{L1}"/><circle cx="146" cy="96" r="36" fill="{L1}"/><circle cx="104" cy="40" r="32" fill="{L4}"/>'
    o += f'<path d="M126 56 c 6 -6 12 -6 16 0 c -4 -1 -8 0 -10 4 c -2 -3 -4 -4 -6 -4 z" fill="{INK}"/>'
    o += f'<path d="M206 196 L270 196 L278 202 L198 202 Z" fill="#9A9A9A"/><rect x="210" y="160" width="56" height="36" rx="3" fill="#BDBDBD"/><rect x="214" y="164" width="48" height="28" fill="#E9EEF0"/>'
    o += f'<path d="M232 186 C 230 176 240 170 246 168 C 246 178 240 186 232 186 Z" fill="none" stroke="{L1}" stroke-width="1.5" stroke-dasharray="2 2"/><line x1="250" y1="174" x2="250" y2="184" stroke="{INK}" stroke-width="1.5"/>'
    return o

def scroll_swap():
    o = cloud(70, 50, 1.2) + cloud(200, 30, 0.9) + cloud(250, 90, 0.7, '#FFFFFF', 0.85)
    o += f'<path d="M0 196 C 80 180 220 180 300 196 L300 240 L0 240 Z" fill="{L4}"/>'
    o += ''.join(f'<path d="M{x} {200+(x%3)*4} l -3 -10 M{x+4} {200+(x%3)*4} l 2 -11" stroke="{L1}" stroke-width="1.6" stroke-linecap="round"/>' for x in range(14, 300, 22))
    o += f'<g transform="rotate(-8 150 196)"><rect x="118" y="186" width="66" height="16" rx="5" fill="{INK}"/><rect x="122" y="189" width="58" height="10" rx="3" fill="#4A4540"/></g>'
    o += f'<path d="M150 170 C 150 140 110 124 96 96" fill="none" stroke="{INK}" stroke-width="1.6" stroke-dasharray="3 5" stroke-linecap="round"/><path d="M92 106 L95 94 L106 99" fill="none" stroke="{INK}" stroke-width="1.6" stroke-linecap="round"/>'
    return o

def tonight_sky():
    o = f'<rect x="10" y="4" width="280" height="226" rx="26" fill="{NIGHT}"/>'
    o += crescent(220, 62, 28, NIGHT)
    random.seed(4)
    o += ''.join(star(random.randint(24, 280), random.randint(18, 160), random.uniform(0.5, 1.1), '#F3E6C4') for _ in range(18))
    o += f'<path d="M50 40 L120 90" stroke="#F3E6C4" stroke-width="2" stroke-linecap="round" opacity="0.8"/><path d="M80 30 L130 66" stroke="#F3E6C4" stroke-width="1.4" stroke-linecap="round" opacity="0.6"/>'
    o += f'<path d="M10 200 C 60 170 110 180 150 190 C 200 176 250 168 290 186 L290 204 C 290 218 278 230 264 230 L36 230 C 22 230 10 218 10 204 Z" fill="#3C4F3E"/>'
    o += f'<path d="M210 186 L216 160 L222 186 Z M226 186 L230 168 L234 186 Z" fill="#2E3D30"/>'
    return o

def first_rain():
    o = cloud(150, 40, 1.6, '#C9CCD6') + drops([110, 132, 154, 176, 198], 64, 3, '#6FB3C4')
    o += f'<path d="M0 190 C 80 182 220 182 300 190 L300 240 L0 240 Z" fill="{SANDD}"/>'
    o += f'<path d="M40 200 L60 212 L52 228 M60 212 L84 208 M200 204 L222 214 L240 206 M222 214 L226 232" stroke="#A8714A" stroke-width="1.5" fill="none" stroke-linecap="round"/>'
    o += ''.join(f'<circle cx="{x}" cy="{y}" r="1.6" fill="#8C5A3C"/>' for x, y in [(100,212),(110,222),(170,216),(180,228),(130,230),(260,220)])
    o += f'<path d="M70 180 C 60 166 80 158 70 144 C 62 132 76 124 72 114 M240 180 C 250 166 230 158 242 144 C 250 132 236 124 242 112" fill="none" stroke="{LAV}" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="1 6"/>'
    o += f'<path d="M150 190 L150 168" stroke="{L3}" stroke-width="2.5" stroke-linecap="round"/>' + heart(150, 172, -50, 0.6, L4, False) + heart(150, 170, 50, 0.7, L2, False)
    return o

def what_water():
    o = f'<line x1="0" y1="232" x2="300" y2="232" stroke="{INK}" stroke-opacity="0.3"/>'
    o += cloud(60, 50, 1.0, '#FFFFFF') + drops([48, 64], 66, 2, '#6FB3C4')
    o += f'<g stroke="#6FB3C4" stroke-width="3" stroke-linecap="round" transform="translate(236 50)">' + ''.join(f'<line x1="0" y1="0" x2="{c*22:.1f}" y2="{s*22:.1f}"/><line x1="{c*13:.1f}" y1="{s*13:.1f}" x2="{c*13+(-s)*6:.1f}" y2="{s*13+c*6:.1f}"/><line x1="{c*13:.1f}" y1="{s*13:.1f}" x2="{c*13-(-s)*6:.1f}" y2="{s*13-c*6:.1f}"/>' for c, s in [(1,0),(.5,.866),(-.5,.866),(-1,0),(-.5,-.866),(.5,-.866)]) + '</g>'
    o += f'<path d="M150 92 C 130 124 124 140 124 154 C 124 172 136 182 150 182 C 164 182 176 172 176 154 C 176 140 170 124 150 92 Z" fill="#6FB3C4"/><path d="M138 152 C 138 164 144 170 152 172" stroke="#FFFFFF" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.8"/>'
    o += f'<path d="M30 196 L70 196 L66 232 L34 232 Z" fill="#E9EEF0" stroke="{INK}" stroke-opacity="0.4"/><path d="M32 210 L68 210 L66 232 L34 232 Z" fill="{SKY}"/>'
    o += f'<ellipse cx="240" cy="226" rx="44" ry="8" fill="{SKY}"/><ellipse cx="240" cy="226" rx="26" ry="4" fill="none" stroke="#FFFFFF" stroke-width="1.5"/><ellipse cx="240" cy="226" rx="12" ry="2" fill="none" stroke="#FFFFFF" stroke-width="1.2"/>'
    o += f'<path d="M100 214 C 120 204 140 224 160 214 C 180 204 190 220 200 214" fill="none" stroke="{TEAL}" stroke-width="4" stroke-linecap="round"/>'
    return o

def relational_resources():
    o = f'<rect x="90" y="96" width="120" height="140" rx="4" fill="#B9BEC2"/><rect x="98" y="104" width="104" height="38" rx="2" fill="#A3A9AE"/><rect x="98" y="148" width="104" height="38" rx="2" fill="#A3A9AE"/><rect x="98" y="192" width="104" height="38" rx="2" fill="#A3A9AE"/>'
    o += ''.join(f'<rect x="138" y="{y}" width="24" height="5" rx="2" fill="#7E858B"/><rect x="132" y="{y-12}" width="36" height="9" fill="#FFFFFF"/>' for y in (172, 216))
    o += f'<path d="M84 74 L216 74 L210 112 L90 112 Z" fill="#C9CED2"/><rect x="138" y="96" width="24" height="5" rx="2" fill="#7E858B"/><rect x="128" y="82" width="44" height="10" fill="#FFFFFF"/>'
    o += f'<text x="150" y="90" font-family="Jost" font-size="7" text-anchor="middle" fill="{INK}">RELATIONS</text>'
    def frond(x, y, rot, s, col):
        f = f'<g transform="translate({x} {y}) rotate({rot}) scale({s})"><path d="M0 0 C 2 -30 0 -60 -6 -84" stroke="{L3}" stroke-width="2" fill="none"/>'
        for i in range(1, 9):
            yy = -i * 9; w = 18 - i * 1.6
            f += f'<ellipse cx="{-w/2-1:.1f}" cy="{yy:.0f}" rx="{w/2:.1f}" ry="3.4" fill="{col}" transform="rotate(-20 0 {yy})"/><ellipse cx="{w/2+1:.1f}" cy="{yy:.0f}" rx="{w/2:.1f}" ry="3.4" fill="{col}" transform="rotate(20 0 {yy})"/>'
        return f + '</g>'
    o += frond(130, 80, -30, 0.9, L2) + frond(150, 80, 0, 1.0, L1) + frond(172, 80, 32, 0.85, L4) + frond(118, 82, -60, 0.6, L1)
    o += f'<path d="M226 236 L230 220 L238 220 L242 236 Z" fill="{CREAM}"/><path d="M220 222 C 220 206 248 206 248 222 Z" fill="{TERRA}"/><circle cx="228" cy="214" r="2" fill="{CREAM}"/><circle cx="240" cy="216" r="1.6" fill="{CREAM}"/>'
    return o

def naming_time():
    bands = [('#D9C6A5', 0), ('#C8A882', 34), ('#B98F6A', 62), ('#9C7356', 96), ('#7E5D47', 132), ('#5E4636', 170)]
    o = ''
    for i, (col, y) in enumerate(bands):
        y2 = bands[i+1][1] if i + 1 < len(bands) else 210
        o += f'<path d="M20 {80+y} C 100 {74+y} 200 {86+y} 280 {78+y} L280 {80+y2} C 200 {88+y2} 100 {76+y2} 20 {80+y2} Z" fill="{col}"/>'
    o += f'<path d="M20 80 C 100 74 200 86 280 78 L280 86 C 200 94 100 82 20 88 Z" fill="{L4}"/>'
    o += f'<path d="M150 80 L150 58" stroke="{L3}" stroke-width="2.5" stroke-linecap="round"/>' + heart(150, 62, -50, 0.6, L2, False) + heart(150, 60, 50, 0.7, L1, False)
    o += f'<rect x="64" y="128" width="16" height="10" rx="2" fill="#E9604F" transform="rotate(-12 72 133)"/><circle cx="210" cy="132" r="5" fill="#2F7FB5"/>'
    o += f'<g transform="translate(110 236)" fill="none" stroke="{CREAM}" stroke-width="2"><path d="M0 0 m -14 0 a 14 14 0 1 0 28 0 a 10 10 0 1 0 -20 0 a 6 6 0 1 0 12 0 a 3 3 0 1 0 -6 0"/></g>'
    o += f'<path d="M210 196 C 220 190 236 192 244 200" stroke="{CREAM}" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="208" cy="197" r="3" fill="{CREAM}"/><circle cx="246" cy="201" r="3" fill="{CREAM}"/>'
    o += f'<path d="M150 66 C 176 54 196 40 214 30" stroke="{INK}" stroke-width="1" fill="none"/><g transform="translate(214 18) rotate(10)"><path d="M0 0 L44 0 L52 12 L44 24 L0 24 Z" fill="#FFFFFF" stroke="{INK}" stroke-width="1.2"/><circle cx="6" cy="12" r="2.4" fill="none" stroke="{INK}"/><text x="28" y="17" font-family="Averia Serif Libre" font-size="13" font-weight="bold" text-anchor="middle" fill="{INK}">?</text></g>'
    return o

def crow(W, H, qs):
    qx = W - 56 - qs - 16; qy = H - 56 - qs - 16 - 30
    x = qx + 120; y = qy
    o = f'<g transform="translate({x} {y})">'
    o += f'<path d="M-6 0 L-10 -2 M-2 0 L-6 -3 M6 0 L2 -2 M10 0 L6 -3" stroke="{INK}" stroke-width="1.6" stroke-linecap="round"/>'
    o += f'<path d="M-4 0 L-2 -18 M6 0 L4 -18" stroke="{INK}" stroke-width="2.2" stroke-linecap="round"/>'
    o += f'<path d="M-32 -30 C -30 -50 -10 -62 10 -58 C 22 -56 30 -60 36 -70 C 44 -80 58 -78 62 -68 L76 -64 L62 -60 C 60 -50 52 -44 44 -40 C 36 -24 20 -16 0 -18 C -20 -20 -40 -16 -62 -10 C -50 -18 -40 -22 -32 -30 Z" fill="#1F1C22"/>'
    o += f'<path d="M-20 -34 C -4 -44 14 -42 28 -36" stroke="#3E3A48" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="52" cy="-68" r="2.4" fill="#C9C1B4"/>'
    o += '</g>'
    o += f'<g transform="translate({qx-34} {qy-6})"><circle r="9" fill="#D7DADF" stroke="#9AA0A8" stroke-width="2"/><circle r="5" fill="none" stroke="#9AA0A8"/></g>'
    return o

def crow_left():
    o = ''.join(star(40 + i * 46, 60, 2.6, GOLD if i < 5 else '#DDD') for i in range(5))
    o += f'<text x="132" y="118" font-family="Averia Serif Libre" font-style="italic" font-size="15" text-anchor="middle" fill="{INK}">clever · curious · watching</text>'
    o += f'<path d="M30 200 C 60 180 90 196 120 184 C 150 172 170 190 200 180" fill="none" stroke="{INK}" stroke-width="1.5" stroke-dasharray="2 6" stroke-linecap="round"/>'
    o += ''.join(f'<path d="M{x} {y} l 6 -4 l 6 4" stroke="{INK}" stroke-width="1.6" fill="none" stroke-linecap="round"/>' for x, y in [(60, 150), (100, 136), (150, 150)])
    return o

ART = {'el-nino': el_nino, 'climate-weather': climate_weather, 'whos-missing': whos_missing, 'energy-family-tree': energy_family_tree,
       'money-sleep': money_sleep, 'tree-vs-ai': tree_vs_ai, 'scroll-swap': scroll_swap, 'tonight-sky': tonight_sky,
       'first-rain': first_rain, 'what-water': what_water, 'rate-crow': crow_left, 'relational-resources': relational_resources,
       'naming-time': naming_time}

def data():
    s = (ROOT / 'source' / 'Inlet.dc.html').read_text()
    meta = {m.group(1): (m.group(2), m.group(3)) for m in re.finditer(r"I\['([a-z-]+)'\] = \{\s*\n\s*.*?\n\s*kicker: '([^']*)', title: '[^']*', bg: '([^']*)'", s)}
    b = (ROOT / 'build.py').read_text()
    inl = b[b.index('INLETS = {'):b.index('}', b.index('INLETS = {'))]
    ts = {m.group(1): (m.group(2), m.group(3)) for m in re.finditer(r"'([a-z-]+)': \('((?:[^'\\]|\\.)*)', '((?:[^'\\]|\\.)*)'\)", inl)}
    return {k: {'kicker': meta[k][0], 'bg': meta[k][1], 'title': ts[k][0], 'sub': ts[k][1]} for k in ART}

def poster(slug, d, preview=False):
    W, H, qs = 595, 842, 170
    n, rects = qr_path('https://relationalriver.org/' + slug)
    t = textwrap.wrap(d['title'], 20)[:4]; sub = textwrap.wrap(d['sub'], 44)[:3]
    top = 222 + len(t) * 52 + 18 + (len(sub) - 1) * 27 + 26
    bottom = 650 if 650 - top >= 190 else 700
    sc = min(1.05, (bottom - top) / 240)
    w = 300 * sc
    art = f'<g transform="translate({(56 + 340 - w) / 2 if slug != "rate-crow" else 50:.1f} {bottom - 240 * sc:.1f}) scale({sc:.3f})">{ART[slug]()}</g>'
    front = crow(W, H, qs) if slug == 'rate-crow' else ''
    small = 14 if len(slug) > 14 else 17
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="{W}pt" height="{H}pt" viewBox="0 0 {W} {H}">
<rect width="{W}" height="{H}" fill="#F5EEE1"/>
<rect x="28" y="28" width="{W-56}" height="{H-56}" rx="26" fill="none" stroke="#2F2B28" stroke-width="1.4" stroke-dasharray="2 6"/>
<path d="M28 {H-190} C 150 {H-215}, 260 {H-165}, 380 {H-192} S 540 {H-210}, {W-28} {H-188} L {W-28} {H-28} L 28 {H-28} Z" fill="{d['bg'] if d['bg'] != '#F5EEE1' else '#EADFCB'}"/>
{art}
<image x="56" y="58" width="56" height="56" xlink:href="data:image/png;base64,{LOGO}"/>
{lines(['RELATIONAL RIVER'], 124, 92, 15, 0, INK, 'Jost', '600')}
{lines([d['kicker'].upper()], 56, 168, 15, 0, '#5A524B', 'Jost', '600')}
{lines(t, 56, 222, 44, 52, INK, 'Averia Serif Libre', 'bold')}
{lines(sub, 56, 222 + len(t)*52 + 18, 19, 27, INK, 'Averia Serif Libre', 'normal', 'italic')}
<rect x="{W-56-qs-16}" y="{H-56-qs-16-30}" width="{qs+32}" height="{qs+32}" rx="18" fill="#FFFFFF"/>
<g transform="translate({W-56-qs} {H-56-qs-30}) scale({qs/n})" fill="{INK}">{rects}</g>
{front}
{lines(['Scan to begin, or visit'], 56, H-122, 17, 0, INK, 'Jost', '600')}{lines(['relationalriver.org/' + slug], 56, H-98, small, 0, INK, 'Jost', '600')}
{lines(['A free, open commons tended by the Institute of Relational Being.'], 56, H-56, 11, 0, INK, 'Jost')}
</svg>'''
    p = OUT / f'{slug}.svg'; p.write_text(svg)
    subprocess.run(['rsvg-convert', '-w', '600', str(p), '-o', str(OUT / f'{slug}.png')], check=True)
    if not preview:
        subprocess.run(['rsvg-convert', '-f', 'pdf', str(p), '-o', str(ROOT / 'posters' / f'{slug}.pdf')], check=True)

if __name__ == '__main__':
    preview = 'preview' in sys.argv
    for slug, d in data().items():
        poster(slug, d, preview)
        print('made', slug)
