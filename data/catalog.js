// Revisado el 2026-12-27 (fechas verificadas ese día). Confirmar cada enlace antes de enviar.
// Campos: id, tipo, título, enlace, edad mín., edad máx., [edad es, en], [lugar es, en], [nota es, en], último día (ISO o null)
const ALL = ["Cualquier país", "Any country"];
const R = (id, type, title, url, minAge, maxAge, ages, region, note, deadline = null) =>
  ({ id, type, title, url, minAge, maxAge, ages, region, note, deadline, reviewed: "2026-12-27" });

/** true si todavía se puede recomendar en la fecha dada (hoy por defecto). */
export function isOpen(resource, today = new Date()) {
  if (!resource.deadline) return true;
  const day = today instanceof Date ? today.toISOString().slice(0, 10) : String(today).slice(0, 10);
  return day <= resource.deadline;
}
const ours = ["13+ (criterio nuestro)", "13+ (our guideline)"];
const adult = ["Solo mayores de 18", "Adults 18+ only"];

export const CATALOG = [
  R("scratch","course","Scratch","https://scratch.mit.edu/help/about/",8,16,["8 a 16","8 to 16"],ALL,["Haz juegos e historias con bloques de colores.","Games and stories with blocks."]),
  R("appinventor","course","MIT App Inventor","https://appinventor.mit.edu/",13,99,ours,ALL,["Haz apps para el celular con bloques.","Build apps with blocks."]),
  R("fcc-web","course","freeCodeCamp: Responsive Web Design","https://www.freecodecamp.org/learn/responsive-web-design/",13,99,ours,ALL,["En inglés. HTML y CSS.","HTML and CSS."]),
  R("cs50x","course","CS50x (Harvard)","https://cs50.harvard.edu/x/syllabus/",13,99,ours,ALL,["En inglés. Fecha límite: 30 jun 2027.","Due June 30, 2027."],"2027-06-30"),
  R("elements-ai","course","Elements of AI","https://www.elementsofai.com/",13,99,ours,ALL,["Aprende qué es la inteligencia artificial, paso a paso.","AI basics."]),
  R("technovation","opportunity","Technovation Girls 2027","https://technovationchallenge.org/program-overview/",8,18,["8 a 18","8 to 18"],ALL,["Gratis. Registro hasta el 11 mar 2027; proyecto hasta el 5 may 2027.","Free. Register by March 11, 2027; project due May 5, 2027."],"2027-03-11"),
  R("infomatrix","opportunity","Infomatrix 2027 (concurso de proyectos)","https://www.meganoticias.mx/la-paz/noticia/la-paz-ser%C3%A1-sede-de-infomatrix-2027-buscan-talento-estudiantil/799449",5,25,["5 a 25","5 to 25"],["Sede en La Paz, BCS","Held in La Paz, Mexico"],["Registro hasta el 12 feb 2027; evento 25-27 feb 2027 en La Paz. Puede tener costo: revisar bases en SOLACYT. Fuente: prensa.","Register by Feb 12, 2027; event Feb 25-27, 2027 in La Paz. May charge a fee: check SOLACYT rules. Source: press."],"2027-02-12"),
  R("omi-chih","opportunity","Olimpiada de Informática 2027 (Chihuahua)","https://educacion.chihuahua.gob.mx/sites/default/files/convocatoria-omi-2027.pdf",12,18,["Estudiantes; ver bases","Students; see rules"],["Solo Chihuahua","Chihuahua state only"],["Concurso de programación.","Programming contest."]),
  R("ada-slp","opportunity","ADA en STEM+ 2027","https://potosinoticias.com/2026/12/05/copocyt-abre-convocatoria-para-225-jovenes-en-stem/",14,19,["Bachillerato desde 2.º semestre, no último semestre","High school, 2nd semester or later, not the final semester"],["Solo San Luis Potosí","San Luis Potosí state only"],["Gratis, 225 lugares. Registro hasta el 29 ene 2027, 18:00; resultados desde el 8 feb 2027. Fuente: prensa (COPOCYT).","Free, 225 spots. Register by Jan 29, 2027, 18:00; results from Feb 8, 2027. Source: press (COPOCYT)."],"2027-01-29"),
  R("gwc","opportunity","Girls Who Code Pathways (primavera 2027)","https://girlswhocode.com/programs/pathways",14,18,["14 a 18 fuera de EE. UU.","14 to 18 outside the US"],["Virtual, cualquier país fuera de EE. UU.","Virtual, any country outside the US"],["Gratis, virtual, en inglés, sin experiencia previa. Aplica antes del 6 ene 2027; sesión 1 mar-16 abr 2027.","Free, virtual, no experience needed. Apply before Jan 6, 2027; session Mar 1-Apr 16, 2027."],"2027-01-06"),
  R("kwk","opportunity","Kode With Klossy (verano 2027)","https://www.kodewithklossy.com/kwk-camps",13,18,["13 a 18","13 to 18"],["En línea y algunas ciudades","Online and some cities"],["Gratis, en inglés. Solicitudes del verano 2027 abren en feb 2027; cierre aún no publicado.","Free. Summer 2027 applications open February 2027; closing date not yet published."]),
  R("laboratoria","opportunity","Laboratoria: Activa tu carrera","https://laboratoria.la/en/activa-tu-carrera/",18,99,adult,["Latinoamérica","Latin America"],["Para mujeres. Revisar próximas fechas.","For women. Check next dates."]),
  R("comexus-stem","opportunity","Beca Posgrado STEM Regional","https://www.comexus.org.mx/becas_para_mexicanos/posgrado_stem_regional",21,99,["Adultas con licenciatura","Adults with a bachelor's degree"],["México; excluye CDMX, Guadalajara y Monterrey","Mexico; excludes its three largest cities"],["Cierra 31 ene 2027.","Closes Jan 31, 2027."],"2027-01-31"),
];
