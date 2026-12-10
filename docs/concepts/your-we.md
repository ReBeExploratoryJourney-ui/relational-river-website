# Concept: Your “we” (saved, not live)

Taken off Your Boat on 10 Dec 2026 at Joe's request: "it really doesn't flow well and doesn't really make sense to me presently. It can be saved as a concept."

It was a compartment on the Boat's aerial deck, "Your “we”", where a person added the Beings, places, foods, waters, ancestors and people they belong with, drawn as a constellation around "you". Inspired by Relational ID (https://onrelationalbeing.substack.com/p/relational-identity-ecological-intersectionality).

What stays in the code, dormant: the Boat's saved data still keeps `stars` (anyone who added some keeps them), and the component logic (`addStar`, `stars`, `starList`, `kinds`, `constAria`) still runs but nothing on the page shows it. To bring it back: paste the section below into `source/Boat.dc.html` inside `.rooms`, add a deck chip `<a class="rchip " href="#constellation" ...>Your “we”</a>`, and re-link the roomfoot navs (From ReBe → Your “we” → Kinship).

## The section as it was

```html
<section id="constellation" class="torn tl panel room" style="background: #FBF7EF">
<nav class="roomnav" aria-label="Your Boat"><a href="#deck" class="rn-back">← Back to your Boat</a><span class="rn-here">Your “we”</span><a href="Welcome.dc.html" class="rn-river">The River</a></nav>
<div class="k">Your constellation</div>
<h2 class="h2 dark">Who is in your “we”</h2>
<p class="p">The Beings, places, foods, waters, ancestors and people you belong with. Add whoever comes to mind. It grows over time, and each new Moon is a good moment to look again.</p>
<div class="constgrid">
<svg class="const" viewBox="-30 0 460 360" role="img" aria-label="{{constAria}}">
<sc-for list="{{stars}}" as="s" hint-placeholder-count="3"><path d="{{s.line}}" stroke="#8C7FB8" stroke-width="1.2" fill="none"></path></sc-for>
<sc-for list="{{stars}}" as="s" hint-placeholder-count="3"><circle cx="{{s.x}}" cy="{{s.y}}" r="11" fill="{{s.fill}}" stroke="#5B4A8B" stroke-width="1.5"></circle><text x="{{s.tx}}" y="{{s.ty}}" text-anchor="{{s.anchor}}" font-family="Jost, sans-serif" font-size="15" fill="#2F2B28">{{s.short}}</text></sc-for>
<circle cx="200" cy="180" r="20" fill="#5B4A8B"></circle>
<text x="200" y="185" text-anchor="middle" font-family="Jost, sans-serif" font-size="14" font-weight="600" fill="#FBF7EF">you</text>
</svg>
<div class="constform">
<label class="alabel" for="starName">A Being, place or person</label>
<input id="starName" class="field" type="text" maxlength="40" value="{{starName}}" onChange="{{typeStar}}" placeholder="The old oak by the creek">
<div class="alabel">They are…</div>
<div class="tags"><sc-for list="{{kinds}}" as="kd" hint-placeholder-count="7"><button class="{{kd.cls}}" aria-pressed="{{kd.on}}" onClick="{{kd.pick}}"><span class="dot" style="background: {{kd.fill}}"></span>{{kd.label}}</button></sc-for></div>
<div><button class="go tornbtn" style="background: #E3D2F7" onClick="{{addStar}}">Add to your constellation</button></div>
<sc-if value="{{hasStars}}" hint-placeholder-val="{{ false }}">
<ul class="starlist"><sc-for list="{{starList}}" as="s" hint-placeholder-count="3"><li><span class="dot" style="background: {{s.fill}}"></span><span class="sname">{{s.name}}<span class="minor sk">{{s.kindLabel}}</span></span><button class="quiet" aria-label="{{s.removeLabel}}" onClick="{{s.remove}}">let go</button></li></sc-for></ul>
</sc-if>
</div>
</div>
<p class="p minor">Inspired by Relational ID, an exploration from the Institute of Relational Being. <a href="https://onrelationalbeing.substack.com/p/relational-identity-ecological-intersectionality">Read about Relational ID</a></p>
<nav class="roomfoot" aria-label="Compartments"><a href="#rebe">‹ From ReBe</a><a href="#deck">Your Boat from above</a><a href="#kinship">Kinship ›</a></nav>
</section>
```
