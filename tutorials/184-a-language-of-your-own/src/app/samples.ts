/** Texts for the editor: rules of the shop in our language, and two in languages of the library. */
export const SAMPLES = {
  rules: `# The discounts of the shop, checked from the top
rule "Big basket"
  when total >= 100 and country = "CZ"
  then discount 10%
  say "Thanks, {name}! You save {saving}."

rule "Weekend"
  when day in (sat, sun) and not member
  then discount 5%

rule "Free shipping"
  when items > 3 or total >= 50
  then free_shipping
`,
  json: `{
  "order": 1042,
  "items": 4,
  "total": 120.5,
  "country": "CZ",
  "member": false
}
`,
  sql: `select country, count(*) as orders, sum(total) as total
from orders
where total >= 100
group by country
order by total desc;
`,
};

export type SampleName = keyof typeof SAMPLES;
