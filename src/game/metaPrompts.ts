const META_PROMPT_TEMPLATES = [
  'Wymyśl grę arcade z neonowym wężem zbierającym symbole w zapadających tunelach gdy co chwilę zmienia się grawitacja',
  'Stwórz grę podwodną gdzie litery unoszą się ku górze a wąż płynie pod prąd by łapać je w dokładnej kolejności',
  'Zaprojektuj grę w stacji kosmicznej gdzie obracające moduły ukrywają litery a gracz musi trafić w rytm airlocków',
  'Wymyśl dungeon crawler gdzie pochodnie na ścianach na chwilę pokazują litery a zły wybór otwiera pułapki',
  'Stwórz grę w cyberpunkowym mieście gdzie litery migoczą na billboardach a wąż musi je zebrać zanim znikną',
  'Zaprojektuj leśną przygodę gdzie świetliki przenoszą litery między drzewami a wąż musi je przechwycić',
  'Wymyśl grę w zegarowej fabryce gdzie taśmociągi niosą litery a wąż łapie właściwy symbol w rytmie',
  'Stwórz grę ucieczki z wulkanu gdzie lawa popycha litery w górę a wąż wspina się po siatce',
  'Zaprojektuj grę w lustrzanym wymiarze gdzie litery są na dwóch planach a wąż przeskakuje między nimi',
  'Wymyśl grę rytmiczną gdzie nuty pojawiają się jako litery a wąż musi trafić je w kolejności melodii',
];

export function generateMetaPrompt(): string {
  const template =
    META_PROMPT_TEMPLATES[Math.floor(Math.random() * META_PROMPT_TEMPLATES.length)];
  return template;
}
