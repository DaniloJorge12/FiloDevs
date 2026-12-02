export const profile_phrase_question = 'Quero criar uma frase que me defina filosóficamente'
export const profile_phrase_intro = 'Que legal! Vamos criar uma frase com a sua cara. Me diga três palavras sobre o que você gosta de fazer ou o que te define. Por exemplo: música, curiosidade, amizade.'

export function profileWords(text) {
  const words = text.trim().split(/[\s,;]+/u).filter(Boolean)
  return words.length === 3 && words.every(word => /^[\p{L}\p{M}][\p{L}\p{M}-]{0,29}$/u.test(word)) ? words : null
}

export function openProfilePhrase() {
  window.dispatchEvent(new Event('maju:create-profile-phrase'))
}
