export function Mark({ name }: { name: string }) {
  return <span aria-hidden className="mark" style={{ maskImage: 'url(/' + name + '.svg)' }} />;
}
export function Logo() {
  return (
    <div className="logo">
      <Mark name="riot" />
      RIOT <span>ARCHIVE</span>
    </div>
  );
}
