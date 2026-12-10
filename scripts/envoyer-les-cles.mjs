/**
 * Envoie les clés secrètes de production à Vercel. À lancer soi-même, dans un terminal :
 *   node scripts/envoyer-les-cles.mjs
 * Les clés Supabase et Resend sont lues dans .env.local ; la clé secrète Cloudflare est demandée
 * (saisie masquée) ; CRON_SECRET est tiré au hasard. Aucune valeur n'est affichée ni écrite.
 * `--verifier` contrôle seulement .env.local, sans rien envoyer.
 */
import { spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { readFileSync } from "node:fs";
import { createInterface } from "node:readline";
import { Writable } from "node:stream";

function stop(message) {
  console.error(`\n✖ ${message}`);
  process.exit(1);
}

const local = Object.fromEntries(
  readFileSync(new URL("../.env.local", import.meta.url), "utf8")
    .split(/\r?\n/)
    .map((line) => line.match(/^\s*([A-Z_]+)\s*=(.*)$/))
    .filter(Boolean)
    .map(([, name, value]) => [name, value.trim().replace(/^["']|["']$/g, "")]),
);

function fromEnvLocal(name, pattern) {
  const value = local[name] ?? "";
  if (!pattern.test(value)) stop(`${name} est vide ou n'a pas le bon format dans .env.local.`);
  return value;
}

const supabaseKey = fromEnvLocal("SUPABASE_SERVICE_ROLE_KEY", /^(sb_secret_|eyJ)[\w.-]{20,}$/);
const resendKey = fromEnvLocal("RESEND_API_KEY", /^re_[\w-]{10,}$/);

if (process.argv.includes("--verifier")) {
  console.log("✓ .env.local contient les clés Supabase et Resend. Rien n'a été envoyé.");
  process.exit(0);
}

/** Pose une question sans afficher ce qui est tapé ou collé. */
function askHidden(question) {
  let muted = false;
  const output = new Writable({
    write(chunk, _encoding, done) {
      if (!muted) process.stdout.write(chunk);
      done();
    },
  });
  const reader = createInterface({ input: process.stdin, output, terminal: true });
  return new Promise((resolve) => {
    reader.question(question, (answer) => {
      reader.close();
      process.stdout.write("\n");
      resolve(answer.trim());
    });
    muted = true;
  });
}

const turnstileKey = await askHidden(
  "Collez la Secret Key de Cloudflare Turnstile (clic droit), puis Entrée : ",
);
// Les vraies clés commencent par 0x ; 1x, 2x et 3x sont les clés d'essai, interdites en production.
if (!/^0x[\w-]+$/.test(turnstileKey)) {
  stop("Ce n'est pas une Secret Key Turnstile réelle (elle commence par 0x). Rien n'a été envoyé.");
}
// La Site Key (publique) commence aussi par 0x, mais elle est nettement plus courte.
if (turnstileKey.length < 30) {
  stop(
    "Cette clé est trop courte : c'est sans doute la Site Key. Copiez la Secret Key. Rien n'a été envoyé.",
  );
}

const secrets = {
  SUPABASE_SERVICE_ROLE_KEY: supabaseKey,
  RESEND_API_KEY: resendKey,
  TURNSTILE_SECRET_KEY: turnstileKey,
  CRON_SECRET: randomBytes(32).toString("hex"),
};

for (const [name, value] of Object.entries(secrets)) {
  console.log(`\n→ ${name}`);
  // La valeur passe par l'entrée standard : elle n'apparaît ni dans la commande ni à l'écran.
  const result = spawnSync(`vercel env add ${name} -e production --sensitive --force --yes`, {
    shell: true,
    input: value,
    stdio: ["pipe", "inherit", "inherit"],
  });
  if (result.status !== 0) stop(`L'envoi de ${name} a échoué. Copiez le message ci-dessus.`);
}

console.log("\n✓ Les quatre clés sont enregistrées sur Vercel (Production).");
