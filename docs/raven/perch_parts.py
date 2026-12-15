import json
sm=json.load(open('perch-hand-smooth.json'))
BODY='M'+' L'.join(f'{x:.1f} {y:.1f}' for x,y in sm)+' Z'
M='matrix(0.7 0 0 0.7 8.3 22)'  # feet (251,400) -> (184,302), the 57% / 87% point Raven stands on
LEGS='M242 348 L226 400 M226 400 l-16 6 M226 400 l16 4 M272 344 L276 400 M276 400 l-16 6 M276 400 l18 4'
WING='M284 172 C 250 236 186 320 132 404 M290 196 C 272 236 248 268 218 292'
TAIL='M160 370 L 128 412'
HACK='M346 150 l -8 5 M347 166 l -8 5 M346 182 l -8 5 M344 198 l -8 5'
SHEEN='M262 170 C 236 214 204 262 176 310'
GAPE='M340 114 L 392 123'
EYE=(322,102)
def svg_group(cls_eye='rv-eye', cls_sheen='rv-sheen', shape_cls='rv-shape'):
    return (f'<g transform="{M}"><g stroke="#2A2C40" stroke-width="7" stroke-linecap="round" fill="none"><path d="{LEGS}"></path></g>'
            f'<path class="{shape_cls}" d="{BODY}" fill="url(#rvBody)"></path>'
            f'<path d="{WING}" fill="none" stroke="#5E72C4" stroke-width="2.8" opacity="0.55" stroke-linecap="round"></path>'
            f'<path d="{TAIL}" fill="none" stroke="#5E72C4" stroke-width="2.2" opacity="0.4" stroke-linecap="round"></path>'
            f'<path d="{HACK}" fill="none" stroke="#8C9BE0" stroke-width="2.2" opacity="0.5" stroke-linecap="round"></path>'
            f'<path d="{GAPE}" stroke="#3A4A94" stroke-width="1.8" opacity="0.7" stroke-linecap="round"></path>'
            f'<g class="{cls_eye}"><circle cx="{EYE[0]}" cy="{EYE[1]}" r="5.6" fill="#F5EEE1"></circle><circle cx="{EYE[0]+1}" cy="{EYE[1]}" r="3.2" fill="#050508"></circle></g>'
            f'<path class="{cls_sheen}" d="{SHEEN}" fill="none" stroke="#7D95E6" stroke-width="6" stroke-linecap="round" opacity="0.3"></path></g>')
def tsx_group():
    return f'''      <G transform="{M}">
        <G stroke="#2A2C40" strokeWidth="7" strokeLinecap="round" fill="none">
          <Path d="{LEGS}" />
        </G>
        <Path d="{BODY}" fill="url(#rvBody)" stroke="rgba(178,192,245,0.75)" strokeWidth={{4}} strokeLinejoin="round" />
        <Path d="{WING}" fill="none" stroke="#5E72C4" strokeWidth="2.8" opacity="0.55" strokeLinecap="round" />
        <Path d="{TAIL}" fill="none" stroke="#5E72C4" strokeWidth="2.2" opacity="0.4" strokeLinecap="round" />
        <Path d="{HACK}" fill="none" stroke="#8C9BE0" strokeWidth="2.2" opacity="0.5" strokeLinecap="round" />
        <Path d="{GAPE}" stroke="#3A4A94" strokeWidth="1.8" opacity="0.7" strokeLinecap="round" />
        <Circle cx="{EYE[0]}" cy="{EYE[1]}" r="5.6" fill="#F5EEE1" />
        <Circle cx="{EYE[0]+1}" cy="{EYE[1]}" r="3.2" fill="#050508" />
        <Path d="{SHEEN}" fill="none" stroke="#7D95E6" strokeWidth="6" strokeLinecap="round" opacity="0.3" />
      </G>'''
