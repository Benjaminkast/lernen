import Link from 'next/link';

export default function HomePage() {
  return (
    <section className="card">
      <h1>Lernen Platform MVP</h1>
      <p>Dokumentenbasierte, mehrsprachige Schulungsplattform mit Admin- und User-Bereich.</p>
      <div className="grid grid-2">
        <Link className="button" href="/admin/documents">Zum Admin-Bereich</Link>
        <Link className="button" href="/user/dashboard">Zum User-Bereich</Link>
      </div>
    </section>
  );
}
