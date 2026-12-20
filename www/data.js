// Toga · contenido. Texto legal: extractos de LeyChile (BCN). Verificar versión vigente antes de producción.
window.TOGA_DATA = (function () {
  const LC = {
    CC: 'https://www.bcn.cl/leychile/navegar?idNorma=172986',
    CPR: 'https://www.bcn.cl/leychile/navegar?idNorma=242302',
    CP: 'https://www.bcn.cl/leychile/navegar?idNorma=1984',
    CPC: 'https://www.bcn.cl/leychile/navegar?idNorma=22740',
    CPP: 'https://www.bcn.cl/leychile/navegar?idNorma=176595'
  };

  const CODES = [
    { id: 'CC', name: 'Código Civil', short: 'CC', url: LC.CC },
    { id: 'CPR', name: 'Constitución Política', short: 'CPR', url: LC.CPR },
    { id: 'CP', name: 'Código Penal', short: 'CP', url: LC.CP },
    { id: 'CPC', name: 'Código de Procedimiento Civil', short: 'CPC', url: LC.CPC },
    { id: 'CPP', name: 'Código Procesal Penal', short: 'CPP', url: LC.CPP }
  ];

  // Artículos del lector (extractos del inciso indicado)
  const ARTICLES = [
    { code: 'CC', n: '1', title: 'Concepto de ley', text: 'La ley es una declaración de la voluntad soberana que, manifestada en la forma prescrita por la Constitución, manda, prohíbe o permite.' },
    { code: 'CC', n: '3', title: 'Interpretación auténtica y efecto relativo de las sentencias', text: 'Sólo toca al legislador explicar o interpretar la ley de un modo generalmente obligatorio. Las sentencias judiciales no tienen fuerza obligatoria sino respecto de las causas en que actualmente se pronunciaren.' },
    { code: 'CC', n: '6', title: 'Obligatoriedad de la ley', text: 'La ley no obliga sino una vez promulgada en conformidad a la Constitución Política del Estado y publicada de acuerdo con los preceptos que siguen.' },
    { code: 'CC', n: '7', title: 'Publicación', text: 'La publicación de la ley se hará mediante su inserción en el Diario Oficial, y desde la fecha de éste se entenderá conocida de todos y será obligatoria.', part: 'inciso 1º' },
    { code: 'CC', n: '8', title: 'Ignorancia de la ley', text: 'Nadie podrá alegar ignorancia de la ley después que ésta haya entrado en vigencia.' },
    { code: 'CC', n: '9', title: 'Irretroactividad', text: 'La ley puede sólo disponer para lo futuro, y no tendrá jamás efecto retroactivo.', part: 'inciso 1º' },
    { code: 'CC', n: '10', title: 'Actos prohibidos', text: 'Los actos que prohíbe la ley son nulos y de ningún valor; salvo en cuanto designe expresamente otro efecto que el de nulidad para el caso de contravención.' },
    { code: 'CC', n: '19', title: 'Elemento gramatical', text: 'Cuando el sentido de la ley es claro, no se desatenderá su tenor literal, a pretexto de consultar su espíritu.', part: 'inciso 1º' },
    { code: 'CC', n: '20', title: 'Sentido natural y obvio', text: 'Las palabras de la ley se entenderán en su sentido natural y obvio, según el uso general de las mismas palabras; pero cuando el legislador las haya definido expresamente para ciertas materias, se les dará en éstas su significado legal.' },
    { code: 'CC', n: '21', title: 'Palabras técnicas', text: 'Las palabras técnicas de toda ciencia o arte se tomarán en el sentido que les den los que profesan la misma ciencia o arte; a menos que aparezca claramente que se han tomado en sentido diverso.' },
    { code: 'CC', n: '22', title: 'Elemento lógico', text: 'El contexto de la ley servirá para ilustrar el sentido de cada una de sus partes, de manera que haya entre todas ellas la debida correspondencia y armonía.', part: 'inciso 1º' },
    { code: 'CC', n: '54', title: 'Clases de personas', text: 'Las personas son naturales o jurídicas.', part: 'inciso 1º' },
    { code: 'CC', n: '55', title: 'Persona natural', text: 'Son personas todos los individuos de la especie humana, cualquiera que sea su edad, sexo, estirpe o condición.', part: 'inciso 1º' },
    { code: 'CC', n: '74', title: 'Existencia legal', text: 'La existencia legal de toda persona principia al nacer, esto es, al separarse completamente de su madre.', part: 'inciso 1º' },
    { code: 'CC', n: '75', title: 'Protección del que está por nacer', text: 'La ley protege la vida del que está por nacer.', part: 'inciso 1º (extracto)' },
    { code: 'CC', n: '1439', title: 'Contrato unilateral y bilateral', text: 'El contrato es unilateral cuando una de las partes se obliga para con otra que no contrae obligación alguna; y bilateral, cuando las partes contratantes se obligan recíprocamente.' },
    { code: 'CC', n: '1443', title: 'Contrato real, solemne y consensual', text: 'El contrato es real cuando, para que sea perfecto, es necesaria la tradición de la cosa a que se refiere; es solemne cuando está sujeto a la observancia de ciertas formalidades especiales, de manera que sin ellas no produce ningún efecto civil; y es consensual cuando se perfecciona por el solo consentimiento.' },
    { code: 'CC', n: '1444', title: 'Elementos del contrato', text: 'Se distinguen en cada contrato las cosas que son de su esencia, las que son de su naturaleza, y las puramente accidentales. Son de la esencia de un contrato aquellas cosas sin las cuales o no produce efecto alguno, o degenera en otro contrato diferente; son de la naturaleza de un contrato las que no siendo esenciales en él, se entienden pertenecerle, sin necesidad de una cláusula especial; y son accidentales a un contrato aquellas que ni esencial ni naturalmente le pertenecen, y que se le agregan por medio de cláusulas especiales.' },
    { code: 'CC', n: '1445', title: 'Requisitos para obligarse', text: 'Para que una persona se obligue a otra por un acto o declaración de voluntad es necesario: 1º que sea legalmente capaz; 2º que consienta en dicho acto o declaración y su consentimiento no adolezca de vicio; 3º que recaiga sobre un objeto lícito; 4º que tenga una causa lícita.', part: 'inciso 1º' },
    { code: 'CC', n: '1446', title: 'Regla general de capacidad', text: 'Toda persona es legalmente capaz, excepto aquellas que la ley declara incapaces.' },
    { code: 'CC', n: '1451', title: 'Vicios del consentimiento', text: 'Los vicios de que puede adolecer el consentimiento, son error, fuerza y dolo.' },
    { code: 'CC', n: '1467', title: 'Causa', text: 'No puede haber obligación sin una causa real y lícita; pero no es necesario expresarla.', part: 'inciso 1º' },
    { code: 'CC', n: '1545', title: 'Fuerza obligatoria del contrato', text: 'Todo contrato legalmente celebrado es una ley para los contratantes, y no puede ser invalidado sino por su consentimiento mutuo o por causas legales.' },
    { code: 'CC', n: '1682', title: 'Nulidad absoluta y relativa', text: 'La nulidad producida por un objeto o causa ilícita, y la nulidad producida por la omisión de algún requisito o formalidad que las leyes prescriben para el valor de ciertos actos o contratos en consideración a la naturaleza de ellos, y no a la calidad o estado de las personas que los ejecutan o acuerdan, son nulidades absolutas. Hay asimismo nulidad absoluta en los actos y contratos de personas absolutamente incapaces. Cualquiera otra especie de vicio produce nulidad relativa, y da derecho a la rescisión del acto o contrato.' },
    { code: 'CC', n: '1683', title: 'Titulares y saneamiento de la nulidad absoluta', text: 'La nulidad absoluta puede y debe ser declarada por el juez, aun sin petición de parte, cuando aparece de manifiesto en el acto o contrato; puede alegarse por todo el que tenga interés en ello, excepto el que ha ejecutado el acto o celebrado el contrato, sabiendo o debiendo saber el vicio que lo invalidaba; puede asimismo pedirse su declaración por el ministerio público en el interés de la moral o de la ley; y no puede sanearse por la ratificación de las partes, ni por un lapso de tiempo que no pase de diez años.' },
    { code: 'CC', n: '2314', title: 'Responsabilidad extracontractual', text: 'El que ha cometido un delito o cuasidelito que ha inferido daño a otro, es obligado a la indemnización; sin perjuicio de la pena que le impongan las leyes por el delito o cuasidelito.' },
    { code: 'CPR', n: '1', title: 'Bases de la institucionalidad', text: 'Las personas nacen libres e iguales en dignidad y derechos.', part: 'inciso 1º' },
    { code: 'CPR', n: '4', title: 'Forma de Estado', text: 'Chile es una república democrática.' },
    { code: 'CPR', n: '5', title: 'Soberanía', text: 'La soberanía reside esencialmente en la Nación. Su ejercicio se realiza por el pueblo a través del plebiscito y de elecciones periódicas y, también, por las autoridades que esta Constitución establece.', part: 'inciso 1º (extracto)' },
    { code: 'CPR', n: '7', title: 'Principio de legalidad', text: 'Los órganos del Estado actúan válidamente previa investidura regular de sus integrantes, dentro de su competencia y en la forma que prescriba la ley.', part: 'inciso 1º' },
    { code: 'CP', n: '1', title: 'Concepto de delito', text: 'Es delito toda acción u omisión voluntaria penada por la ley. Las acciones u omisiones penadas por la ley se reputan siempre voluntarias, a no ser que conste lo contrario.', part: 'incisos 1º y 2º' },
    { code: 'CPC', n: '189', title: 'Plazo de la apelación', text: 'La apelación deberá interponerse en el término de cinco días, contados desde la notificación de la parte que la entabla. Este término se aumentará a diez días tratándose de sentencias definitivas.', part: 'inciso 1º' },
    { code: 'CPP', n: '4', title: 'Presunción de inocencia', text: 'Ninguna persona será considerada culpable ni tratada como tal en tanto no fuere condenada por una sentencia firme.' }
  ];

  // Áreas para el dominio del cedulario
  const AREAS = { civil: 'Civil', procesal: 'Procesal', const: 'Constitucional', penal: 'Penal', general: 'General' };

  // ---------- UNIDADES Y EJERCICIOS ----------
  // tipos: fill, tf, mc, order, classify
  const YEARS = [
    { n: 1, title: 'Fundamentos', units: [
      { id: 'u-ley', title: 'La ley', sub: 'CC Título Preliminar, arts. 1–10', area: 'civil', ex: [
        { id: 'ley1', type: 'fill', ref: 'CC 1', prompt: 'Completa el concepto legal de ley.', text: 'La ley es una declaración de la voluntad [[soberana]] que, manifestada en la forma prescrita por la [[Constitución]], manda, [[prohíbe]] o permite.', bank: ['popular', 'ley orgánica', 'castiga'], explain: 'El art. 1 del Código Civil define la ley y sus tres clases según su contenido: imperativas (manda), prohibitivas y permisivas.' },
        { id: 'ley2', type: 'tf', ref: 'CC 8', statement: 'Una persona puede alegar ignorancia de una ley que entró en vigencia hace menos de un mes.', answer: false, fund: ['CC art. 8: nadie puede alegar ignorancia de la ley vigente', 'CC art. 10: los actos prohibidos son nulos', 'CC art. 1: concepto de ley'], fundOk: 0, explain: 'Desde que la ley entra en vigencia, se presume conocida por todos. No importa cuánto tiempo haya pasado.' },
        { id: 'ley3', type: 'mc', ref: 'CC 6', q: '¿Qué requisitos exige el Código Civil para que la ley obligue?', opts: ['Promulgación y publicación', 'Aprobación del Senado y plebiscito', 'Publicación en un diario de circulación nacional', 'Toma de razón de la Contraloría'], correct: 0, explain: 'Art. 6: la ley obliga una vez promulgada conforme a la Constitución y publicada según los arts. siguientes.' },
        { id: 'ley4', type: 'mc', ref: 'CC 7', q: '¿Desde cuándo se entiende conocida la ley?', opts: ['Desde su inserción en el Diario Oficial', 'Desde que se aprueba en el Congreso', 'Desde su promulgación por el Presidente', 'Treinta días después de publicada'], correct: 0, explain: 'Art. 7: se publica mediante su inserción en el Diario Oficial y desde esa fecha se entiende conocida de todos.' },
        { id: 'ley5', type: 'fill', ref: 'CC 9', prompt: 'Completa el principio de irretroactividad.', text: 'La ley puede sólo disponer para lo [[futuro]], y no tendrá jamás efecto [[retroactivo]].', bank: ['pasado', 'derogatorio', 'inmediato'], explain: 'Art. 9 inc. 1º. Ojo: este principio está en una ley simple, por eso el legislador puede excepcionalmente dictar leyes retroactivas (con los límites constitucionales, como en materia penal).' },
        { id: 'ley6', type: 'tf', ref: 'CC 10', statement: 'Por regla general, los actos que prohíbe la ley son nulos y de ningún valor.', answer: true, fund: ['CC art. 10', 'CC art. 8', 'CC art. 1545'], fundOk: 0, explain: 'Art. 10: son nulos, salvo que la ley designe expresamente otro efecto para la contravención.' },
        { id: 'ley7', type: 'mc', ref: 'Historia', q: '¿Quién fue el principal redactor del Código Civil chileno?', opts: ['Andrés Bello', 'Diego Portales', 'Manuel Montt', 'Mariano Egaña'], correct: 0, explain: 'El Código Civil fue obra de Andrés Bello. Se promulgó en 1855 y comenzó a regir el 1 de enero de 1857.' }
      ]},
      { id: 'u-interp', title: 'Interpretación de la ley', sub: 'CC arts. 3 y 19–24', area: 'civil', ex: [
        { id: 'int1', type: 'fill', ref: 'CC 19', prompt: 'Completa el elemento gramatical.', text: 'Cuando el sentido de la ley es [[claro]], no se desatenderá su [[tenor literal]], a pretexto de consultar su [[espíritu]].', bank: ['oscuro', 'historia', 'contexto'], explain: 'Art. 19 inc. 1º. Si la ley es clara, se aplica su letra.' },
        { id: 'int2', type: 'classify', ref: 'CC 19–24', q: 'Clasifica cada regla según el elemento de interpretación.', cats: ['Gramatical', 'Lógico', 'Histórico'], items: [
          { t: 'Las palabras se entienden en su sentido natural y obvio (art. 20)', c: 0 },
          { t: 'El contexto ilustra el sentido de cada parte de la ley (art. 22)', c: 1 },
          { t: 'Recurrir a la historia fidedigna de su establecimiento (art. 19 inc. 2º)', c: 2 },
          { t: 'Las palabras técnicas se toman en el sentido de quienes profesan la ciencia (art. 21)', c: 0 }
        ], explain: 'Clásicamente: gramatical (arts. 19 inc. 1º, 20 y 21), histórico (19 inc. 2º), lógico (19 inc. 2º y 22 inc. 1º) y sistemático (22 inc. 2º).' },
        { id: 'int3', type: 'mc', ref: 'CC 3', q: 'Una sentencia de la Corte Suprema interpreta un artículo. ¿A quién obliga esa interpretación?', opts: ['Solo a las partes de esa causa', 'A todos los tribunales del país', 'A todos los habitantes de la República', 'A las Cortes de Apelaciones'], correct: 0, explain: 'Art. 3 inc. 2º: las sentencias solo obligan respecto de las causas en que se pronuncian (efecto relativo).' },
        { id: 'int4', type: 'tf', ref: 'CC 3', statement: 'Solo el legislador puede interpretar la ley de un modo generalmente obligatorio.', answer: true, fund: ['CC art. 3 inc. 1º', 'CC art. 19', 'CPR art. 7'], fundOk: 0, explain: 'Es la interpretación auténtica o legal (art. 3 inc. 1º).' },
        { id: 'int5', type: 'mc', ref: 'CC 20', q: 'Si el legislador definió expresamente una palabra para cierta materia, ¿qué sentido se le da en esa materia?', opts: ['Su significado legal', 'Su sentido natural y obvio', 'El del Diccionario de la RAE', 'El que le dé el juez'], correct: 0, explain: 'Art. 20: prima la definición legal en esas materias.' }
      ]},
      { id: 'u-cpr', title: 'Bases constitucionales', sub: 'CPR arts. 1–7', area: 'const', ex: [
        { id: 'cpr1', type: 'fill', ref: 'CPR 1', prompt: 'Completa el inciso primero del art. 1 de la Constitución.', text: 'Las personas nacen [[libres]] e [[iguales]] en dignidad y derechos.', bank: ['soberanas', 'distintas', 'capaces'], explain: 'CPR art. 1 inc. 1º: base de toda la institucionalidad.' },
        { id: 'cpr2', type: 'mc', ref: 'CPR 5', q: 'Según la Constitución, ¿dónde reside esencialmente la soberanía?', opts: ['En la Nación', 'En el Presidente de la República', 'En el Congreso Nacional', 'En el Tribunal Constitucional'], correct: 0, explain: 'Art. 5 inc. 1º. Su ejercicio lo realiza el pueblo (plebiscito y elecciones) y las autoridades que la Constitución establece.' },
        { id: 'cpr3', type: 'mc', ref: 'CPR 7', q: '¿Qué tres requisitos exige el art. 7 para que los órganos del Estado actúen válidamente?', opts: ['Investidura regular, competencia y forma legal', 'Mayoría absoluta, quórum y publicidad', 'Promulgación, publicación y vigencia', 'Legalidad, oportunidad y mérito'], correct: 0, explain: 'Art. 7 inc. 1º. Su infracción acarrea la nulidad (nulidad de derecho público, inc. 3º).' },
        { id: 'cpr4', type: 'tf', ref: 'CPR 4', statement: 'La Constitución señala que Chile es una república democrática.', answer: true, fund: ['CPR art. 4', 'CPR art. 1', 'CPR art. 7'], fundOk: 0, explain: 'Art. 4: "Chile es una república democrática."' }
      ]}
    ]},
    { n: 2, title: 'Las instituciones', units: [
      { id: 'u-pers', title: 'Personas', sub: 'CC arts. 54–78', area: 'civil', ex: [
        { id: 'per1', type: 'fill', ref: 'CC 74', prompt: 'Completa el principio de existencia legal.', text: 'La existencia legal de toda persona principia al [[nacer]], esto es, al separarse [[completamente]] de su madre.', bank: ['ser concebida', 'parcialmente', 'inscribirse'], explain: 'Art. 74 inc. 1º. Antes de eso, la ley protege la vida del que está por nacer (art. 75).' },
        { id: 'per2', type: 'mc', ref: 'CC 54', q: 'Según el Código Civil, las personas son:', opts: ['Naturales o jurídicas', 'Capaces o incapaces', 'Nacionales o extranjeras', 'Mayores o menores'], correct: 0, explain: 'Art. 54 inc. 1º.' },
        { id: 'per3', type: 'classify', ref: 'Doctrina', q: '¿Es o no un atributo de la personalidad?', cats: ['Atributo', 'No es atributo'], items: [
          { t: 'Nombre', c: 0 }, { t: 'Domicilio', c: 0 }, { t: 'Profesión', c: 1 }, { t: 'Capacidad de goce', c: 0 }, { t: 'Estado civil', c: 0 }
        ], explain: 'Atributos de la personalidad: nombre, nacionalidad, capacidad de goce, estado civil, domicilio y patrimonio (y, para las personas naturales, los derechos de la personalidad según parte de la doctrina).' },
        { id: 'per4', type: 'tf', ref: 'CC 55', statement: 'Para ser persona natural se requiere haber cumplido cierta edad.', answer: false, fund: ['CC art. 55', 'CC art. 26', 'CC art. 1446'], fundOk: 0, explain: 'Art. 55: son personas todos los individuos de la especie humana, cualquiera que sea su edad, sexo, estirpe o condición.' }
      ]},
      { id: 'u-aj1', title: 'Acto jurídico I', sub: 'Concepto, clasificación y elementos', area: 'civil', ex: [
        { id: 'aj1', type: 'fill', ref: 'CC 1445', prompt: 'Completa los requisitos del art. 1445.', text: 'Para que una persona se obligue a otra por un acto o declaración de voluntad es necesario: 1º que sea legalmente [[capaz]]; 2º que consienta en dicho acto o declaración y su consentimiento no adolezca de [[vicio]]; 3º que recaiga sobre un objeto [[lícito]]; 4º que tenga una [[causa]] lícita.', bank: ['forma', 'determinado', 'real'], explain: 'Art. 1445 inc. 1º: capacidad, consentimiento exento de vicios, objeto lícito y causa lícita.' },
        { id: 'aj2', type: 'classify', ref: 'CC 1444', q: 'En la compraventa, ¿qué tipo de elemento es cada uno?', cats: ['Esencial', 'Natural', 'Accidental'], items: [
          { t: 'El precio', c: 0 }, { t: 'La cosa vendida', c: 0 }, { t: 'La obligación de saneamiento de la evicción', c: 1 }, { t: 'Un plazo para pagar el precio', c: 2 }
        ], explain: 'Art. 1444. Sin cosa o precio no hay compraventa (o degenera en otro contrato). El saneamiento se entiende incluido sin cláusula (natural). El plazo solo existe si se pacta (accidental).' },
        { id: 'aj3', type: 'classify', ref: 'Doctrina', q: '¿Requisito de existencia o de validez?', cats: ['Existencia', 'Validez'], items: [
          { t: 'Voluntad', c: 0 }, { t: 'Capacidad', c: 1 }, { t: 'Objeto', c: 0 }, { t: 'Causa lícita', c: 1 }, { t: 'Voluntad exenta de vicios', c: 1 }
        ], explain: 'Existencia: voluntad, objeto, causa y solemnidades. Validez: voluntad sin vicios, capacidad, objeto lícito y causa lícita.' },
        { id: 'aj4', type: 'mc', ref: 'CC 1439', q: 'Un contrato en que solo una de las partes se obliga es:', opts: ['Unilateral', 'Bilateral', 'Gratuito necesariamente', 'Real'], correct: 0, explain: 'Art. 1439. Ojo: unilateral/bilateral mira a quién se obliga; gratuito/oneroso (art. 1440) mira a la utilidad.' },
        { id: 'aj5', type: 'mc', ref: 'CC 1443', q: 'Un contrato que se perfecciona con la entrega de la cosa es:', opts: ['Real', 'Solemne', 'Consensual', 'Conmutativo'], correct: 0, explain: 'Art. 1443: real es el que requiere la tradición (entrega) de la cosa para ser perfecto.' },
        { id: 'aj6', type: 'tf', ref: 'CC 1443', statement: 'Un contrato solemne al que le falta la solemnidad no produce ningún efecto civil.', answer: true, fund: ['CC art. 1443', 'CC art. 1439', 'CC art. 1545'], fundOk: 0, explain: 'Art. 1443: sin las formalidades especiales, el contrato solemne no produce ningún efecto civil.' }
      ]},
      { id: 'u-aj2', title: 'Acto jurídico II', sub: 'Capacidad y vicios del consentimiento', area: 'civil', ex: [
        { id: 'aj7', type: 'fill', ref: 'CC 1451', prompt: 'Completa el art. 1451.', text: 'Los vicios de que puede adolecer el consentimiento, son [[error]], [[fuerza]] y [[dolo]].', bank: ['lesión', 'simulación', 'culpa'], explain: 'Art. 1451. La lesión enorme no es un vicio del consentimiento en el sistema del Código: opera solo en casos específicos.' },
        { id: 'aj8', type: 'tf', ref: 'CC 1446', statement: 'La regla general es la incapacidad; la capacidad es la excepción.', answer: false, fund: ['CC art. 1446', 'CC art. 1447', 'CC art. 1445'], fundOk: 0, explain: 'Art. 1446: toda persona es legalmente capaz, excepto las que la ley declara incapaces.' },
        { id: 'aj9', type: 'classify', ref: 'CC 1447', q: '¿Incapacidad absoluta o relativa?', cats: ['Absoluta', 'Relativa'], items: [
          { t: 'Dementes', c: 0 }, { t: 'Impúberes', c: 0 }, { t: 'Menores adultos', c: 1 }, { t: 'Sordos o sordomudos que no pueden darse a entender claramente', c: 0 }
        ], explain: 'Art. 1447. Los actos de los absolutamente incapaces no producen ni aun obligaciones naturales.' },
        { id: 'aj10', type: 'mc', ref: 'CC 1458', q: '¿Cuándo vicia el consentimiento el dolo en un contrato?', opts: ['Cuando es obra de una de las partes y aparece claramente que sin él no se habría contratado', 'Siempre que exista, provenga de quien provenga', 'Solo cuando lo declara el ministerio público', 'Cuando el contrato es gratuito'], correct: 0, explain: 'Art. 1458 inc. 1º. Además, el dolo no se presume sino en los casos especialmente previstos por la ley (art. 1459).' },
        { id: 'aj11', type: 'mc', ref: 'Caso', caso: 'Tomás, de 16 años, vende su bicicleta a un vecino sin autorización de su representante legal.', q: '¿Qué sanción afecta a esa compraventa?', opts: ['Nulidad relativa', 'Nulidad absoluta', 'Inexistencia', 'Es plenamente válida'], correct: 0, explain: 'Tomás es menor adulto, relativamente incapaz (art. 1447 inc. 3º). El vicio produce nulidad relativa (art. 1682 inc. final).' }
      ]},
      { id: 'u-nul', title: 'Objeto, causa y nulidad', sub: 'CC arts. 1467 y 1681–1697', area: 'civil', ex: [
        { id: 'nul1', type: 'fill', ref: 'CC 1467', prompt: 'Completa el art. 1467 inc. 1º.', text: 'No puede haber obligación sin una causa [[real]] y [[lícita]]; pero no es necesario [[expresarla]].', bank: ['escrita', 'probarla', 'onerosa'], explain: 'Art. 1467. Se entiende por causa el motivo que induce al acto o contrato.' },
        { id: 'nul2', type: 'classify', ref: 'CC 1682', q: '¿Qué tipo de nulidad produce cada vicio?', cats: ['Absoluta', 'Relativa'], items: [
          { t: 'Objeto ilícito', c: 0 }, { t: 'Causa ilícita', c: 0 }, { t: 'Acto de un absolutamente incapaz', c: 0 }, { t: 'Error sustancial', c: 1 }, { t: 'Acto de un menor adulto sin autorización', c: 1 }
        ], explain: 'Art. 1682: las causales de nulidad absoluta son taxativas; cualquier otro vicio produce nulidad relativa.' },
        { id: 'nul3', type: 'mc', ref: 'CC 1683', q: '¿En qué plazo se sanea la nulidad absoluta?', opts: ['10 años', '4 años', '5 años', 'No se sanea nunca'], correct: 0, explain: 'Art. 1683: no puede sanearse por ratificación ni por un lapso que no pase de diez años.' },
        { id: 'nul4', type: 'mc', ref: 'CC 1691', q: '¿Cuál es el plazo general para pedir la rescisión (nulidad relativa)?', opts: ['4 años', '10 años', '2 años', '1 año'], correct: 0, explain: 'Art. 1691: cuatro años, que se cuentan de forma distinta según el vicio (desde la celebración, el cese de la fuerza o de la incapacidad).' },
        { id: 'nul5', type: 'tf', ref: 'CC 1683', statement: 'El juez puede declarar de oficio la nulidad absoluta cuando aparece de manifiesto en el acto o contrato.', answer: true, fund: ['CC art. 1683', 'CC art. 1684', 'CC art. 10'], fundOk: 0, explain: 'Art. 1683. La nulidad relativa, en cambio, no puede declararse de oficio (art. 1684).' },
        { id: 'nul6', type: 'tf', ref: 'CC 1683', statement: 'Quien celebró el contrato sabiendo del vicio que lo invalidaba puede alegar la nulidad absoluta.', answer: false, fund: ['CC art. 1683', 'CC art. 1687', 'CC art. 8'], fundOk: 0, explain: 'Art. 1683: puede alegarla todo interesado, excepto el que celebró el acto sabiendo o debiendo saber el vicio.' }
      ]},
      { id: 'u-ddff', title: 'Derechos y acciones constitucionales', sub: 'CPR arts. 19, 20 y 21', area: 'const', ex: [
        { id: 'dd1', type: 'mc', ref: 'CPR 21', q: '¿Qué acción protege a quien es arrestado, detenido o preso con infracción de la Constitución o las leyes?', opts: ['Recurso de amparo', 'Recurso de protección', 'Recurso de nulidad', 'Requerimiento de inaplicabilidad'], correct: 0, explain: 'CPR art. 21: amparo o hábeas corpus.' },
        { id: 'dd2', type: 'mc', ref: 'CPR 20', q: '¿Qué tribunal conoce en primera instancia del recurso de protección?', opts: ['La Corte de Apelaciones respectiva', 'La Corte Suprema', 'El juzgado de letras', 'El Tribunal Constitucional'], correct: 0, explain: 'CPR art. 20. Su sentencia es apelable ante la Corte Suprema.' },
        { id: 'dd3', type: 'mc', ref: 'Auto Acordado', q: '¿En qué plazo se interpone el recurso de protección?', opts: ['30 días corridos', '15 días hábiles', '10 días corridos', '5 días hábiles'], correct: 0, explain: 'Según el Auto Acordado de la Corte Suprema: 30 días corridos desde la ejecución del acto u ocurrencia de la omisión, o desde que se tuvo noticia o conocimiento cierto de ellos.' },
        { id: 'dd4', type: 'tf', ref: 'CPR 20', statement: 'El recurso de protección procede ante actos u omisiones arbitrarios o ilegales que priven, perturben o amenacen derechos señalados en la Constitución.', answer: true, fund: ['CPR art. 20', 'CPR art. 21', 'CPR art. 7'], fundOk: 0, explain: 'CPR art. 20 (respecto de los derechos que el mismo artículo enumera).' }
      ]},
      { id: 'u-pen', title: 'Penal: parte general', sub: 'CP arts. 1–10', area: 'penal', ex: [
        { id: 'pen1', type: 'fill', ref: 'CP 1', prompt: 'Completa el concepto legal de delito.', text: 'Es delito toda acción u omisión [[voluntaria]] penada por la [[ley]].', bank: ['dolosa', 'costumbre', 'culpable'], explain: 'CP art. 1 inc. 1º. El inc. 2º presume la voluntariedad.' },
        { id: 'pen2', type: 'order', ref: 'Doctrina', q: 'Ordena los elementos de la teoría del delito, en el orden en que se analizan.', items: ['Acción', 'Tipicidad', 'Antijuridicidad', 'Culpabilidad'], explain: 'Se analizan en ese orden: sin acción típica no se revisa la antijuridicidad, y así sucesivamente.' },
        { id: 'pen3', type: 'mc', ref: 'CP 3', q: '¿Cómo clasifica el Código Penal los delitos según su gravedad?', opts: ['Crímenes, simples delitos y faltas', 'Graves, menos graves y leves', 'Dolosos y culposos', 'De acción pública y privada'], correct: 0, explain: 'CP art. 3.' },
        { id: 'pen4', type: 'tf', ref: 'CPR 19 nº3', statement: 'Un delito puede castigarse con una pena establecida por una ley posterior a su comisión, aunque sea más gravosa.', answer: false, fund: ['CPR art. 19 nº3 (legalidad e irretroactividad penal)', 'CP art. 3', 'CC art. 9'], fundOk: 0, explain: 'La Constitución exige una ley promulgada con anterioridad al hecho, salvo que una nueva ley favorezca al afectado.' }
      ]}
    ]},
    { n: 3, title: 'Obligaciones y procedimientos', units: [
      { id: 'u-oblig', title: 'Obligaciones y contratos', sub: 'CC arts. 1437, 1545 y 1567', area: 'civil', ex: [
        { id: 'ob1', type: 'fill', ref: 'CC 1545', prompt: 'Completa el art. 1545.', text: 'Todo contrato legalmente celebrado es una [[ley]] para los contratantes, y no puede ser invalidado sino por su consentimiento [[mutuo]] o por causas [[legales]].', bank: ['norma', 'unilateral', 'judiciales'], explain: 'Art. 1545: fuerza obligatoria del contrato.' },
        { id: 'ob2', type: 'classify', ref: 'CC 1437 y 2284', q: '¿Qué fuente de obligación es cada caso?', cats: ['Contrato', 'Cuasicontrato', 'Delito o cuasidelito', 'Ley'], items: [
          { t: 'Una compraventa', c: 0 }, { t: 'El pago de lo no debido', c: 1 }, { t: 'Un choque por conducir distraído', c: 2 }, { t: 'La obligación de pagar alimentos', c: 3 }
        ], explain: 'Arts. 1437 y 2284. El choque por descuido es un cuasidelito civil (hecho culpable sin intención de dañar).' },
        { id: 'ob3', type: 'mc', ref: 'CC 1567', q: '¿Cuál de estos NO es un modo de extinguir obligaciones del art. 1567?', opts: ['La tradición', 'La compensación', 'La novación', 'La prescripción'], correct: 0, explain: 'La tradición es un modo de adquirir el dominio (art. 588), no de extinguir obligaciones.' },
        { id: 'ob4', type: 'tf', ref: 'CC 1489', statement: 'En los contratos bilaterales va envuelta la condición resolutoria de no cumplirse por uno de los contratantes lo pactado.', answer: true, fund: ['CC art. 1489', 'CC art. 1545', 'CC art. 1439'], fundOk: 0, explain: 'Art. 1489: condición resolutoria tácita. El contratante diligente puede pedir el cumplimiento o la resolución, con indemnización de perjuicios.' }
      ]},
      { id: 'u-proc', title: 'Juicio ordinario y plazos', sub: 'CPC Libro II, arts. 64, 66, 158 y 189', area: 'procesal', ex: [
        { id: 'pr1', type: 'order', ref: 'CPC Libro II', q: 'Ordena las etapas del juicio ordinario de mayor cuantía.', items: ['Demanda', 'Contestación', 'Réplica y dúplica', 'Llamado a conciliación', 'Término probatorio', 'Citación para oír sentencia', 'Sentencia definitiva'], explain: 'Período de discusión (demanda, contestación, réplica y dúplica), conciliación, prueba y sentencia.' },
        { id: 'pr2', type: 'tf', ref: 'CPC 189', statement: 'El plazo para apelar de una sentencia definitiva es de 5 días.', answer: false, fund: ['CPC art. 189: 10 días si es sentencia definitiva', 'CPC art. 64: los plazos son fatales', 'CPC art. 158: clases de resoluciones'], fundOk: 0, explain: 'La regla general son 5 días desde la notificación; sube a 10 días si es sentencia definitiva.' },
        { id: 'pr3', type: 'classify', ref: 'CPC 158', q: 'Clasifica cada resolución.', cats: ['Sentencia definitiva', 'Sentencia interlocutoria', 'Decreto'], items: [
          { t: 'Pone fin a la instancia resolviendo el asunto del juicio', c: 0 },
          { t: 'Falla un incidente estableciendo derechos permanentes a favor de las partes', c: 1 },
          { t: 'Solo determina o arregla la sustanciación del proceso', c: 2 }
        ], explain: 'Art. 158 CPC. También existen los autos, que resuelven incidentes sin establecer derechos permanentes.' },
        { id: 'pr4', type: 'mc', ref: 'CPC 258', caso: 'Ana es notificada de una demanda en la misma comuna donde funciona el tribunal.', q: '¿Cuál es su término de emplazamiento para contestar?', opts: ['15 días', '10 días', '5 días', '30 días'], correct: 0, explain: 'Art. 258 CPC: 15 días si se notifica en la comuna asiento del tribunal (se aumenta en otros casos).' },
        { id: 'pr5', type: 'mc', ref: 'CPC 66', q: 'En el CPC, ¿qué pasa con los términos de días durante los feriados?', opts: ['Se suspenden', 'Corren igual', 'Se duplican', 'Se extinguen'], correct: 0, explain: 'Art. 66 CPC: los términos de días se entienden suspendidos durante los feriados (por eso se habla de días hábiles).' }
      ]}
    ]},
    { n: 4, title: 'Integración', units: [
      { id: 'u-cpp', title: 'Procesal penal', sub: 'CPP arts. 4, 14 y 372', area: 'procesal', ex: [
        { id: 'pp1', type: 'fill', ref: 'CPP 4', prompt: 'Completa la presunción de inocencia.', text: 'Ninguna persona será considerada [[culpable]] ni tratada como tal en tanto no fuere condenada por una sentencia [[firme]].', bank: ['imputada', 'definitiva', 'inocente'], explain: 'CPP art. 4.' },
        { id: 'pp2', type: 'mc', ref: 'CPP 14 y 372', caso: 'Pedro es condenado por el Tribunal de Juicio Oral en lo Penal. La sentencia se le notifica el lunes 2. Quiere interponer recurso de nulidad.', q: '¿Cuántos días tiene y cómo se cuentan?', opts: ['10 días corridos: vence el jueves 12', '5 días hábiles: vence el lunes 9', '15 días hábiles: vence el lunes 23', '10 días hábiles: vence el lunes 16'], correct: 0, cal: { start: 2, end: 12 }, explain: 'CPP art. 372: 10 días desde la notificación. Art. 14: en materia penal todos los días son hábiles y los plazos no se suspenden por feriados (si vence en feriado, se amplía al día siguiente hábil).' },
        { id: 'pp3', type: 'mc', ref: 'CPP', q: '¿Qué tribunal controla las garantías del imputado durante la investigación?', opts: ['El juez de garantía', 'El Tribunal Oral en lo Penal', 'La Corte de Apelaciones', 'El Ministerio Público'], correct: 0, explain: 'El juez de garantía resguarda los derechos del imputado en la etapa de investigación, que dirige el Ministerio Público.' }
      ]},
      { id: 'u-resp', title: 'Responsabilidad extracontractual', sub: 'CC arts. 2314–2334', area: 'civil', ex: [
        { id: 're1', type: 'fill', ref: 'CC 2314', prompt: 'Completa el art. 2314.', text: 'El que ha cometido un delito o [[cuasidelito]] que ha inferido [[daño]] a otro, es obligado a la [[indemnización]].', bank: ['contrato', 'pena', 'culpa'], explain: 'Art. 2314: regla base de la responsabilidad extracontractual.' },
        { id: 're2', type: 'mc', ref: 'CC 2332', q: '¿En qué plazo prescriben las acciones por responsabilidad extracontractual?', opts: ['4 años desde la perpetración del acto', '5 años desde el daño', '10 años', '2 años desde la sentencia penal'], correct: 0, explain: 'Art. 2332.' },
        { id: 're3', type: 'tf', ref: 'CC 2319', statement: 'Los menores de siete años no son capaces de delito o cuasidelito civil.', answer: true, fund: ['CC art. 2319', 'CC art. 1447', 'CC art. 2314'], fundOk: 0, explain: 'Art. 2319: tampoco los dementes. Responden quienes los tienen a su cargo, si se les puede imputar negligencia.' }
      ]}
    ]}
  ];

  // ---------- COMISIÓN (EXAMEN DE GRADO) ----------
  const CEDULAS = {
    civil: { name: 'Derecho Civil', items: [
      { id: 'c1', title: 'Nulidad absoluta y relativa', q: 'Explíqueme la diferencia entre nulidad absoluta y nulidad relativa. ¿Quién puede alegar cada una?', unit: 'u-nul', points: [
        'Cita el art. 1682 y sus causales de nulidad absoluta (objeto o causa ilícita, omisión de requisitos por la naturaleza del acto, absolutamente incapaces)',
        'Explica que cualquier otro vicio produce nulidad relativa',
        'Titulares de la absoluta: juez de oficio si aparece de manifiesto, todo interesado (salvo quien sabía o debía saber del vicio) y el ministerio público (art. 1683)',
        'Titulares de la relativa: solo aquellos en cuyo beneficio la establece la ley; no se declara de oficio (art. 1684)',
        'Saneamiento: absoluta en 10 años y sin ratificación; relativa en 4 años o por ratificación (arts. 1683, 1684 y 1691)'
      ]},
      { id: 'c2', title: 'Requisitos del acto jurídico', q: 'Enumere y explique los requisitos de existencia y de validez del acto jurídico.', unit: 'u-aj1', points: [
        'Requisitos de existencia: voluntad, objeto, causa y solemnidades cuando la ley las exige',
        'Requisitos de validez: voluntad exenta de vicios, capacidad, objeto lícito y causa lícita',
        'Relaciona con el art. 1445',
        'Explica la sanción a la falta de cada tipo (inexistencia o nulidad)'
      ]},
      { id: 'c3', title: 'Vicios del consentimiento', q: '¿Cuáles son los vicios del consentimiento y cuándo vician el acto?', unit: 'u-aj2', points: [
        'Enumera error, fuerza y dolo (art. 1451)',
        'Fuerza: grave, injusta y determinante (art. 1456)',
        'Dolo en los contratos: obra de una de las partes y determinante (art. 1458)',
        'Menciona que el dolo no se presume (art. 1459)',
        'Sanción: nulidad relativa'
      ]},
      { id: 'c4', title: 'Responsabilidad extracontractual', q: '¿Cuáles son los elementos de la responsabilidad extracontractual?', unit: 'u-resp', points: [
        'Regla base del art. 2314',
        'Elementos: acción u omisión, dolo o culpa, daño y relación de causalidad',
        'Capacidad delictual: menores de 7 años y dementes no son capaces (art. 2319)',
        'Prescripción de 4 años desde la perpetración del acto (art. 2332)'
      ]}
    ]},
    procesal: { name: 'Derecho Procesal', items: [
      { id: 'p1', title: 'Juicio ordinario', q: 'Describa la estructura del juicio ordinario de mayor cuantía.', unit: 'u-proc', points: [
        'Período de discusión: demanda, contestación, réplica y dúplica',
        'Llamado obligatorio a conciliación',
        'Período de prueba (resolución que recibe la causa a prueba y término probatorio)',
        'Observaciones a la prueba y citación para oír sentencia',
        'Sentencia definitiva'
      ]},
      { id: 'p2', title: 'Recurso de apelación', q: '¿Qué es el recurso de apelación? Indique plazos y ante quién se interpone.', unit: 'u-proc', points: [
        'Concepto: recurso ordinario para que el tribunal superior enmiende la resolución del inferior',
        'Plazo de 5 días, y 10 días contra sentencias definitivas (art. 189)',
        'Se interpone ante el tribunal que dictó la resolución y conoce el superior jerárquico',
        'Debe contener fundamentos de hecho y de derecho y peticiones concretas'
      ]},
      { id: 'p3', title: 'Resoluciones judiciales', q: 'Clasifique las resoluciones judiciales según el art. 158 del CPC.', unit: 'u-proc', points: [
        'Sentencia definitiva: pone fin a la instancia resolviendo el asunto',
        'Sentencia interlocutoria: falla incidentes estableciendo derechos permanentes o resuelve trámites que sirven de base a la definitiva o interlocutoria',
        'Autos: resuelven incidentes sin establecer derechos permanentes',
        'Decretos: solo determinan o arreglan la sustanciación del proceso'
      ]},
      { id: 'p4', title: 'Recurso de nulidad penal', q: 'Explique el recurso de nulidad en el proceso penal: causales y plazo.', unit: 'u-cpp', points: [
        'Plazo de 10 días desde la notificación de la sentencia (art. 372)',
        'Causal genérica: infracción sustancial de derechos o garantías (art. 373 letra a)',
        'Errónea aplicación del derecho con influencia sustancial en lo dispositivo (art. 373 letra b)',
        'Motivos absolutos de nulidad (art. 374)'
      ]}
    ]},
    const: { name: 'Derecho Constitucional', items: [
      { id: 'k1', title: 'Recurso de protección', q: '¿Qué es el recurso de protección? ¿Ante quién y en qué plazo se interpone?', unit: 'u-ddff', points: [
        'Fuente: art. 20 de la Constitución',
        'Procede ante actos u omisiones arbitrarios o ilegales que priven, perturben o amenacen derechos del art. 20',
        'Se interpone ante la Corte de Apelaciones respectiva',
        'Plazo de 30 días corridos (Auto Acordado de la Corte Suprema)'
      ]},
      { id: 'k2', title: 'Recurso de amparo', q: 'Explique la acción de amparo del art. 21.', unit: 'u-ddff', points: [
        'Protege a quien es arrestado, detenido o preso con infracción de la Constitución o las leyes',
        'Puede deducirlo el afectado o cualquiera a su nombre',
        'Conoce la magistratura que señale la ley (Corte de Apelaciones)',
        'Menciona el amparo preventivo (amenaza a la libertad personal y seguridad individual)'
      ]},
      { id: 'k3', title: 'Supremacía constitucional', q: 'Explique la supremacía constitucional y el principio de legalidad de los arts. 6 y 7.', unit: 'u-cpr', points: [
        'Los órganos del Estado deben someter su acción a la Constitución y a las normas dictadas conforme a ella (art. 6)',
        'Obliga a titulares, integrantes y a toda persona, institución o grupo',
        'Requisitos de validez: investidura regular, competencia y forma legal (art. 7)',
        'Sanción: nulidad de derecho público y responsabilidades (art. 7 inc. 3º)'
      ]}
    ]}
  };

  const UNIVERSITIES = ['Universidad de Chile', 'Pontificia Universidad Católica de Chile', 'Universidad Diego Portales', 'Universidad Alberto Hurtado', 'Universidad del Desarrollo', 'Universidad Autónoma de Chile', 'Universidad Central de Chile', 'Universidad Andrés Bello', 'Universidad de Las Américas', 'Universidad de Valparaíso', 'Universidad de Concepción', 'Otra universidad'];

  return { CODES, ARTICLES, AREAS, YEARS, CEDULAS, UNIVERSITIES };
})();
