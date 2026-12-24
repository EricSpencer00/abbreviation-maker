const set = (words: string) => new Set(words.split(" "))

const onsets = set(
  "b bl br c ch cl cr d dr f fl fr g gl gr h j k kl kr l m n p pl pr qu r s sc sh sk sl sm sn sp spl spr st str sw t th tr tw v w wh y z",
)
const codas = set(
  "b c ck ct d f ft g h k l ld lf lk lm lp lt m mp n nd ng nk nt p pt r rb rc rd rf rg rk rl rm rn rp rt s sh sk sp ss st t th w x z ch nch rch tch ll ff",
)
const vowelPairs = set("ai au ea ee ei eo ia ie io oa oi oo ou ue ui")

function splits(cluster: string) {
  if (onsets.has(cluster) || codas.has(cluster)) return true
  for (let i = 1; i < cluster.length; i++) {
    if (codas.has(cluster.slice(0, i)) && onsets.has(cluster.slice(i))) return true
  }
  return false
}

/** Could an English speaker say this as a word? A rough phonotactic check. */
export function isPronounceable(value: string) {
  const word = value.toLowerCase()
  if (word.length < 3 || !/^[a-z]+$/.test(word)) return false
  // A "qu" acts as one consonant; y is a vowel unless it starts the word.
  const runs = word.match(/qu|[aeiou]+|(?<!^)y|[^aeiouy]+?(?=qu|[aeiouy]|$)|^y/g) ?? []
  if (runs.join("") !== word || !runs.some((run) => /^[aeiouy]/.test(run) && run !== "y")) return false
  return runs.every((run, index) => {
    if (/^[aeiou]/.test(run)) return run.length === 1 || vowelPairs.has(run)
    if (run === "y" && index > 0) return !/^[aeiou]/.test(runs[index + 1] ?? "")
    if (index === 0) return onsets.has(run)
    if (index === runs.length - 1) return codas.has(run)
    return splits(run)
  })
}
