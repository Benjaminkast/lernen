import Link from 'next/link';
import { SUPPORTED_UI_LANGUAGES } from '@/lib/i18n/languages';

export default async function LanguageSelectionPage({ params }: { params: Promise<{ assignmentId: string }> }) {
  const { assignmentId } = await params;

  return (
    <section className="card">
      <h1>Sprache auswählen</h1>
      <div className="grid grid-2">
        {SUPPORTED_UI_LANGUAGES.map((lang) => (
          <Link
            key={lang.code}
            className="button"
            href={`/api/user/training/${assignmentId}/start?lang=${lang.code}`}
          >
            {lang.label}
          </Link>
        ))}
      </div>
    </section>
  );
}
