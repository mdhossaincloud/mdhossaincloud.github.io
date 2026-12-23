"""Line-art covers for projects that have no public screenshot. Same drawing language as the
Device Explorer: thin blue lines, cyan for the live signal. Classes are animated in v7.css."""


def _svg(body):
    return f'<svg viewBox="0 0 320 200" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round" preserveAspectRatio="xMidYMid slice">{body}</svg>'


def _agent():
    # one message travelling in, being decided on, and coming back
    ring = "".join(f'<circle cx="160" cy="100" r="{r}" opacity="{o}"/>' for r, o in ((30, 1), (48, .5), (70, .28), (96, .16)))
    return _svg(
        ring + '<path class="a-flow" d="M-10 150C50 150 60 100 130 100M190 100c70 0 70-55 140-55"/>'
        '<rect x="38" y="120" width="46" height="30" rx="8" class="a-fill"/><path d="M48 131h26M48 139h16"/>'
        '<rect x="236" y="48" width="52" height="30" rx="8" class="a-fill"/><path d="M246 59h32M246 67h20"/>'
        '<circle cx="160" cy="100" r="19" class="a-fill"/><path class="a-live" d="M151 100l6 6 12-13"/>')


def _ledger():
    rows = "".join(f'<path d="M132 {y}h30M172 {y}h16" opacity="{.9 - i * .13:.2f}"/>' for i, y in enumerate(range(92, 152, 12)))
    bars = "".join(f'<rect class="a-bar" style="--i:{i}" x="{130 + i * 13}" y="{76 - h}" width="8" height="{h}"/>' for i, h in enumerate((10, 18, 14, 25, 31)))
    side = "".join(f'<path d="M{x} 0v200" opacity=".14"/>' for x in range(10, 320, 30))
    return _svg(side + '<rect x="114" y="18" width="92" height="172" rx="14" class="a-fill"/><path d="M148 27h24"/>' + bars + rows +
                '<rect x="130" y="158" width="60" height="18" rx="9" class="a-live"/>')


def _engine():
    # blocks sliding into a page grid
    cells = [(70, 34, 180, 44), (70, 86, 84, 62), (162, 86, 88, 28), (162, 122, 40, 26), (210, 122, 40, 26), (70, 156, 180, 16)]
    body = "".join(f'<rect class="a-block" style="--i:{i}" x="{x}" y="{y}" width="{w}" height="{h}" rx="4"/>' for i, (x, y, w, h) in enumerate(cells))
    grid = "".join(f'<path d="M{x} 0v200" opacity=".14"/>' for x in range(20, 320, 20)) + "".join(f'<path d="M0 {y}h320" opacity=".14"/>' for y in range(20, 200, 20))
    return _svg(grid + body)


def _rack():
    u = "".join(
        f'<path class="a-fill" d="M92 {y}l68 26v{h}l-68-26z"/><path class="a-fill" d="M160 {y + 26}l68-26v{h}l-68 26z"/>'
        f'<path class="a-led" style="--i:{i}" d="M102 {y + 11}l10 4M172 {y + 27}l26-10"/>'
        for i, (y, h) in enumerate(((44, 14), (64, 14), (84, 24), (114, 24), (144, 14))))
    return _svg('<path class="a-fill" d="M160 14l68 26-68 26-68-26z"/>' + u + '<path class="a-flow" d="M228 60c50 0 40 60 100 60M92 90C40 90 50 40-8 40"/>')


ART = {"agent": _agent(), "ledger": _ledger(), "engine": _engine(), "rack": _rack()}
