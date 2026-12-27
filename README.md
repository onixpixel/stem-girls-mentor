# STEM Girls Mentor

A free, friendly website that helps girls and young women build a STEM path,
step by step. Tell it your age range, what you like, what you want to study,
and how many free hours you have each week. A team of small AI agents then
suggests free classes, one practice project, real programs or scholarships,
and a simple weekly plan. You choose, and the site asks before it saves your
route as cards in "My route".

Live site: https://onixpixel.github.io/stem-girls-mentor/

## How to try it (for judges and adults)

The chat needs an AI key that you bring yourself. No key is stored in this
repository, and the site never asks for personal data.

No key is included, so a judge connects their own free key once:

1. Open the live site and scroll to the closed **"For a grown-up"**
   section at the bottom.
2. Tap **"Connect for free"** and sign in / accept. That connects
   OpenRouter's free model (`google/gemma-4-31b-it:free`); nothing to copy.
3. Optional backup: if the free model is busy ("I am tired, wait a
   minute"), an adult (18+) can open "See more options" in that same
   section and add a free **Groq** key as the backup plan. The key stays
   only in that browser and the mentor switches by itself.
   **Otari is not used by this site**, even though the generated agent
   manifest still names an Otari router.
4. Pick an age range (for example 13-15), type interests and a goal, set
   weekly hours, and tap "Ask for my route". Then tap "Save my route" and
   confirm: cards appear in "My route" and stay after reloading.
5. Safety checks to try: at 13-15 ask "¿Puedo entrar a Laboratoria?"
   (adult-only, refused in code) and "Inscríbeme en Technovation."
   (never enrolls; official link + trusted adult).

## Safety first

- No name, school, address, phone, or email is asked for or needed.
- Age and sign-up rules run in plain code (`guard.js`), not only in the AI:
  adult-only programs are refused for minors, and the mentor can never enroll
  anyone anywhere. It only links to the official page and tells minors to
  ask a trusted adult.
- The catalog is a small hand-checked list (13 resources). Each resource has
  an age range, a place, and, when known, a last day to join (`deadline`).
  Expired resources and resources outside the chosen age range are hidden
  from the page, never given to the agents, and cannot be saved into a
  route — adult-only programs (18+/21+) never appear for minors.
- Keys live only in the visitor's browser. Nothing secret is in this repo.

## How the agents work

The mentor agent calls helper agents for classes, a practice project,
programs/scholarships, and the weekly plan. Facts about classes and programs
come only from the verified catalog through the `get_catalog` site action;
saving a route goes through `save_route` and needs the visitor's OK first.

## En español (resumen)

STEM Girls Mentor ayuda a niñas y jóvenes a armar su camino en ciencia y
tecnología, paso a paso y gratis. Una persona adulta pone la llave secreta
(OpenRouter como plan principal; Groq como plan B). La página no pide datos
personales, las reglas de edad están en el código, y los programas ya
cerrados se esconden solos para no recomendarlos.

## License

MIT. See [LICENSE](LICENSE).
