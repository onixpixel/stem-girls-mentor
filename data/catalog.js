// Revisado el 2026-12-25/26 con búsquedas web. Confirmar cada enlace antes de enviar.
// Campos: id, tipo, título, enlace, edad mín., edad máx., [edad es, en], [lugar es, en], [nota es, en]
const ALL = ["Cualquier país", "Any country"];
const R = (id, type, title, url, minAge, maxAge, ages, region, note) =>
  ({ id, type, title, url, minAge, maxAge, ages, region, note, reviewed: "2026-12-25" });
const ours = ["13+ (criterio nuestro)", "13+ (our guideline)"];
const adult = ["Solo mayores de 18", "Adults 18+ only"];

export const CATALOG = [
  R("scratch","course","Scratch","https://scratch.mit.edu/help/about/",8,16,["8 a 16","8 to 16"],ALL,["Juegos e historias con bloques.","Games and stories with blocks."]),
  R("appinventor","course","MIT App Inventor","https://appinventor.mit.edu/",13,99,ours,ALL,["Crea apps con bloques.","Build apps with blocks."]),
  R("fcc-web","course","freeCodeCamp: Responsive Web Design","https://www.freecodecamp.org/learn/responsive-web-design/",13,99,ours,ALL,["En inglés. HTML y CSS.","HTML and CSS."]),
  R("cs50x","course","CS50x (Harvard)","https://cs50.harvard.edu/x/syllabus/",13,99,ours,ALL,["En inglés. Fecha límite: 30 jun 2027.","Due June 30, 2027."]),
  R("elements-ai","course","Elements of AI","https://www.elementsofai.com/",13,99,ours,ALL,["Bases de inteligencia artificial.","AI basics."]),
  R("technovation","opportunity","Technovation Girls 2027","https://technovationchallenge.org/program-overview/",8,18,["8 a 18","8 to 18"],ALL,["Registro hasta el 11 mar 2027.","Register by March 11, 2027."]),
  R("infomatrix","opportunity","Infomatrix 2027 (concurso de proyectos)","https://infomatrix.lat/baja-california-sur/",5,25,["5 a 25","5 to 25"],["Por sedes; esta es La Paz, BCS","Regional venues; this one is La Paz"],["Registro y reporte hasta el 12 feb 2027; evento 25 a 27 feb. Tiene cuota.","Register and send report by Feb 12, 2027; event Feb 25 to 27. There is a fee."]),
  R("omi-chih","opportunity","Olimpiada de Informática 2027 (Chihuahua)","https://educacion.chihuahua.gob.mx/sites/default/files/convocatoria-omi-2027.pdf",12,18,["Estudiantes; ver bases","Students; see rules"],["Solo Chihuahua","Chihuahua state only"],["Concurso de programación.","Programming contest."]),
  R("ada-slp","opportunity","ADA en STEM+ 2027","https://sanluispotosi.quadratin.com.mx/educacion/ofrece-copocyt-225-espacios-de-formacion-cientifica-para-jovenes-de-slp/",14,19,["Alumnas de bachillerato, desde 2.º semestre y no en el último","High school girls, from 2nd semester, not in the last one"],["Solo San Luis Potosí","San Luis Potosí state only"],["Gratis. Registro hasta el 29 ene 2027, 18:00. Fuente: prensa.","Free. Register by Jan 29, 2027, 6 p.m. Source: press."]),
  R("gwc","opportunity","Girls Who Code Pathways (primavera 2027)","https://girlswhocode.zendesk.com/hc/en-us/articles/51581789285275-What-is-the-Girls-Who-Code-Pathways-Program",14,18,["14 a 18 al 1 mar 2027","14 to 18 on March 1, 2027"],ALL,["En inglés. Curso 1 mar a 16 abr. Cierre de registro sin confirmar.","Runs March 1 to April 16. Application deadline unconfirmed."]),
  R("kwk","opportunity","Kode With Klossy (verano 2027)","https://www.kodewithklossy.com/kwk-camps",13,18,["13 a 18","13 to 18"],["En línea y algunas ciudades","Online and some cities"],["En inglés. Solicitudes abren en feb 2027.","Applications open February 2027."]),
  R("laboratoria","opportunity","Laboratoria: Activa tu carrera","https://laboratoria.la/en/activa-tu-carrera/",18,99,adult,["Latinoamérica","Latin America"],["Para mujeres. Revisar próximas fechas.","For women. Check next dates."]),
  R("comexus-stem","opportunity","Beca Posgrado STEM Regional","https://www.comexus.org.mx/becas_para_mexicanos/posgrado_stem_regional",21,99,["Adultas con licenciatura","Adults with a bachelor's degree"],["México; excluye CDMX, Guadalajara y Monterrey","Mexico; excludes its three largest cities"],["Cierra 31 ene 2027.","Closes Jan 31, 2027."]),
];
