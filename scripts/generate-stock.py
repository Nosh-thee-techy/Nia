from pathlib import Path

ROOT = Path(r"C:\Users\Administrator\nia\public\mood")
ROOT.mkdir(parents=True, exist_ok=True)

PALETTES = {
    "BODY": ("#E8DFF2", "#4B103F", "#F7D774", "#E86A4A"),
    "MONEY": ("#FFF8EC", "#4B103F", "#F7D774", "#E86A4A"),
    "WORK": ("#E8DFF2", "#24101F", "#F7D774", "#4B103F"),
    "SCHOOL": ("#FFF8EC", "#4B103F", "#E8DFF2", "#E86A4A"),
    "FAITH": ("#FFF8EC", "#4B103F", "#F7D774", "#E8DFF2"),
    "SPIRITUALITY": ("#E8DFF2", "#4B103F", "#F7D774", "#FFF8EC"),
    "FRIENDS": ("#FFF8EC", "#E86A4A", "#F7D774", "#4B103F"),
    "FAMILY": ("#E8DFF2", "#4B103F", "#E86A4A", "#F7D774"),
    "PEACE": ("#FFF8EC", "#4B103F", "#E8DFF2", "#F7D774"),
    "FUN": ("#F7D774", "#4B103F", "#E86A4A", "#FFF8EC"),
    "CAREER": ("#E8DFF2", "#24101F", "#F7D774", "#4B103F"),
    "STUDY": ("#FFF8EC", "#4B103F", "#E8DFF2", "#E86A4A"),
    "RELATIONSHIPS": ("#FFF8EC", "#E86A4A", "#F7D774", "#4B103F"),
    "MIND": ("#FFF8EC", "#4B103F", "#E8DFF2", "#F7D774"),
}

SCENES = {
    "BODY": [
        ("walk-kind", "A walk that feels kind", "path"),
        ("body-water", "Water before coffee", "cup"),
        ("body-stretch", "A softer morning stretch", "sun"),
        ("body-sleep", "Sleep as a plan", "moon"),
        ("body-market-walk", "Walk to the market, not a punishment", "path"),
        ("body-stairs", "Take the stairs after lunch", "steps"),
        ("body-fruit", "Fruit on the table", "fruit"),
        ("body-dance", "Dance in the kitchen", "note"),
        ("body-clinic", "A check-up kept", "cross"),
        ("body-football", "Sunday football with friends", "ball"),
        ("body-rest", "Rest without guilt", "moon"),
        ("body-shoes", "Shoes by the door", "shoes"),
    ],
    "MONEY": [
        ("money-jar", "A jar that grows slowly", "jar"),
        ("money-notebook", "Numbers without panic", "book"),
        ("money-market", "Enough, not extra", "stall"),
        ("money-seed", "A small seed of savings", "seed"),
        ("money-mpesa", "A quiet transfer to savings", "phone"),
        ("money-list", "A shopping list that holds", "book"),
        ("money-fare", "Fare counted the night before", "coin"),
        ("money-chama", "Chama that stays honest", "circle"),
        ("money-repair", "Fix it before it grows", "tool"),
        ("money-meal", "A meal planned at home", "cup"),
        ("money-skill", "A skill that can earn", "book"),
        ("money-give", "Giving that still leaves enough", "heart"),
    ],
    "WORK": [
        ("career-desk", "A desk I can return to", "desk"),
        ("career-notes", "Work I am proud of", "book"),
        ("career-city", "A path with room", "city"),
        ("career-focus", "One deep hour", "lamp"),
        ("work-matatu", "Arrive on time, without drama", "bus"),
        ("work-email", "One hard email sent", "mail"),
        ("work-mentor", "Ask someone who has done it", "people"),
        ("work-boundary", "Leave work at a kind hour", "sun"),
        ("work-portfolio", "A page of finished work", "book"),
        ("work-learn", "Learn one tool this month", "lamp"),
        ("work-rest", "A lunch that is actually lunch", "cup"),
        ("work-pride", "Say the work out loud", "star"),
    ],
    "SCHOOL": [
        ("study-books", "Books I will finish", "book"),
        ("study-lamp", "A lamp and a page", "lamp"),
        ("study-morning", "Study before the noise", "sun"),
        ("study-notes", "Notes in my own words", "book"),
        ("school-library", "A quiet library hour", "book"),
        ("school-group", "Study with one honest friend", "people"),
        ("school-past", "One past paper, not ten", "book"),
        ("school-bag", "Bag packed the night before", "bag"),
        ("school-ask", "Ask the question in class", "star"),
        ("school-break", "A break that is a break", "cup"),
        ("school-walk", "Walk home revising one idea", "path"),
        ("school-sleep", "Sleep before the exam", "moon"),
    ],
    "FAITH": [
        ("faith-dawn", "Quiet before the day", "sun"),
        ("faith-journal", "A page for prayer", "book"),
        ("faith-light", "Light in the room", "lamp"),
        ("faith-quiet", "A still hour", "moon"),
        ("faith-church", "Show up, even briefly", "arch"),
        ("faith-song", "A song that steadies me", "note"),
        ("faith-walk", "Pray while walking", "path"),
        ("faith-fast", "A simple meal, a clear mind", "cup"),
        ("faith-friend", "Pray with someone I trust", "people"),
        ("faith-gratitude", "Name three gifts", "heart"),
        ("faith-rest", "Sabbath that is real rest", "moon"),
        ("faith-serve", "Serve without announcing it", "hands"),
    ],
    "FRIENDS": [
        ("rel-tea", "Tea with someone I love", "cup"),
        ("rel-walk", "A walk together", "path"),
        ("friends-call", "A call I actually make", "phone"),
        ("friends-laugh", "Laugh without performing", "star"),
        ("friends-check", "Check on a friend first", "heart"),
        ("friends-table", "A table with room", "table"),
        ("friends-honest", "Tell the truth kindly", "book"),
        ("friends-boundary", "A no that keeps the friendship", "arch"),
        ("friends-celebrate", "Show up for their win", "star"),
        ("friends-repair", "Repair after a miss", "hands"),
        ("friends-new", "Make room for one new person", "people"),
        ("friends-quiet", "Sit together without phones", "moon"),
    ],
    "FAMILY": [
        ("rel-letter", "A letter I actually send", "mail"),
        ("rel-table", "A table with room", "table"),
        ("family-call", "Call home this week", "phone"),
        ("family-cook", "Cook with someone at home", "cup"),
        ("family-story", "Ask for one old story", "book"),
        ("family-help", "Help without keeping score", "hands"),
        ("family-visit", "A visit that is present", "path"),
        ("family-photo", "Look at photos together", "star"),
        ("family-forgive", "A softer sentence", "heart"),
        ("family-child", "Ten undivided minutes", "sun"),
        ("family-elder", "Sit with an elder", "people"),
        ("family-rest", "A home that can rest", "moon"),
    ],
    "PEACE": [
        ("mind-window", "A window and a breath", "window"),
        ("mind-tea", "A slower cup", "cup"),
        ("mind-plant", "Something I tend", "seed"),
        ("mind-night", "A quieter night", "moon"),
        ("peace-phone", "Phone in another room", "phone"),
        ("peace-breath", "Four slow breaths", "sun"),
        ("peace-journal", "One honest line", "book"),
        ("peace-walk", "Walk without headphones", "path"),
        ("peace-clean", "Clear one surface", "desk"),
        ("peace-no", "Decline one extra thing", "arch"),
        ("peace-bath", "Water and quiet", "cup"),
        ("peace-sleep", "Lights down on time", "moon"),
    ],
    "FUN": [
        ("fun-music", "Music that is just for me", "note"),
        ("fun-dance", "Dance with no audience", "note"),
        ("fun-picnic", "A picnic that is simple", "fruit"),
        ("fun-game", "A game with friends", "ball"),
        ("fun-film", "A film without guilt", "star"),
        ("fun-cook", "Cook something new", "cup"),
        ("fun-photo", "Take a photo of ordinary joy", "star"),
        ("fun-beach", "Water and sky", "sun"),
        ("fun-market", "Wander a market slowly", "stall"),
        ("fun-create", "Make something with my hands", "tool"),
        ("fun-laugh", "Laugh until it is enough", "heart"),
        ("fun-play", "Play like nobody is grading it", "ball"),
    ],
}

SCENES["CAREER"] = SCENES["WORK"]
SCENES["STUDY"] = SCENES["SCHOOL"]
SCENES["RELATIONSHIPS"] = SCENES["FRIENDS"]
SCENES["MIND"] = SCENES["PEACE"]
SCENES["SPIRITUALITY"] = SCENES["FAITH"]


def motif(kind, c1, c2, c3):
    if kind == "path":
        return f'<path d="M20 250 C70 180, 90 210, 120 160 C150 110, 180 140, 220 80" fill="none" stroke="{c1}" stroke-width="10" stroke-linecap="round"/><circle cx="70" cy="210" r="10" fill="{c3}"/>'
    if kind == "cup":
        return f'<rect x="78" y="110" width="84" height="90" rx="16" fill="{c1}"/><path d="M162 130 h22 a18 18 0 0 1 0 36 h-22" fill="none" stroke="{c1}" stroke-width="8"/><rect x="90" y="96" width="60" height="18" rx="8" fill="{c2}"/>'
    if kind == "sun":
        return f'<circle cx="120" cy="120" r="36" fill="{c2}"/><g stroke="{c1}" stroke-width="6" stroke-linecap="round"><path d="M120 50 v18"/><path d="M120 172 v18"/><path d="M50 120 h18"/><path d="M172 120 h18"/><path d="M70 70 l12 12"/><path d="M158 158 l12 12"/><path d="M170 70 l-12 12"/><path d="M82 158 l-12 12"/></g>'
    if kind == "moon":
        return f'<circle cx="128" cy="120" r="42" fill="{c1}"/><circle cx="148" cy="108" r="34" fill="{c2}"/>'
    if kind == "jar":
        return f'<rect x="80" y="90" width="80" height="120" rx="18" fill="{c2}"/><rect x="88" y="78" width="64" height="20" rx="8" fill="{c1}"/><rect x="92" y="140" width="56" height="54" rx="10" fill="{c3}"/>'
    if kind == "book":
        return f'<rect x="62" y="78" width="116" height="140" rx="10" fill="{c1}"/><rect x="74" y="90" width="92" height="8" fill="{c2}"/><rect x="74" y="110" width="72" height="8" fill="{c2}"/><rect x="74" y="130" width="84" height="8" fill="{c2}"/>'
    if kind == "stall":
        return f'<path d="M40 120 h160 l-16 -36 h-128 z" fill="{c3}"/><rect x="56" y="120" width="128" height="90" fill="{c1}"/><rect x="72" y="140" width="28" height="28" fill="{c2}"/><rect x="112" y="140" width="28" height="28" fill="{c2}"/>'
    if kind == "seed":
        return f'<path d="M120 200 v-50" stroke="{c1}" stroke-width="8"/><ellipse cx="120" cy="130" rx="28" ry="40" fill="{c3}"/><ellipse cx="96" cy="150" rx="18" ry="12" fill="{c1}"/><ellipse cx="144" cy="150" rx="18" ry="12" fill="{c1}"/>'
    if kind == "phone":
        return f'<rect x="88" y="70" width="64" height="120" rx="12" fill="{c1}"/><rect x="96" y="84" width="48" height="84" rx="6" fill="{c2}"/><circle cx="120" cy="178" r="5" fill="{c2}"/>'
    if kind == "coin":
        return f'<circle cx="120" cy="130" r="44" fill="{c2}"/><circle cx="120" cy="130" r="30" fill="none" stroke="{c1}" stroke-width="6"/>'
    if kind == "circle":
        return f'<circle cx="120" cy="130" r="50" fill="none" stroke="{c1}" stroke-width="10"/><circle cx="120" cy="80" r="10" fill="{c3}"/><circle cx="163" cy="155" r="10" fill="{c3}"/><circle cx="77" cy="155" r="10" fill="{c3}"/>'
    if kind == "tool":
        return f'<rect x="108" y="70" width="24" height="120" rx="8" fill="{c1}"/><rect x="78" y="70" width="84" height="24" rx="8" fill="{c3}"/>'
    if kind == "heart":
        return f'<path d="M120 190 C70 150, 60 110, 90 96 C108 86, 120 102, 120 102 C120 102, 132 86, 150 96 C180 110, 170 150, 120 190 Z" fill="{c3}"/>'
    if kind == "desk":
        return f'<rect x="48" y="140" width="144" height="16" fill="{c1}"/><rect x="64" y="156" width="12" height="50" fill="{c1}"/><rect x="164" y="156" width="12" height="50" fill="{c1}"/><rect x="96" y="96" width="48" height="44" fill="{c2}"/>'
    if kind == "city":
        return f'<rect x="50" y="110" width="36" height="100" fill="{c1}"/><rect x="96" y="80" width="48" height="130" fill="{c3}"/><rect x="154" y="124" width="36" height="86" fill="{c1}"/><rect x="108" y="96" width="10" height="10" fill="{c2}"/><rect x="126" y="96" width="10" height="10" fill="{c2}"/>'
    if kind == "lamp":
        return f'<path d="M90 120 h60 l-12 -40 h-36 z" fill="{c2}"/><rect x="114" y="120" width="12" height="70" fill="{c1}"/><rect x="96" y="188" width="48" height="10" rx="4" fill="{c1}"/>'
    if kind == "bus":
        return f'<rect x="48" y="100" width="144" height="70" rx="12" fill="{c1}"/><rect x="60" y="112" width="36" height="24" fill="{c2}"/><rect x="108" y="112" width="36" height="24" fill="{c2}"/><circle cx="80" cy="176" r="12" fill="{c3}"/><circle cx="160" cy="176" r="12" fill="{c3}"/>'
    if kind == "mail":
        return f'<rect x="56" y="96" width="128" height="84" rx="10" fill="{c1}"/><path d="M56 104 l64 40 l64 -40" fill="none" stroke="{c2}" stroke-width="8"/>'
    if kind == "people":
        return f'<circle cx="92" cy="108" r="18" fill="{c1}"/><circle cx="148" cy="108" r="18" fill="{c3}"/><path d="M60 180 c8 -32 56 -32 64 0" fill="{c1}"/><path d="M116 180 c8 -32 56 -32 64 0" fill="{c3}"/>'
    if kind == "star":
        return f'<path d="M120 70 l14 36 h38 l-30 22 12 36 -34 -22 -34 22 12 -36 -30 -22 h38 z" fill="{c2}"/>'
    if kind == "bag":
        return f'<rect x="70" y="110" width="100" height="80" rx="12" fill="{c1}"/><path d="M96 110 v-16 a24 24 0 0 1 48 0 v16" fill="none" stroke="{c3}" stroke-width="8"/>'
    if kind == "arch":
        return f'<path d="M60 200 v-70 a60 60 0 0 1 120 0 v70" fill="none" stroke="{c1}" stroke-width="14"/><rect x="108" y="140" width="24" height="60" fill="{c3}"/>'
    if kind == "note":
        return f'<circle cx="92" cy="168" r="16" fill="{c1}"/><circle cx="148" cy="152" r="16" fill="{c1}"/><path d="M108 168 v-80 l56 -16 v80" fill="none" stroke="{c1}" stroke-width="8"/>'
    if kind == "hands":
        return f'<ellipse cx="96" cy="140" rx="28" ry="18" fill="{c1}"/><ellipse cx="144" cy="140" rx="28" ry="18" fill="{c3}"/>'
    if kind == "table":
        return f'<ellipse cx="120" cy="130" rx="70" ry="22" fill="{c1}"/><rect x="70" y="130" width="10" height="60" fill="{c1}"/><rect x="160" y="130" width="10" height="60" fill="{c1}"/>'
    if kind == "window":
        return f'<rect x="64" y="70" width="112" height="140" rx="8" fill="{c1}"/><rect x="76" y="82" width="40" height="52" fill="{c2}"/><rect x="124" y="82" width="40" height="52" fill="{c2}"/><rect x="76" y="142" width="40" height="52" fill="{c2}"/><rect x="124" y="142" width="40" height="52" fill="{c2}"/>'
    if kind == "fruit":
        return f'<circle cx="100" cy="140" r="28" fill="{c3}"/><circle cx="140" cy="148" r="24" fill="{c2}"/><circle cx="124" cy="112" r="18" fill="{c1}"/>'
    if kind == "ball":
        return f'<circle cx="120" cy="130" r="44" fill="{c2}"/><path d="M76 130 h88 M120 86 v88" stroke="{c1}" stroke-width="6"/>'
    if kind == "shoes":
        return f'<path d="M60 160 h70 c20 0 30 10 40 10 h20 v16 h-130 z" fill="{c1}"/><path d="M70 150 h50 v12 h-50 z" fill="{c3}"/>'
    if kind == "steps":
        return f'<rect x="50" y="170" width="40" height="30" fill="{c1}"/><rect x="90" y="140" width="40" height="60" fill="{c3}"/><rect x="130" y="110" width="40" height="90" fill="{c1}"/><rect x="170" y="80" width="30" height="120" fill="{c2}"/>'
    if kind == "cross":
        return f'<rect x="108" y="80" width="24" height="100" fill="{c3}"/><rect x="80" y="112" width="80" height="24" fill="{c3}"/>'
    return f'<circle cx="120" cy="130" r="40" fill="{c1}"/>'


def svg(bg, c1, c2, c3, kind, caption):
    art = motif(kind, c1, c2, c3)
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 300" role="img" aria-label="{caption}">
  <rect width="240" height="300" fill="{bg}"/>
  <circle cx="196" cy="42" r="28" fill="{c2}"/>
  {art}
  <text x="120" y="268" text-anchor="middle" font-size="13" fill="{c1}" font-family="Georgia, serif">{caption}</text>
</svg>
'''


for area, items in SCENES.items():
    bg, c1, c2, c3 = PALETTES[area]
    for slug, caption, kind in items:
        (ROOT / f"{slug}.svg").write_text(svg(bg, c1, c2, c3, kind, caption), encoding="utf-8")

print("wrote", sum(len(v) for v in SCENES.values()), "svg files")
