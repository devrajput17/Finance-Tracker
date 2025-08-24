import fs from 'fs';
const spec = fs.readFileSync(new URL('../docs/openapi.yaml', import.meta.url));
console.log(spec.toString());
