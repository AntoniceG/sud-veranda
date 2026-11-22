# Webhook n8n : contrat

Chaque nouveau lead du formulaire `/devis` peut être transmis à un workflow n8n (facultatif : sans
`N8N_WEBHOOK_URL` et `N8N_WEBHOOK_SECRET`, l'envoi est simplement ignoré). Le lead est **déjà
enregistré** dans Supabase quand le webhook part : un échec de n8n n'en fait jamais perdre un.

## Requête

`POST <N8N_WEBHOOK_URL>`, `Content-Type: application/json`

| En-tête          | Valeur                                                              |
| ---------------- | ------------------------------------------------------------------- |
| `X-SV-Timestamp` | Secondes Unix au moment de l'envoi                                  |
| `X-SV-Signature` | `sha256=` + HMAC-SHA256 hexadécimal de `"<timestamp>.<corps brut>"` |

La clé HMAC est `N8N_WEBHOOK_SECRET` (32 caractères minimum). Côté n8n : recalculer la signature sur
le **corps brut**, comparer en temps constant, et rejeter si l'horodatage a plus de 5 minutes.

## Corps

```json
{
  "event": "lead.created",
  "sentAt": "2026-11-22T10:00:00.000Z",
  "lead": {
    "id": "uuid",
    "ref": "SV-2026-0042",
    "createdAt": "2026-11-22T10:00:00.000Z",
    "project": { "type": "verandas", "label": "Vérandas sur mesure" },
    "postalCode": "13100",
    "propertyType": "maison",
    "occupancy": "proprietaire",
    "timeline": "1-3-mois",
    "description": null,
    "contact": {
      "fullName": "Claire Martin",
      "phone": "+33612345678",
      "email": "claire@example.com",
      "callSlot": null
    },
    "utm": { "utm_source": "google", "utm_medium": "cpc" },
    "landingPath": "/",
    "referrer": null
  }
}
```

## Workflow

`n8n/lead-intake.workflow.json` est un squelette : webhook, vérification de la signature, puis un
point d'accroche pour la suite (CRM, message WhatsApp, tableur…). Le nœud « Code » utilise le module
`crypto` : l'activer côté n8n avec `NODE_FUNCTION_ALLOW_BUILTIN=crypto`.
