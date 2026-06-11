export function splitIntoChars(text, className = 'char') {
  return text.split('').map((char, i) => (
    <span className={className} key={`${char}-${i}`} aria-hidden={char === ' ' ? undefined : true}>
      {char === ' ' ? '\u00A0' : char}
    </span>
  ));
}

export function splitIntoWords(text, className = 'word') {
  return text.split(/(\s+)/).map((part, i) =>
    part.match(/^\s+$/) ? (
      part
    ) : (
      <span className={className} key={`${part}-${i}`}>
        {part}
      </span>
    )
  );
}
