# Humanizer API Documentation

Welcome to the Humanizer API! Our REST API allows you to programmatically rewrite text into natural, human-sounding content.

## Authentication

All API requests require an API key to be sent in the `Authorization` header as a Bearer token.

```http
Authorization: Bearer hum_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

You can generate API keys from your [API Keys dashboard](/api-keys).

## Base URL

```
https://api.humanizer.app/v1
```

---

## 1. Humanize Text

Transform AI-generated text into human-sounding writing.

### Endpoint

`POST /humanize`

### Request Body (JSON)

| Field | Type | Required | Default | Description |
|---|---|---|---|---|
| `text` | string | Yes | - | The input text to humanize (max 50,000 chars) |
| `mode` | string | No | `"standard"` | One of: `standard`, `academic`, `simple`, `flowing`, `informal`, `formal`, `expand`, `shorten`, `custom`. (Custom requires Pro tier) |
| `model` | string | No | `"fast"` | One of: `"fast"` (gpt-4o-mini, 1 credit) or `"premium"` (gpt-4o, 2 credits) |
| `detect` | boolean | No | `true` | Return before/after detection estimates |
| `custom_instructions` | string | No | `null` | Only used if `mode` is `custom`. Max 500 characters. |
| `preserve_keywords` | array[string] | No | `[]` | List of keywords that must not be changed (Max 20) |

### Response (200 OK)

```json
{
  "job_id": "b1828f41-01f2-4919-86c4-f254e4277717",
  "output_text": "This is the humanized version of your text.",
  "input_word_count": 142,
  "output_word_count": 139,
  "detection_before": 0.05,
  "detection_after": 0.92,
  "latency_ms": 3412,
  "model": "gpt-4o-mini"
}
```

### Examples

**cURL**
```bash
curl -X POST https://api.humanizer.app/v1/humanize \
  -H "Authorization: Bearer hum_your_api_key_here" \
  -H "Content-Type: application/json" \
  -d '{
    "text": "The rapid advancement of artificial intelligence has significantly altered the technological landscape.",
    "mode": "standard",
    "detect": true
  }'
```

**JavaScript (Node.js)**
```javascript
const response = await fetch('https://api.humanizer.app/v1/humanize', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer hum_your_api_key_here',
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    text: "The rapid advancement of artificial intelligence has significantly altered the technological landscape.",
    mode: "standard"
  })
});
const data = await response.json();
console.log(data.output_text);
```

**Python (requests)**
```python
import requests

url = "https://api.humanizer.app/v1/humanize"
headers = {
    "Authorization": "Bearer hum_your_api_key_here",
    "Content-Type": "application/json"
}
data = {
    "text": "The rapid advancement of artificial intelligence has significantly altered the technological landscape.",
    "mode": "standard"
}

response = requests.post(url, headers=headers, json=data)
print(response.json()["output_text"])
```

---

## 2. Check Account Status

Check your current credit balance and rate limits.

### Endpoint

`GET /account`

### Response (200 OK)

```json
{
  "credits_remaining": 45100,
  "credits_used_total": 4900,
  "tier": "builder",
  "rate_limit_per_second": 5,
  "plan": "starter"
}
```

## Error Codes

The API returns standard HTTP status codes along with a JSON body detailing the error:

```json
{
  "error": "quota_exceeded",
  "message": "You do not have enough credits to process this request."
}
```

| Code | Status | Description |
|---|---|---|
| `invalid_input` | 400 | The request body was missing required fields or was malformed. |
| `unauthorized` | 401 | Invalid or missing API key. |
| `quota_exceeded` | 402 | Insufficient API credits. |
| `plan_restricted` | 403 | Attempted to use a mode (e.g. custom) not included in your tier. |
| `rate_limited` | 429 | Exceeded requests per second limit. |
| `processing_failed`| 500 | Internal AI pipeline error. |
