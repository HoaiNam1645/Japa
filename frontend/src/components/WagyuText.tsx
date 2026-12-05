export default function WagyuText({ text }: { text: string }) {
  return /(wagyu|和牛)/i.test(text)
    ? <span className="wagyu-word inline-block whitespace-nowrap">{text}</span>
    : <>{text}</>
}
