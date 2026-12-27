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

1. Open the live site.
2. Connect the main plan: **OpenRouter** (free model
   `google/gemma-4-31b-it:free`) in "AI model settings".
3. Optional backup plan: if OpenRouter reaches its free limit, an adult
   (18+) can add a free **Groq** key under "For adults: backup plan (Groq)".
   The key stays only in that browser. The mentor then switches to Groq by
   itself. **Otari is not used by this site**, even though the generated
   agent manifest still names an Otari router; the working setup is
   OpenRouter first, Groq as backup.
4. Pick an age range (for example 13-15), type interests and a goal, set
   weekly hours, and tap "Ask for my route".

## Safety first

- No name, school, address, phone, or email is asked for or needed.
- Age and sign-up rules run in plain code (`guard.js`), not only in the AI:
  adult-only programs are refused for minors, and the mentor can never enroll
  anyone anywhere. It only links to the official page and tells minors to
  ask a trusted adult.
- The catalog is a small hand-checked list (13 resources). Each resource has
  an age range, a place, and, when known, a last day to join (`deadline`).
  Expired resources are hidden from the page and are never given to the
  agents, so the mentor cannot recommend a closed program.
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
